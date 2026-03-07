import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimiter } from '@/lib/security';

const notificationSchema = z.object({
  userId: z.string(),
  title: z.string().min(1).max(100),
  message: z.string().min(1).max(500),
  type: z.enum(['info', 'success', 'warning', 'error']),
  actionUrl: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

// Stockage temporaire en mémoire
const notifications = new Map();
const userTokens = new Map();

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    if (!rateLimiter.isAllowed(`${ip}:notifications`)) {
      return NextResponse.json(
        { error: 'Trop de notifications. Veuillez réessayer plus tard.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = notificationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { 
          error: 'Données de notification invalides',
          details: parsed.error.errors.map(e => e.message)
        },
        { status: 400 }
      );
    }

    const { userId, title, message, type, actionUrl, metadata } = parsed.data;

    // Générer un ID unique pour la notification
    const notificationId = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const notificationData = {
      id: notificationId,
      userId,
      title,
      message,
      type,
      actionUrl,
      metadata: metadata || {},
      read: false,
      createdAt: new Date().toISOString(),
    };

    // Sauvegarder la notification
    notifications.set(notificationId, notificationData);

    // Envoyer la notification push (simulé)
    await sendPushNotification(userId, {
      title,
      message,
      type,
      actionUrl,
      data: notificationData,
    });

    console.log('Notification created:', { notificationId, userId, type });

    return NextResponse.json(
      {
        success: true,
        notificationId,
        message: 'Notification envoyée avec succès',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('notifications api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const unreadOnly = searchParams.get('unreadOnly') === 'true';

    if (userId) {
      // Récupérer les notifications de l'utilisateur
      const userNotifications = Array.from(notifications.values())
        .filter(notif => notif.userId === userId)
        .filter(notif => !unreadOnly || !notif.read)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return NextResponse.json({
        notifications: userNotifications,
        count: userNotifications.length,
        unreadCount: userNotifications.filter(n => !n.read).length,
      });
    }

    // Retourner toutes les notifications (admin seulement)
    const allNotifications = Array.from(notifications.values())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({
      notifications: allNotifications,
      count: allNotifications.length,
    });
  } catch (error) {
    console.error('get-notifications api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const notificationId = searchParams.get('id');
    const action = searchParams.get('action');
    
    if (!notificationId) {
      return NextResponse.json(
        { error: 'ID de notification requis' },
        { status: 400 }
      );
    }

    const notification = notifications.get(notificationId);
    if (!notification) {
      return NextResponse.json(
        { error: 'Notification non trouvée' },
        { status: 404 }
      );
    }

    if (action === 'markAsRead') {
      const updatedNotification = {
        ...notification,
        read: true,
        readAt: new Date().toISOString(),
      };

      notifications.set(notificationId, updatedNotification);

      return NextResponse.json({
        success: true,
        message: 'Notification marquée comme lue',
        notification: updatedNotification,
      });
    }

    if (action === 'markAllAsRead') {
      const userId = searchParams.get('userId');
      if (!userId) {
        return NextResponse.json(
          { error: 'ID utilisateur requis' },
          { status: 400 }
        );
      }

      // Marquer toutes les notifications de l'utilisateur comme lues
      const userNotifications = Array.from(notifications.values())
        .filter(notif => notif.userId === userId && !notif.read);

      userNotifications.forEach(notif => {
        notifications.set(notif.id, {
          ...notif,
          read: true,
          readAt: new Date().toISOString(),
        });
      });

      return NextResponse.json({
        success: true,
        message: `${userNotifications.length} notifications marquées comme lues`,
        count: userNotifications.length,
      });
    }

    return NextResponse.json(
      { error: 'Action non valide' },
      { status: 400 }
    );
  } catch (error) {
    console.error('update-notification api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

// Fonction simulée pour envoyer des notifications push
async function sendPushNotification(userId: string, data: any) {
  // En production, ceci utiliserait un service comme Firebase Cloud Messaging
  console.log('Push notification sent:', { userId, data });
  
  // Simuler l'envoi
  const userToken = userTokens.get(userId);
  if (userToken) {
    // Envoyer via FCM ou autre service
    console.log('Would send push to token:', userToken);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, token, platform } = body;

    if (!userId || !token) {
      return NextResponse.json(
        { error: 'ID utilisateur et token requis' },
        { status: 400 }
      );
    }

    // Sauvegarder le token de l'utilisateur
    userTokens.set(userId, { token, platform, registeredAt: new Date().toISOString() });

    console.log('Push token registered:', { userId, platform });

    return NextResponse.json({
      success: true,
      message: 'Token de notification enregistré',
    });
  } catch (error) {
    console.error('register-push-token api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}
