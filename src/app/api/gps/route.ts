import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimiter } from '@/lib/security';

const searchGPSchema = z.object({
  departureCity: z.string().min(2),
  arrivalCity: z.string().min(2),
  productType: z.string(),
  weight: z.string().transform(val => parseFloat(val)),
});

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    if (!rateLimiter.isAllowed(`${ip}:search-gps`)) {
      return NextResponse.json(
        { error: 'Trop de requêtes. Veuillez réessayer plus tard.' },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(request.url);
    
    const parsed = searchGPSchema.safeParse({
      departureCity: searchParams.get('departureCity'),
      arrivalCity: searchParams.get('arrivalCity'),
      productType: searchParams.get('productType'),
      weight: searchParams.get('weight'),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { 
          error: 'Paramètres de recherche invalides',
          details: parsed.error.errors.map(e => e.message)
        },
        { status: 400 }
      );
    }

    const { departureCity, arrivalCity, productType, weight } = parsed.data;

    // Importer les données depuis les autres APIs (temporaire)
    const { transports: allTransports } = await (await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:9002'}/api/offer-transport`)).json();
    
    // Filtrer les transports correspondants
    const matchingTransports = allTransports.filter((transport: any) => {
      return transport.departureCity.toLowerCase() === departureCity.toLowerCase() &&
             transport.arrivalCity.toLowerCase() === arrivalCity.toLowerCase() &&
             transport.acceptedProductTypes.includes(productType) &&
             transport.availableWeightKg >= weight &&
             transport.status === 'active';
    });

    // Trier par prix et notation
    const sortedTransports = matchingTransports.sort((a: any, b: any) => {
      const priceA = a.tarifs[productType] || Infinity;
      const priceB = b.tarifs[productType] || Infinity;
      return priceA - priceB;
    });

    return NextResponse.json({
      success: true,
      gps: sortedTransports,
      count: sortedTransports.length,
      searchCriteria: { departureCity, arrivalCity, productType, weight }
    });
  } catch (error) {
    console.error('search-gps api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { gpId, rating } = body;

    if (!gpId || !rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Données de notation invalides' },
        { status: 400 }
      );
    }

    // Mettre à jour la notation du GP (temporaire)
    // En production, ceci serait sauvegardé en base de données
    
    return NextResponse.json({
      success: true,
      message: 'Notation enregistrée avec succès'
    });
  } catch (error) {
    console.error('rate-gp api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}
