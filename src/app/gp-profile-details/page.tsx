'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Phone, MessageSquare, Star, MapPin, CalendarDays, Weight, Package, Euro } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { findTransportProposal } from '@/lib/mock-gps';

function GPProfileDetailsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();

  const [showContactButton, setShowContactButton] = useState(false);

  const gpId = searchParams.get('gpId') || '';
  const transportId = searchParams.get('transportId') || '';
  const productType = searchParams.get('productType') || '';
  const packageWeight = Number(searchParams.get('packageWeight') || '0');
  const packageValue = Number(searchParams.get('packageValue') || '0');

  const proposal = useMemo(() => {
    if (!gpId || !transportId) return null;
    return findTransportProposal(gpId, transportId);
  }, [gpId, transportId]);

  const gp = proposal?.gp;
  const transport = proposal?.transport;
  const calculatedPrice = productType ? gp?.tarifs[productType] : undefined;
  const isProductAccepted = productType
    ? transport?.acceptedProductTypes.includes(productType) ?? false
    : false;
  const hasValidWeight = packageWeight > 0 && (transport ? packageWeight <= transport.availableWeightKg : false);
  const canConfirmOrder = Boolean(proposal && isProductAccepted && hasValidWeight);

  useEffect(() => {
    if (!proposal) {
      toast({
        title: 'Erreur',
        description: 'Transporteur introuvable. Veuillez refaire votre recherche.',
        variant: 'destructive',
      });
      router.push('/send-package');
    }
  }, [proposal, router, toast]);

  const handleConfirmOrder = async () => {
    if (!proposal || !gp || !transport) return;

    if (!isProductAccepted) {
      toast({
        title: 'Produit non accepté',
        description: 'Ce transporteur ne prend pas en charge ce type de colis.',
        variant: 'destructive',
      });
      return;
    }

    if (!hasValidWeight) {
      toast({
        title: 'Poids invalide',
        description: 'Le poids du colis dépasse la capacité disponible.',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Créer la commande/transport
      const orderData = {
        gpId: gp.id,
        transportId: transport.id,
        packageId: searchParams.get('packageId') || '',
        productType,
        packageWeight,
        packageValue,
        calculatedPrice,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      };

      // Envoyer à l'API
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la confirmation de la commande');
      }

      const result = await response.json();

      toast({
        title: 'Commande confirmée !',
        description: `Votre commande #${result.orderId} a été confirmée avec ${gp.name}.`,
      });

      setShowContactButton(true);
    } catch (error) {
      console.error('Error confirming order:', error);
      toast({
        title: 'Erreur',
        description: 'Une erreur est survenue lors de la confirmation.',
        variant: 'destructive',
      });
    }
  };

  const handleContactGP = () => {
    if (!gp?.phone || !transport) {
      toast({
        title: 'Contact non disponible',
        description: 'Le numero du transporteur est introuvable.',
        variant: 'destructive',
      });
      return;
    }

    const whatsappUrl = `https://wa.me/${gp.phone.replace(/\+/g, '')}?text=${encodeURIComponent(
      `Bonjour ${gp.name}, je souhaite envoyer un colis (${productType}, ${packageWeight}kg) de ${transport.departureCity} a ${transport.arrivalCity} pour votre voyage du ${transport.departureDate}.`
    )}`;

    try {
      window.open(whatsappUrl, '_blank')?.focus();
    } catch {
      window.location.href = `tel:${gp.phone}`;
    }
  };

  if (!proposal || !gp || !transport) {
    return (
      <div className="container mx-auto py-10 text-center">
        <p className="text-muted-foreground">Chargement des details du transporteur...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl py-10">
      <Card className="shadow-xl">
        <CardHeader className="bg-muted/30">
          <div className="flex flex-col items-center space-y-4 sm:flex-row sm:space-x-6 sm:space-y-0">
            <Avatar className="h-24 w-24 border-2 border-primary">
              <AvatarImage src={gp.profilePicture} alt={gp.name} />
              <AvatarFallback className="text-2xl">
                {gp.name
                  .split(' ')
                  .map((part) => part[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-3xl">{gp.name}</CardTitle>
              <CardDescription className="text-base">{gp.serviceName}</CardDescription>
              <div className="mt-1 flex items-center space-x-1">
                <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
                <span className="text-lg font-semibold">{gp.rating}/5</span>
                <span className="text-sm text-muted-foreground">({gp.reviews.length} avis)</span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 p-6">
          <div>
            <h3 className="mb-2 text-xl font-semibold text-primary">A propos de {gp.name}</h3>
            <p className="text-muted-foreground">{gp.about}</p>
          </div>

          <div className="border-t pt-6">
            <h3 className="mb-3 text-xl font-semibold text-primary">Details du voyage propose</h3>
            <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                <span>
                  <strong>Trajet:</strong> {transport.departureCity} → {transport.arrivalCity}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <CalendarDays className="h-5 w-5 text-muted-foreground" />
                <span>
                  <strong>Date:</strong>{' '}
                  {new Date(transport.departureDate).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Weight className="h-5 w-5 text-muted-foreground" />
                <span>
                  <strong>Poids disponible:</strong> {transport.availableWeightKg} kg
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Package className="h-5 w-5 text-muted-foreground" />
                <span>
                  <strong>Produits acceptes:</strong> {transport.acceptedProductTypes.join(', ')}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="mb-3 text-xl font-semibold text-primary">Votre colis</h3>
            <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
              <div className="flex items-center space-x-2">
                <Package className="h-5 w-5 text-muted-foreground" />
                <span>
                  <strong>Type:</strong> {productType || 'Non renseigne'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Weight className="h-5 w-5 text-muted-foreground" />
                <span>
                  <strong>Poids:</strong> {packageWeight} kg
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Euro className="h-5 w-5 text-muted-foreground" />
                <span className="font-semibold">
                  <strong>Tarif estime:</strong>{' '}
                  {typeof calculatedPrice === 'number' ? `${calculatedPrice} EUR` : 'N/A'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Euro className="h-5 w-5 text-muted-foreground" />
                <span>
                  <strong>Valeur declaree:</strong> {packageValue} EUR
                </span>
              </div>
            </div>
          </div>

          {!isProductAccepted && (
            <p className="text-center font-semibold text-destructive">
              Ce type de produit n&apos;est pas accepte pour ce voyage.
            </p>
          )}
          {!hasValidWeight && (
            <p className="text-center font-semibold text-destructive">
              Le poids de votre colis depasse le poids disponible.
            </p>
          )}

          <div className="mt-8 flex flex-col gap-4 border-t pt-6 sm:flex-row">
            {!showContactButton ? (
              <Button onClick={handleConfirmOrder} className="flex-1" size="lg" disabled={!canConfirmOrder}>
                Confirmer l&apos;envoi avec {gp.name}
              </Button>
            ) : (
              <p className="flex-1 self-center text-center font-semibold text-green-600">
                Demande enregistree. Vous pouvez contacter le transporteur.
              </p>
            )}

            {showContactButton && (
              <Button variant="secondary" onClick={handleContactGP} className="flex-1" size="lg">
                <MessageSquare className="mr-2 h-5 w-5" />
                Contacter {gp.name}
              </Button>
            )}
          </div>

          <div className="border-t pt-6">
            <h3 className="mb-3 text-xl font-semibold text-primary">Avis clients</h3>
            <div className="max-h-40 space-y-3 overflow-y-auto">
              {gp.reviews.map((review, index) => (
                <div key={`${review.author}-${index}`} className="rounded-md bg-muted/50 p-3 text-sm">
                  <p className="font-semibold">{review.author}</p>
                  <p className="text-muted-foreground">{review.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pt-6">
            <Button variant="outline" onClick={() => router.back()}>
              <Phone className="mr-2 h-4 w-4" />
              Retour a la liste
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function GPProfileDetailsPage() {
  return (
    <Suspense fallback={<div className="container mx-auto py-10">Chargement...</div>}>
      <GPProfileDetailsPageContent />
    </Suspense>
  );
}
