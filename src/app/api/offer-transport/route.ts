import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimiter } from '@/lib/security';
import { sanitizeString } from '@/lib/security';

const offerTransportSchema = z.object({
  departureCity: z.string().min(2).max(50),
  arrivalCity: z.string().min(2).max(50),
  departureDate: z.string(),
  acceptedProducts: z.array(z.string()).min(1),
  tarifs: z.record(z.number().min(0).max(1000)),
  availableWeightKg: z.number().min(1).max(100),
  contactMethod: z.enum(['whatsapp', 'telephone']),
  gpName: z.string().min(2).max(100),
  gpEmail: z.string().email().max(100),
  gpPhone: z.string().regex(/^(\+33|\+221|0)[1-9][0-9]{8,14}$/),
  serviceName: z.string().min(2).max(100),
  about: z.string().max(500).optional(),
});

// Stockage temporaire en mémoire (à remplacer par une base de données)
const transports = new Map();
const gps = new Map();

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    if (!rateLimiter.isAllowed(`${ip}:offer-transport`)) {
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
      gpName: sanitizeString(payload.gpName),
      gpEmail: sanitizeString(payload.gpEmail),
      serviceName: sanitizeString(payload.serviceName),
      about: sanitizeString(payload.about || ''),
    };

    const parsed = offerTransportSchema.safeParse(sanitizedPayload);

    if (!parsed.success) {
      console.error('Validation error:', parsed.error);
      return NextResponse.json(
        { 
          error: 'Données de transport invalides',
          details: parsed.error.errors.map(e => e.message)
        },
        { status: 400 }
      );
    }

    // Validation que les tarifs sont définis pour les produits acceptés
    const hasValidTariffs = parsed.data.acceptedProducts.some(product => 
      parsed.data.tarifs[product] && parsed.data.tarifs[product] > 0
    );

    if (!hasValidTariffs) {
      return NextResponse.json(
        { error: 'Au moins un tarif doit être défini pour les produits acceptés' },
        { status: 400 }
      );
    }

    // Générer un ID unique pour le transport
    const transportId = `transport_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const transportData = {
      id: transportId,
      ...parsed.data,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Sauvegarder en mémoire (temporaire)
    transports.set(transportId, transportData);

    // Créer ou mettre à jour le GP
    const gpId = `gp_${parsed.data.gpEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const existingGP = gps.get(gpId);
    
    const gpData = {
      id: gpId,
      name: parsed.data.gpName,
      email: parsed.data.gpEmail,
      phone: parsed.data.gpPhone,
      serviceName: parsed.data.serviceName,
      about: parsed.data.about,
      tarifs: parsed.data.tarifs,
      transports: existingGP ? [...existingGP.transports, transportId] : [transportId],
      rating: existingGP?.rating || 0,
      totalDeliveries: existingGP?.totalDeliveries || 0,
      isVerified: false,
      createdAt: existingGP?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    gps.set(gpId, gpData);

    console.log('Transport created:', { transportId, gpId, status: 'active' });

    return NextResponse.json(
      {
        success: true,
        transportId,
        gpId,
        message: "Annonce de transport publiée avec succès",
        transport: transportData,
        gp: gpData,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('offer-transport api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const departureCity = searchParams.get('departureCity');
    const arrivalCity = searchParams.get('arrivalCity');
    const productType = searchParams.get('productType');
    const weight = searchParams.get('weight');

    if (departureCity && arrivalCity && productType && weight) {
      // Rechercher les transports correspondants
      const packageWeight = parseFloat(weight);
      if (isNaN(packageWeight) || packageWeight <= 0) {
        return NextResponse.json(
          { error: 'Poids invalide' },
          { status: 400 }
        );
      }

      const matchingTransports = Array.from(transports.values()).filter(transport => {
        return transport.departureCity.toLowerCase() === departureCity.toLowerCase() &&
               transport.arrivalCity.toLowerCase() === arrivalCity.toLowerCase() &&
               transport.acceptedProductTypes.includes(productType) &&
               transport.availableWeightKg >= packageWeight &&
               transport.status === 'active';
      });

      // Récupérer les informations des GP
      const proposals = matchingTransports.map(transport => {
        const gp = gps.get(transport.gpId);
        return {
          transport,
          gp: gp || null,
        };
      }).filter(proposal => proposal.gp);

      return NextResponse.json({ 
        proposals,
        count: proposals.length,
        criteria: { departureCity, arrivalCity, productType, weight }
      });
    }

    // Retourner tous les transports actifs
    const allTransports = Array.from(transports.values()).filter(t => t.status === 'active');
    return NextResponse.json({ 
      transports: allTransports,
      count: allTransports.length 
    });
  } catch (error) {
    console.error('get-transports api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}
