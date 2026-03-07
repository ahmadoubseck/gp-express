'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageSquare, Send, ArrowLeft, Phone, User, Clock, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderType: 'client' | 'gp';
  message: string;
  status: 'sent' | 'delivered' | 'read';
  createdAt: string;
}

interface Conversation {
  id: string;
  gpId: string;
  packageId: string;
  participants: string[];
  lastMessage: string;
  lastMessageAt: string;
  messageCount: number;
  status: 'active' | 'archived';
}

export default function MessagesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const conversationId = searchParams.get('conversationId');
  const gpId = searchParams.get('gpId');
  const packageId = searchParams.get('packageId');

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (conversationId) {
      const conv = conversations.find(c => c.id === conversationId);
      setSelectedConversation(conv || null);
      if (conv) {
        fetchMessages(conv.id);
      }
    }
  }, [conversationId, conversations]);

  const fetchConversations = async () => {
    try {
      setIsLoading(true);
      // Simuler l'appel API
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockConversations: Conversation[] = [
        {
          id: 'conv_gp1_pkg1',
          gpId: 'gp1',
          packageId: 'pkg1',
          participants: ['client@example.com', 'gp1'],
          lastMessage: 'Votre colis est prêt pour l\'envoi',
          lastMessageAt: '2024-03-16T14:30:00Z',
          messageCount: 5,
          status: 'active',
        },
        {
          id: 'conv_gp2_pkg2',
          gpId: 'gp2',
          packageId: 'pkg2',
          participants: ['client@example.com', 'gp2'],
          lastMessage: 'Merci pour votre confiance',
          lastMessageAt: '2024-03-15T10:15:00Z',
          messageCount: 8,
          status: 'active',
        },
      ];

      setConversations(mockConversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les conversations',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessages = async (convId: string) => {
    try {
      // Simuler l'appel API
      await new Promise(resolve => setTimeout(resolve, 500));

      const mockMessages: Message[] = [
        {
          id: 'msg_1',
          conversationId: convId,
          senderId: 'gp1',
          senderName: 'Fatou Diop',
          senderType: 'gp',
          message: 'Bonjour ! J\'ai bien reçu votre demande de transport.',
          status: 'read',
          createdAt: '2024-03-15T09:00:00Z',
        },
        {
          id: 'msg_2',
          conversationId: convId,
          senderId: 'client',
          senderName: 'Client',
          senderType: 'client',
          message: 'Bonjour ! Merci d\'avoir accepté mon colis.',
          status: 'read',
          createdAt: '2024-03-15T09:15:00Z',
        },
        {
          id: 'msg_3',
          conversationId: convId,
          senderId: 'gp1',
          senderName: 'Fatou Diop',
          senderType: 'gp',
          message: 'Votre colis est prêt pour l\'envoi. Quand souhaitez-vous que je le récupère ?',
          status: 'delivered',
          createdAt: '2024-03-16T14:30:00Z',
        },
      ];

      setMessages(mockMessages);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    setIsSending(true);
    try {
      // Simuler l'envoi du message
      await new Promise(resolve => setTimeout(resolve, 500));

      const newMsg: Message = {
        id: `msg_${Date.now()}`,
        conversationId: selectedConversation.id,
        senderId: 'client',
        senderName: 'Client',
        senderType: 'client',
        message: newMessage.trim(),
        status: 'sent',
        createdAt: new Date().toISOString(),
      };

      setMessages(prev => [...prev, newMsg]);
      setNewMessage('');

      // Mettre à jour la conversation
      setConversations(prev => 
        prev.map(conv => 
          conv.id === selectedConversation.id 
            ? { ...conv, lastMessage: newMessage, lastMessageAt: new Date().toISOString(), messageCount: conv.messageCount + 1 }
            : conv
        )
      );
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible d\'envoyer le message',
        variant: 'destructive',
      });
    } finally {
      setIsSending(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Aujourd\'hui';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Hier';
    } else {
      return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-10">
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="lg" text="Chargement des conversations..." />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
        <p className="text-gray-600">Communiquez avec les transporteurs</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Liste des conversations */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Conversations</CardTitle>
              <CardDescription>
                {conversations.length} conversation{conversations.length > 1 ? 's' : ''}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-1">
                {conversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    className={`p-4 cursor-pointer hover:bg-gray-50 border-b ${
                      selectedConversation?.id === conversation.id ? 'bg-blue-50' : ''
                    }`}
                    onClick={() => {
                      setSelectedConversation(conversation);
                      fetchMessages(conversation.id);
                      router.push(`/messages?conversationId=${conversation.id}`);
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>
                          <User className="h-5 w-5" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium truncate">
                            Transporteur {conversation.gpId}
                          </p>
                          <span className="text-xs text-gray-500">
                            {formatTime(conversation.lastMessageAt)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 truncate">
                          {conversation.lastMessage}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-500">
                            {formatDate(conversation.lastMessageAt)}
                          </span>
                          {conversation.messageCount > 0 && (
                            <Badge variant="secondary" className="text-xs">
                              {conversation.messageCount}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Zone de chat */}
        <div className="lg:col-span-2">
          {selectedConversation ? (
            <Card className="h-[600px] flex flex-col">
              <CardHeader className="border-b">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>
                      <User className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">
                      Transporteur {selectedConversation.gpId}
                    </CardTitle>
                    <CardDescription>
                      Colis {selectedConversation.packageId}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 p-4 overflow-y-auto">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.senderType === 'client' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] ${message.senderType === 'client' ? 'order-2' : ''}`}>
                        <div
                          className={`rounded-lg p-3 ${
                            message.senderType === 'client'
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <p className="text-sm">{message.message}</p>
                        </div>
                        <div className={`flex items-center gap-1 mt-1 text-xs text-gray-500 ${
                          message.senderType === 'client' ? 'justify-end' : ''
                        }`}>
                          <span>{formatTime(message.createdAt)}</span>
                          {message.senderType === 'client' && (
                            <>
                              {message.status === 'sent' && <Clock className="h-3 w-3" />}
                              {message.status === 'delivered' && <CheckCircle className="h-3 w-3" />}
                              {message.status === 'read' && <CheckCircle className="h-3 w-3 text-blue-500" />}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>

              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Tapez votre message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    className="flex-1"
                  />
                  <Button onClick={sendMessage} disabled={!newMessage.trim() || isSending}>
                    {isSending ? (
                      <LoadingSpinner size="sm" text="" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="h-[600px] flex items-center justify-center">
              <CardContent className="text-center">
                <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Sélectionnez une conversation
                </h3>
                <p className="text-gray-600">
                  Choisissez une conversation dans la liste pour commencer à discuter
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
