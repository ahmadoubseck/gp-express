import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimiter } from '@/lib/security';
import { sanitizeString } from '@/lib/security';

const contactSchema = z.object({
  gpId: z.string(),
  packageId: z.string(),
  message: z.string().min(1).max(1000),
  senderEmail: z.string().email(),
  senderName: z.string().min(2).max(100),
  contactMethod: z.enum(['whatsapp', 'telephone', 'email']),
});

// Stockage temporaire en mémoire
const messages = new Map();
const conversations = new Map();

export async function POST(request: NextRequest) {
  try {
    // Rate limiting strict pour les messages
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    if (!rateLimiter.isAllowed(`${ip}:contact`)) {
      return NextResponse.json(
        { error: 'Trop de messages. Veuillez réessayer plus tard.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    
    // Sanitisation
    const sanitizedBody = {
      ...body,
      message: sanitizeString(body.message),
      senderName: sanitizeString(body.senderName),
    };

    const parsed = contactSchema.safeParse(sanitizedBody);

    if (!parsed.success) {
      return NextResponse.json(
        { 
          error: 'Données de message invalides',
          details: parsed.error.errors.map(e => e.message)
        },
        { status: 400 }
      );
    }

    const { gpId, packageId, message, senderEmail, senderName, contactMethod } = parsed.data;

    // Générer un ID unique pour le message
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const conversationId = `conv_${gpId}_${packageId}`;

    const messageData = {
      id: messageId,
      conversationId,
      gpId,
      packageId,
      message,
      senderEmail,
      senderName,
      contactMethod,
      senderType: 'client',
      status: 'sent',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Sauvegarder le message
    messages.set(messageId, messageData);

    // Mettre à jour ou créer la conversation
    const existingConversation = conversations.get(conversationId);
    const conversation = {
      id: conversationId,
      gpId,
      packageId,
      participants: [senderEmail, gpId],
      lastMessage: message,
      lastMessageAt: new Date().toISOString(),
      messageCount: (existingConversation?.messageCount || 0) + 1,
      status: 'active',
      createdAt: existingConversation?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    conversations.set(conversationId, conversation);

    console.log('Message sent:', { messageId, conversationId, gpId, packageId });

    return NextResponse.json(
      {
        success: true,
        messageId,
        conversationId,
        message: 'Message envoyé avec succès',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('contact api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');
    const gpId = searchParams.get('gpId');
    const packageId = searchParams.get('packageId');

    if (conversationId) {
      // Récupérer les messages d'une conversation
      const conversationMessages = Array.from(messages.values())
        .filter(msg => msg.conversationId === conversationId)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

      const conversation = conversations.get(conversationId);

      return NextResponse.json({
        conversation,
        messages: conversationMessages,
        count: conversationMessages.length,
      });
    }

    if (gpId && packageId) {
      // Récupérer la conversation spécifique
      const targetConversationId = `conv_${gpId}_${packageId}`;
      const conversation = conversations.get(targetConversationId);

      if (!conversation) {
        return NextResponse.json(
          { error: 'Conversation non trouvée' },
          { status: 404 }
        );
      }

      const conversationMessages = Array.from(messages.values())
        .filter(msg => msg.conversationId === targetConversationId)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

      return NextResponse.json({
        conversation,
        messages: conversationMessages,
        count: conversationMessages.length,
      });
    }

    // Retourner toutes les conversations (admin seulement)
    const allConversations = Array.from(conversations.values())
      .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());

    return NextResponse.json({
      conversations: allConversations,
      count: allConversations.length,
    });
  } catch (error) {
    console.error('get-messages api error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}
