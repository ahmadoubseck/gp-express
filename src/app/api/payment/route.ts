import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimiter } from '@/lib/security';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_123456789', {
  apiVersion: '2024-06-20' as any,
});

const paymentSchema = z.object({
  amount: z.number().min(1),
  currency: z.string().default('eur'),
  orderId: z.string(),
  customerEmail: z.string().email(),
  customerName: z.string().min(2),
  description: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    if (!rateLimiter.isAllowed(`${ip}:payment`)) {
      return NextResponse.json(
        { error: 'Trop de requêtes. Veuillez réessayer plus tard.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = paymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { 
          error: 'Données de paiement invalides',
          details: parsed.error.errors.map(e => e.message)
        },
        { status: 400 }
      );
    }

    const { amount, currency, orderId, customerEmail, customerName, description } = parsed.data;

    // Créer un client Stripe
    const customer = await stripe.customers.create({
      email: customerEmail,
      name: customerName,
      metadata: {
        orderId,
      },
    });

    // Créer une session de paiement
    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      payment_method_types: ['card'],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/payment/cancel?session_id={CHECKOUT_SESSION_ID}`,
      line_items: [
        {
          price_data: {
            currency,
            unit_amount: Math.round(amount * 100), // Convertir en centimes
            product_data: {
              name: 'GP Express - Transport de colis',
              description,
              images: ['https://via.placeholder.com/150x150.png'],
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        orderId,
        customerEmail,
        customerName,
      },
      billing_address_collection: 'auto',
      shipping_address_collection: {
        allowed_countries: ['FR', 'SN'],
      },
    });

    console.log('Payment session created:', { sessionId: session.id, orderId, amount });

    return NextResponse.json({
      success: true,
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('Payment API error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création du paiement' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'ID de session requis' },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    return NextResponse.json({
      success: true,
      session,
    });
  } catch (error) {
    console.error('Get payment session error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la session' },
      { status: 500 }
    );
  }
}
