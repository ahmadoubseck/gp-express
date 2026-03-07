import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimiter } from '@/lib/security';
import { sanitizeString, validateEmail } from '@/lib/security';
import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'gp-express-secret-key-2024');

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2).max(100),
  phone: z.string().regex(/^(\+33|\+221|0)[1-9][0-9]{8,14}$/),
  userType: z.enum(['client', 'gp']),
});

// Stockage temporaire en mémoire (à remplacer par une base de données)
const users = new Map();

async function generateToken(userId: string, email: string, userType: string) {
  return await new SignJWT({ 
    userId, 
    email, 
    userType,
    iat: Math.floor(Date.now() / 1000),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
}

async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch (error) {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    if (!rateLimiter.isAllowed(`${ip}:auth`)) {
      return NextResponse.json(
        { error: 'Trop de requêtes. Veuillez réessayer plus tard.' },
        { status: 429 }
      );
    }

    if (action === 'signin') {
      return handleSignIn(request);
    } else if (action === 'signup') {
      return handleSignUp(request);
    } else if (action === 'verify') {
      return handleVerifyToken(request);
    } else {
      return NextResponse.json(
        { error: 'Action non valide' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('auth api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

async function handleSignIn(request: NextRequest) {
  const body = await request.json();
  const parsed = signInSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { 
        error: 'Données de connexion invalides',
        details: parsed.error.errors.map(e => e.message)
      },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  // Vérifier l'utilisateur (temporaire - en production, vérifier en base de données)
  const user = Array.from(users.values()).find(u => u.email === email);
  
  if (!user || user.password !== password) {
    return NextResponse.json(
      { error: 'Email ou mot de passe incorrect' },
      { status: 401 }
    );
  }

  const token = await generateToken(user.id, user.email, user.userType);

  return NextResponse.json({
    success: true,
    message: 'Connexion réussie',
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      userType: user.userType,
    }
  });
}

async function handleSignUp(request: NextRequest) {
  const body = await request.json();
  
  // Sanitisation
  const sanitizedBody = {
    ...body,
    email: sanitizeString(body.email),
    name: sanitizeString(body.name),
  };

  const parsed = signUpSchema.safeParse(sanitizedBody);

  if (!parsed.success) {
    return NextResponse.json(
      { 
        error: 'Données d\'inscription invalides',
        details: parsed.error.errors.map(e => e.message)
      },
      { status: 400 }
    );
  }

  const { email, password, name, phone, userType } = parsed.data;

  // Vérifier si l'utilisateur existe déjà
  const existingUser = Array.from(users.values()).find(u => u.email === email);
  
  if (existingUser) {
    return NextResponse.json(
      { error: 'Cet email est déjà utilisé' },
      { status: 409 }
    );
  }

  // Créer l'utilisateur
  const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const user = {
    id: userId,
    email,
    password, // En production, hasher le mot de passe
    name,
    phone,
    userType,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  users.set(userId, user);

  const token = await generateToken(userId, email, userType);

  return NextResponse.json({
    success: true,
    message: 'Inscription réussie',
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      userType: user.userType,
    }
  }, { status: 201 });
}

async function handleVerifyToken(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json(
      { error: 'Token non fourni' },
      { status: 401 }
    );
  }

  const token = authHeader.substring(7);
  const payload = await verifyToken(token);

  if (!payload) {
    return NextResponse.json(
      { error: 'Token invalide ou expiré' },
      { status: 401 }
    );
  }

  const user = users.get(payload.userId as string);
  
  if (!user) {
    return NextResponse.json(
      { error: 'Utilisateur non trouvé' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    valid: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      userType: user.userType,
    }
  });
}
