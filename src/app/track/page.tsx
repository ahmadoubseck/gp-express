'use client';

import { useState, useEffect } from 'react';
import React from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Package, MapPin, CalendarDays, Clock, CheckCircle, XCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

interface PackageData {
  id: string;
  trackingCode: string;
  departureCity: string;
  arrivalCity: string;
  productType: string;
  weight: number;
  value: number;
  status: 'pending' | 'accepted' | 'in_transit' | 'delivered' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  gpName?: string;
  gpPhone?: string;
  price?: number;
  estimatedDelivery?: string;
  events?: TrackingEvent[];
}

interface TrackingEvent {
  id: string;
  type: 'created' | 'accepted' | 'picked_up' | 'in_transit' | 'delivered' | 'cancelled';
  title: string;
  description: string;
  timestamp: string;
  location?: string;
}

const statusConfig = {
  pending: {
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: AlertCircle,
    label: 'En attente',
    description: 'Votre colis est en attente d\'acceptation par un transporteur',
  },
  accepted: {
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: Clock,
    label: 'Accepté',
    description: 'Un transporteur a accepté votre colis',
  },
  in_transit: {
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    icon: Package,
    label: 'En transit',
    description: 'Votre colis est en cours de livraison',
  },
  delivered: {
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle,
    label: 'Livré',
    description: 'Votre colis a été livré avec succès',
  },
  cancelled: {
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: XCircle,
    label: 'Annulé',
    description: 'Votre colis a été annulé',
  },
};

const productIcons = {
  enveloppe: '📧',
  telephone: '📱',
  iphone: '🍎',
  ordinateur: '💻',
  bazin: '👗',
  perruque: '💇',
  airpods: '🎧',
  autre: '📦',
};

export default function TrackPackagePage() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const [trackingCode, setTrackingCode] = useState(searchParams.get('code') || '');
  const [packageData, setPackageData] = useState<PackageData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (trackingCode) {
      handleTrackPackage();
    }
  }, [trackingCode]);

  const handleTrackPackage = async () => {
    if (!trackingCode.trim()) {
      setError('Veuillez entrer un code de suivi');
      return;
    }

    setIsLoading(true);
    setError(null);
    setPackageData(null);

    try {
      // Simuler l'appel API
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock data pour la démonstration
      if (trackingCode.toUpperCase().startsWith('GP')) {
        const mockPackage: PackageData = {
          id: 'pkg_1',
          trackingCode: trackingCode.toUpperCase(),
          departureCity: 'Dakar',
          arrivalCity: 'Paris',
          productType: 'telephone',
          weight: 0.5,
          value: 150,
          status: 'in_transit',
          createdAt: '2024-03-15T10:00:00Z',
          updatedAt: '2024-03-16T14:30:00Z',
          gpName: 'Fatou Diop',
          gpPhone: '+221771234567',
          price: 25,
          estimatedDelivery: '2024-03-18T16:00:00Z',
          events: [
            {
              id: '1',
              type: 'created',
              title: 'Colis enregistré',
              description: 'Votre demande d\'envoi a été enregistrée',
              timestamp: '2024-03-15T10:00:00Z',
              location: 'Dakar',
            },
            {
              id: '2',
              type: 'accepted',
              title: 'Transporteur trouvé',
              description: 'Fatou Diop a accepté votre colis',
              timestamp: '2024-03-15T14:30:00Z',
              location: 'Dakar',
            },
            {
              id: '3',
              type: 'picked_up',
              title: 'Colis récupéré',
              description: 'Le transporteur a récupéré votre colis',
              timestamp: '2024-03-16T09:00:00Z',
              location: 'Dakar',
            },
            {
              id: '4',
              type: 'in_transit',
              title: 'En transit',
              description: 'Votre colis est en cours de livraison',
              timestamp: '2024-03-16T14:30:00Z',
              location: 'En route vers Paris',
            },
          ],
        };
        setPackageData(mockPackage);
      } else {
        setError('Code de suivi invalide');
      }
    } catch (error) {
      console.error('Error tracking package:', error);
      setError('Une erreur est survenue lors du suivi du colis');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusStep = (status: string) => {
    const steps = ['created', 'accepted', 'picked_up', 'in_transit', 'delivered'];
    return steps.indexOf(status);
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'created':
        return <Package className="h-4 w-4 text-gray-400" />;
      case 'accepted':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'picked_up':
        return <Package className="h-4 w-4 text-purple-500" />;
      case 'in_transit':
        return <MapPin className="h-4 w-4 text-orange-500" />;
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  return (
    <div className="container mx-auto py-10">
      <div className="mb-8">
        <Button variant="ghost" onClick={() => window.history.back()} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour
        </Button>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Suivi de Colis</h1>
        <p className="text-gray-600">Suivez votre colis en temps réel</p>
      </div>

      {/* Formulaire de recherche */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Entrez votre code de suivi (ex: GP20240315001)"
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value)}
                className="pl-10"
                onKeyPress={(e) => e.key === 'Enter' && handleTrackPackage()}
              />
            </div>
            <Button onClick={handleTrackPackage} disabled={isLoading}>
              {isLoading ? (
                <LoadingSpinner size="sm" text="" />
              ) : (
                'Suivre'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Erreur */}
      {error && (
        <Card className="mb-8 border-red-200 bg-red-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <XCircle className="h-5 w-5 text-red-500" />
              <p className="text-red-800">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading */}
      {isLoading && (
        <Card>
          <CardContent className="p-12">
            <div className="flex items-center justify-center">
              <LoadingSpinner size="lg" text="Recherche du colis..." />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Résultat du suivi */}
      {packageData && !isLoading && (
        <div className="space-y-8">
          {/* Statut actuel */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {packageData.trackingCode}
                  </h2>
                  <p className="text-gray-600">
                    {packageData.departureCity} → {packageData.arrivalCity}
                  </p>
                </div>
                <Badge className={statusConfig[packageData.status as keyof typeof statusConfig].color}>
                  {React.createElement(statusConfig[packageData.status as keyof typeof statusConfig].icon, { className: "h-4 w-4 mr-1" })}
                  {statusConfig[packageData.status as keyof typeof statusConfig].label}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl mb-2">
                    {productIcons[packageData.productType as keyof typeof productIcons]}
                  </div>
                  <p className="font-medium">{packageData.productType}</p>
                  <p className="text-sm text-gray-600">{packageData.weight}kg</p>
                </div>
                
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{packageData.price}€</p>
                  <p className="text-sm text-gray-600">Tarif</p>
                </div>
                
                <div className="text-center">
                  <p className="text-sm text-gray-600">Transporteur</p>
                  <p className="font-medium">{packageData.gpName}</p>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700">
                  {statusConfig[packageData.status as keyof typeof statusConfig].description}
                </p>
                {packageData.estimatedDelivery && (
                  <p className="text-sm text-gray-600 mt-2">
                    Livraison estimée: {formatDate(packageData.estimatedDelivery)}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Timeline des événements */}
          <Card>
            <CardHeader>
              <CardTitle>Historique du colis</CardTitle>
              <CardDescription>Suivez chaque étape du parcours de votre colis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {packageData.events?.map((event, index) => (
                  <div key={event.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        {getEventIcon(event.type)}
                      </div>
                      {index < (packageData.events?.length || 0) - 1 && (
                        <div className="w-0.5 h-16 bg-gray-200" />
                      )}
                    </div>
                    <div className="flex-1 pb-8">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium">{event.title}</h4>
                        <span className="text-sm text-gray-500">
                          {formatDate(event.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">{event.description}</p>
                      {event.location && (
                        <p className="text-sm text-gray-500">
                          📍 {event.location}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-4 md:flex-row">
                <Button variant="outline" className="flex-1">
                  Contacter le transporteur
                </Button>
                <Button variant="outline" className="flex-1">
                  Télécharger le reçu
                </Button>
                <Button className="flex-1">
                  Signaler un problème
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
