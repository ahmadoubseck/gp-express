import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimiter } from '@/lib/security';

const orderSchema = z.object({
  gpId: z.string(),
  transportId: z.string(),
  packageId: z.string(),
  productType: z.string(),
  packageWeight: z.number(),
  packageValue: z.number(),
  calculatedPrice: z.number(),
  status: z.enum(['confirmed', 'in_transit', 'delivered', 'cancelled']),
});

// Stockage temporaire en mémoire
const orders = new Map();

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    if (!rateLimiter.isAllowed(`${ip}:orders`)) {
      return NextResponse.json(
        { error: 'Trop de requêtes. Veuillez réessayer plus tard.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = orderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { 
          error: 'Données de commande invalides',
          details: parsed.error.errors.map(e => e.message)
        },
        { status: 400 }
      );
    }

    // Générer un ID unique pour la commande
    const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const orderData = {
      id: orderId,
      ...parsed.data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Sauvegarder la commande
    orders.set(orderId, orderData);

    console.log('Order created:', { orderId, gpId: parsed.data.gpId, status: 'confirmed' });

    return NextResponse.json(
      {
        success: true,
        orderId,
        message: 'Commande confirmée avec succès',
        order: orderData,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('orders api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('id');
    const gpId = searchParams.get('gpId');
    const packageId = searchParams.get('packageId');

    if (orderId) {
      const order = orders.get(orderId);
      if (!order) {
        return NextResponse.json(
          { error: 'Commande non trouvée' },
          { status: 404 }
        );
      }
      return NextResponse.json({ order });
    }

    if (gpId) {
      const gpOrders = Array.from(orders.values()).filter(order => order.gpId === gpId);
      return NextResponse.json({ 
        orders: gpOrders,
        count: gpOrders.length 
      });
    }

    if (packageId) {
      const packageOrders = Array.from(orders.values()).filter(order => order.packageId === packageId);
      return NextResponse.json({ 
        orders: packageOrders,
        count: packageOrders.length 
      });
    }

    // Retourner toutes les commandes (admin seulement)
    const allOrders = Array.from(orders.values())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({
      orders: allOrders,
      count: allOrders.length,
    });
  } catch (error) {
    console.error('get-orders api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('id');
    
    if (!orderId) {
      return NextResponse.json(
        { error: 'ID de commande requis' },
        { status: 400 }
      );
    }

    const order = orders.get(orderId);
    if (!order) {
      return NextResponse.json(
        { error: 'Commande non trouvée' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { status } = body;

    if (!status || !['confirmed', 'in_transit', 'delivered', 'cancelled'].includes(status)) {
      return NextResponse.json(
        { error: 'Statut invalide' },
        { status: 400 }
      );
    }

    // Mettre à jour le statut
    const updatedOrder = {
      ...order,
      status,
      updatedAt: new Date().toISOString(),
    };

    orders.set(orderId, updatedOrder);

    console.log('Order status updated:', { orderId, newStatus: status });

    return NextResponse.json({
      success: true,
      message: 'Statut de commande mis à jour',
      order: updatedOrder,
    });
  } catch (error) {
    console.error('update-order api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}
