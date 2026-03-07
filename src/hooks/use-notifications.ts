'use client';

import { useState, useEffect, useCallback } from 'react';

interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  actionUrl?: string;
  metadata?: Record<string, any>;
  read: boolean;
  createdAt: string;
}

interface NotificationResponse {
  notifications: Notification[];
  count: number;
  unreadCount: number;
}

export function useNotifications(userId: string) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Demander la permission pour les notifications push
  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }, []);

  // Afficher une notification locale
  const showLocalNotification = useCallback((
    title: string,
    message: string,
    options?: {
      type?: 'info' | 'success' | 'warning' | 'error';
      actionUrl?: string;
    }
  ) => {
    if (Notification.permission === 'granted') {
      const notification = new Notification(title, {
        body: message,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'gp-express',
        requireInteraction: options?.type === 'error',
      });

      notification.onclick = () => {
        if (options?.actionUrl) {
          window.open(options.actionUrl, '_blank');
        }
        notification.close();
      };

      return notification;
    }
  }, []);

  // Envoyer une notification serveur
  const sendNotification = useCallback(async (data: {
    title: string;
    message: string;
    type?: 'info' | 'success' | 'warning' | 'error';
    actionUrl?: string;
    metadata?: Record<string, any>;
  }) => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          ...data,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send notification');
      }

      const result = await response.json();
      
      // Afficher la notification locale si la permission est accordée
      await showLocalNotification(data.title, data.message, {
        type: data.type,
        actionUrl: data.actionUrl,
      });

      return result;
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  }, [userId, showLocalNotification]);

  // Récupérer les notifications
  const fetchNotifications = useCallback(async (unreadOnly = false) => {
    if (!userId) return;

    try {
      setIsLoading(true);
      const response = await fetch(`/api/notifications?userId=${userId}&unreadOnly=${unreadOnly}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch notifications');
      }

      const data: NotificationResponse = await response.json();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
      
      return data;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  // Marquer une notification comme lue
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications?id=${notificationId}&action=markAsRead`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        throw new Error('Failed to mark notification as read');
      }

      // Mettre à jour l'état local
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId 
            ? { ...notif, read: true, readAt: new Date().toISOString() }
            : notif
        )
      );
      
      setUnreadCount(prev => Math.max(0, prev - 1));

      return await response.json();
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }, []);

  // Marquer toutes les notifications comme lues
  const markAllAsRead = useCallback(async () => {
    if (!userId) return;

    try {
      const response = await fetch(`/api/notifications?userId=${userId}&action=markAllAsRead`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        throw new Error('Failed to mark all notifications as read');
      }

      // Mettre à jour l'état local
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, read: true, readAt: new Date().toISOString() }))
      );
      setUnreadCount(0);

      return await response.json();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }, [userId]);

  // Enregistrer le token push
  const registerPushToken = useCallback(async (token: string, platform: 'web' | 'ios' | 'android') => {
    if (!userId) return;

    try {
      const response = await fetch('/api/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          token,
          platform,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to register push token');
      }

      return await response.json();
    } catch (error) {
      console.error('Error registering push token:', error);
      throw error;
    }
  }, [userId]);

  // Effacer une notification
  const clearNotification = useCallback((notificationId: string) => {
    setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
  }, []);

  // Effacer toutes les notifications
  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  // Initialiser et écouter les notifications
  useEffect(() => {
    if (userId) {
      fetchNotifications();
      
      // Configurer l'intervalle de vérification
      const interval = setInterval(() => {
        fetchNotifications(true); // Vérifier seulement les non lues
      }, 30000); // Toutes les 30 secondes

      return () => clearInterval(interval);
    }
  }, [userId, fetchNotifications]);

  return {
    notifications,
    unreadCount,
    isLoading,
    requestPermission,
    showLocalNotification,
    sendNotification,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    registerPushToken,
    clearNotification,
    clearAllNotifications,
  };
}
