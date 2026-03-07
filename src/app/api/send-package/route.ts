import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimiter } from '@/lib/security';
import { sanitizeString } from '@/lib/security';

const sendPackageSchema = z.object({
  departureCity: z.string().min(2).max(50),
  arrivalCity: z.string().min(2).max(50),
  productType: z.enum([
    'enveloppe',
    'telephone',
    'iphone',
    'ordinateur',
    'bazin',
    'perruque',
    'airpods',
    'autre',
  ]),
  weight: z.number().min(0.1).max(50),
  value: z.number().min(1).max(10000),
  description: z.string().max(500).optional(),
  recipientName: z.string().min(2).max(100),
  recipientPhone: z.string().regex(/^(\+33|\+221|0)[1-9][0-9]{8,14}$/),
  recipientAddress: z.string().min(10).max(500),
  senderEmail: z.string().email().max(100),
});

// Stockage temporaire en mémoire (à remplacer par une base de données)
const packages = new Map();

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    if (!rateLimiter.isAllowed(`${ip}:send-package`)) {
      return NextResponse.json(
        { error: 'Trop de requêtes. Veuillez réessayer plus tard.' },
        { status: 429 }
      );
    }

    const payload = await request.json();
    
    // Sanitisation des données
    const sanitizedPayload = {
      ...payload,
      departureCity: sanitizeString(payload.departureCity),
      arrivalCity: sanitizeString(payload.arrivalCity),
      description: sanitizeString(payload.description || ''),
      recipientName: sanitizeString(payload.recipientName),
      recipientAddress: sanitizeString(payload.recipientAddress),
      senderEmail: sanitizeString(payload.senderEmail),
    };

    const parsed = sendPackageSchema.safeParse(sanitizedPayload);

    if (!parsed.success) {
      console.error('Validation error:', parsed.error);
      return NextResponse.json(
        { 
          error: 'Données de colis invalides',
          details: parsed.error.errors.map(e => e.message)
        },
        { status: 400 }
      );
    }

    // Générer un ID unique pour le colis
    const packageId = `pkg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const trackingCode = `GP${Date.now().toString().slice(-8)}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    
    const packageData = {
      id: packageId,
      trackingCode,
      ...parsed.data,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Sauvegarder en mémoire (temporaire)
    packages.set(packageId, packageData);

    console.log('Package created:', { packageId, trackingCode, status: 'pending' });

    return NextResponse.json(
      {
        success: true,
        packageId,
        trackingCode,
        message: "Demande d'envoi enregistrée avec succès",
        package: packageData,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('send-package api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const packageId = searchParams.get('id');
    const trackingCode = searchParams.get('tracking');

    if (packageId) {
      const packageData = packages.get(packageId);
      if (!packageData) {
        return NextResponse.json(
          { error: 'Colis non trouvé' },
          { status: 404 }
        );
      }
      return NextResponse.json({ package: packageData });
    }

    if (trackingCode) {
      const foundPackage = Array.from(packages.values()).find(
        pkg => pkg.trackingCode === trackingCode
      );
      
      if (!foundPackage) {
        return NextResponse.json(
          { error: 'Code de suivi invalide' },
          { status: 404 }
        );
      }
      
      return NextResponse.json({ package: foundPackage });
    }

    return NextResponse.json(
      { error: 'Paramètre id ou tracking requis' },
      { status: 400 }
    );
  } catch (error) {
    console.error('get-package api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}
