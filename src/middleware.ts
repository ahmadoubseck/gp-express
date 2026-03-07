import { NextRequest, NextResponse } from 'next/server';
import { rateLimiter, isSameOrigin, generateCSRFToken } from '@/lib/security';

// Rate limiting par IP
const RATE_LIMITS = {
  '/api/send-package': { requests: 5, windowMs: 60000 }, // 5 requêtes/minute
  '/api/offer-transport': { requests: 3, windowMs: 60000 }, // 3 requêtes/minute
  '/api/auth': { requests: 10, windowMs: 60000 }, // 10 requêtes/minute
  '/api/contact': { requests: 5, windowMs: 300000 }, // 5 requêtes/5 minutes
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = request.headers.get('x-forwarded-for') || 
             request.headers.get('x-real-ip') || 
             'unknown';
  const userAgent = request.headers.get('user-agent') || '';

  // Headers de sécurité
  const response = NextResponse.next({
    request: {
      headers: new Headers(request.headers),
    },
  });

  // Ajouter des headers de sécurité
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  // Rate limiting pour les API
  if (pathname.startsWith('/api/') && RATE_LIMITS[pathname as keyof typeof RATE_LIMITS]) {
    const limit = RATE_LIMITS[pathname as keyof typeof RATE_LIMITS];
    
    if (!rateLimiter.isAllowed(`${ip}:${pathname}`)) {
      return new NextResponse(
        JSON.stringify({ error: 'Too many requests' }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': '60',
          },
        }
      );
    }
  }

  // Validation CORS pour les requêtes API
  if (pathname.startsWith('/api/')) {
    const origin = request.headers.get('origin');
    
    // Autoriser uniquement les origines approuvées
    const allowedOrigins = [
      'http://localhost:3000',
      'https://gp-express.vercel.app',
      'https://www.gp-express.com',
    ];

    if (origin && allowedOrigins.includes(origin)) {
      response.headers.set('Access-Control-Allow-Origin', origin);
      response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-CSRF-Token');
      response.headers.set('Access-Control-Allow-Credentials', 'true');
    } else if (origin) {
      return new NextResponse(
        JSON.stringify({ error: 'Origin not allowed' }),
        { status: 403 }
      );
    }

    // Gérer les requêtes OPTIONS (CORS preflight)
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, { status: 200 });
    }
  }

  // Protection contre les bots et scanners
  const suspiciousPatterns = [
    /bot/i,
    /crawler/i,
    /spider/i,
    /scraper/i,
    /curl/i,
    /wget/i,
  ];

  if (suspiciousPatterns.some(pattern => pattern.test(userAgent))) {
    // Logger les tentatives suspectes
    console.warn(`Suspicious user agent detected: ${userAgent} from IP: ${ip}`);
    
    // Retourner une erreur 403 pour les endpoints sensibles
    if (pathname.startsWith('/api/') || pathname.includes('/admin')) {
      return new NextResponse(
        JSON.stringify({ error: 'Access denied' }),
        { status: 403 }
      );
    }
  }

  // Validation des requêtes POST/PUT/DELETE
  if (['POST', 'PUT', 'DELETE'].includes(request.method) && pathname.startsWith('/api/')) {
    // Vérifier le Content-Type
    const contentType = request.headers.get('content-type');
    if (!contentType?.includes('application/json') && !contentType?.includes('multipart/form-data')) {
      return new NextResponse(
        JSON.stringify({ error: 'Invalid content type' }),
        { status: 400 }
      );
    }

    // Vérifier la taille du corps de la requête
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 10 * 1024 * 1024) { // 10MB
      return new NextResponse(
        JSON.stringify({ error: 'Request too large' }),
        { status: 413 }
      );
    }
  }

  // Ajouter un token CSRF pour les formulaires
  if (pathname === '/' || pathname.startsWith('/send-package') || pathname.startsWith('/offer-transport')) {
    const csrfToken = generateCSRFToken();
    response.headers.set('X-CSRF-Token', csrfToken);
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
