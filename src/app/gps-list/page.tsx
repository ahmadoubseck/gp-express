'use client';

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PackageSearch, Weight, CalendarDays, MapPin, Star, Shield, Clock, Filter, ArrowLeft } from "lucide-react";
import { GradientText } from "@/components/ui/gradient-text";
import { AnimatedGradient } from "@/components/ui/animated-gradient";
import { mockGPs } from "@/lib/mock-gps";

interface Transport {
  id: string;
  departureCity: string;
  arrivalCity: string;
  departureDate: string; // Format YYYY-MM-DD
  acceptedProductTypes: string[];
  availableWeightKg: number;
  // Tarifs are GP-level in this model
}

interface GP {
  id: string;
  name: string;
  tarifs: Record<string, number>;
  phone: string;
  serviceName: string;
  about: string;
  profilePicture: string;
  rating: number;
  reviews: Array<{ author: string; text: string }>;
  transports: Transport[];
}

interface TransportProposal {
  gp: GP;
  transport: Transport;
}

const dummyGPs: GP[] = mockGPs;

function GPListPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [transportProposals, setTransportProposals] = useState<TransportProposal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const departureCityQuery = searchParams.get("departureCity");
  const arrivalCityQuery = searchParams.get("arrivalCity");
  const productTypeQuery = searchParams.get("productType");
  const packageWeightQuery = searchParams.get("packageWeight");
  const packageValueQuery = searchParams.get("packageValue");
  const packageDescriptionQuery = searchParams.get("packageDescription");

  useEffect(() => {
    console.log('GPS List useEffect triggered with params:', {
      departureCityQuery,
      arrivalCityQuery,
      productTypeQuery,
      packageWeightQuery,
      packageValueQuery,
      packageDescriptionQuery
    });
    
    // Simuler un chargement
    setTimeout(() => {
      if (!departureCityQuery || !arrivalCityQuery || !productTypeQuery || !packageWeightQuery) {
        console.log('Missing required parameters, returning empty list');
        setTransportProposals([]);
        setIsLoading(false);
        return;
      }

      const packageWeight = parseFloat(packageWeightQuery);
      if (isNaN(packageWeight) || packageWeight <= 0) {
        console.log('Invalid package weight:', packageWeight);
        setTransportProposals([]);
        setIsLoading(false);
        return;
      }

      console.log('Searching for GPs with criteria:', {
        departureCity: departureCityQuery,
        arrivalCity: arrivalCityQuery,
        productType: productTypeQuery,
        weight: packageWeight
      });

      const proposals: TransportProposal[] = [];
      dummyGPs.forEach(gp => {
        gp.transports.forEach(transport => {
          const departureMatch = transport.departureCity.toLowerCase() === departureCityQuery.toLowerCase();
          const arrivalMatch = transport.arrivalCity.toLowerCase() === arrivalCityQuery.toLowerCase();
          const productTypeMatch = transport.acceptedProductTypes.includes(productTypeQuery);
          const weightMatch = transport.availableWeightKg >= packageWeight;
          
          console.log(`Checking transport ${transport.id}:`, {
            departureMatch,
            arrivalMatch,
            productTypeMatch,
            weightMatch,
            transport: {
              departureCity: transport.departureCity,
              arrivalCity: transport.arrivalCity,
              acceptedProductTypes: transport.acceptedProductTypes,
              availableWeightKg: transport.availableWeightKg
            }
          });
          
          if (departureMatch && arrivalMatch && productTypeMatch && weightMatch) {
            proposals.push({ gp, transport });
            console.log('Found matching proposal:', { gp: gp.name, transport: transport.id });
          }
        });
      });
      
      console.log('Final proposals count:', proposals.length);
      setTransportProposals(proposals);
      setIsLoading(false);
    }, 1500); // Simuler un délai de chargement
  }, [departureCityQuery, arrivalCityQuery, productTypeQuery, packageWeightQuery]);

  const handleViewDetails = (proposal: TransportProposal) => {
    console.log('Viewing details for proposal:', proposal);
    const queryParams = new URLSearchParams({
      gpId: proposal.gp.id,
      transportId: proposal.transport.id,
      // Package details to carry over
      productType: productTypeQuery || '',
      packageWeight: packageWeightQuery || '',
      packageValue: packageValueQuery || '',
      packageDescription: packageDescriptionQuery || '',
    });
    console.log('Redirecting to gp-profile-details with params:', queryParams.toString());
    router.push(`/gp-profile-details?${queryParams.toString()}`);
  };

  const getProductIcon = (productType: string) => {
    const icons: Record<string, string> = {
      'enveloppe': 'ðŸ“§',
      'telephone': 'ðŸ“±',
      'iphone': 'ðŸŽ',
      'ordinateur': 'ðŸ’»',
      'bazin': 'ðŸ‘—',
      'perruque': 'ðŸ’‡',
      'airpods': 'ðŸŽ§',
      'autre': 'ðŸ“¦'
    };
    return icons[productType] || 'ðŸ“¦';
  };

  const getProductLabel = (productType: string) => {
    const labels: Record<string, string> = {
      'enveloppe': 'Enveloppe',
      'telephone': 'TÃ©lÃ©phone',
      'iphone': 'iPhone',
      'ordinateur': 'Ordinateur',
      'bazin': 'Bazin',
      'perruque': 'Perruque',
      'airpods': 'AirPods',
      'autre': 'Autre'
    };
    return labels[productType] || 'Autre';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        {/* Header */}
        <div className="border-b bg-card/50 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => router.back()}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Retour</span>
              </Button>
              <div className="h-6 w-px bg-border" />
              <div className="flex items-center space-x-3">
                <div className="rounded-lg bg-primary p-2">
                  <PackageSearch className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">Recherche de transporteurs</h1>
                  <p className="text-sm text-muted-foreground">Recherche des meilleurs transporteurs pour votre colis...</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Loading State */}
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
              <PackageSearch className="h-8 w-8 text-primary animate-pulse" />
            </div>
            <h2 className="text-2xl font-semibold mb-4">
              <GradientText>Recherche en cours...</GradientText>
            </h2>
            <p className="text-muted-foreground mb-8">
              Nous trouvons les meilleurs transporteurs pour votre envoi de {departureCityQuery} Ã  {arrivalCityQuery}
            </p>
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
              <span className="text-sm text-muted-foreground">Analyse des disponibilitÃ©s...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => router.back()}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Retour</span>
              </Button>
              <div className="h-6 w-px bg-border" />
              <div className="flex items-center space-x-3">
                <div className="rounded-lg bg-primary p-2">
                  <PackageSearch className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">Transporteurs disponibles</h1>
                  <p className="text-sm text-muted-foreground">
                    {transportProposals.length} transporteur(s) trouvÃ©(s) pour votre colis
                  </p>
                </div>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-4">
              <Button variant="outline" size="sm" className="flex items-center space-x-2">
                <Filter className="h-4 w-4" />
                <span>Filtrer</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Search Summary */}
      <div className="border-b bg-muted/30">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">{departureCityQuery} â†’ {arrivalCityQuery}</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-lg">{getProductIcon(productTypeQuery || '')}</span>
              <span className="text-sm font-medium">{getProductLabel(productTypeQuery || '')}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Weight className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">{packageWeightQuery} kg</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">Valeur:</span>
              <span className="text-sm font-medium">{packageValueQuery}â‚¬</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {transportProposals.length > 0 ? (
          <>
            {/* Results Header */}
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-bold mb-4">
                <GradientText>{transportProposals.length} transporteur(s) disponible(s)</GradientText>
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Voici les transporteurs vÃ©rifiÃ©s qui peuvent prendre en charge votre colis. 
                Comparez les tarifs, avis et disponibilitÃ©s avant de choisir.
              </p>
            </div>

            {/* Transporteurs Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {transportProposals.map((proposal, index) => (
                <Card 
                  key={`${proposal.gp.id}-${proposal.transport.id}`} 
                  className="group relative overflow-hidden border-2 hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer"
                  onClick={() => handleViewDetails(proposal)}
                >
                  {/* Badge Premium si applicable */}
                  {index === 0 && (
                    <div className="absolute top-4 right-4 z-10">
                      <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white border-0">
                        <Star className="h-3 w-3 mr-1" />
                        RecommandÃ©
                      </Badge>
                    </div>
                  )}
                  
                  <CardHeader className="pb-4">
                    <div className="flex items-start space-x-4">
                      <div className="relative">
                        <Avatar className="h-16 w-16 border-2 border-primary/20">
                          <AvatarImage src={proposal.gp.profilePicture} alt={proposal.gp.name} />
                          <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                            {proposal.gp.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="absolute -bottom-1 -right-1 rounded-full bg-green-500 p-1 border-2 border-background">
                          <Shield className="h-3 w-3 text-white" />
                        </div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-xl truncate">{proposal.gp.name}</CardTitle>
                        <CardDescription className="text-sm truncate">{proposal.gp.serviceName}</CardDescription>
                        
                        <div className="flex items-center space-x-4 mt-2">
                          <div className="flex items-center space-x-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{proposal.gp.rating}</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {proposal.gp.reviews.length} avis
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    {/* Route */}
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">{proposal.transport.departureCity}</span>
                      </div>
                      <div className="flex-1 mx-2">
                        <div className="h-px bg-gradient-to-r from-primary to-secondary" />
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">{proposal.transport.arrivalCity}</span>
                      </div>
                    </div>
                    
                    {/* Date */}
                    <div className="flex items-center space-x-2 text-sm">
                      <CalendarDays className="h-4 w-4 text-primary" />
                      <span>DÃ©part: {new Date(proposal.transport.departureDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                    
                    {/* Weight */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-sm">
                        <Weight className="h-4 w-4 text-primary" />
                        <span>Poids disponible: {proposal.transport.availableWeightKg} kg</span>
                      </div>
                      
                      {/* Weight indicator */}
                      <div className="flex items-center space-x-2">
                        <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full"
                            style={{ width: `${Math.min((parseFloat(packageWeightQuery || '0') / proposal.transport.availableWeightKg) * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {Math.round((parseFloat(packageWeightQuery || '0') / proposal.transport.availableWeightKg) * 100)}%
                        </span>
                      </div>
                    </div>
                    
                    {/* Tarif */}
                    <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{getProductIcon(productTypeQuery || '')}</span>
                        <span className="text-sm font-medium">{getProductLabel(productTypeQuery || '')}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-primary">
                          {proposal.gp.tarifs[productTypeQuery || 'autre'] || 'N/A'} â‚¬
                        </div>
                        <div className="text-xs text-muted-foreground">Tarif fixe</div>
                      </div>
                    </div>
                    
                    {/* Products acceptÃ©s */}
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">Produits acceptÃ©s:</p>
                      <div className="flex flex-wrap gap-1">
                        {proposal.transport.acceptedProductTypes.slice(0, 3).map((type) => (
                          <Badge key={type} variant="secondary" className="text-xs">
                            {getProductIcon(type)} {getProductLabel(type)}
                          </Badge>
                        ))}
                        {proposal.transport.acceptedProductTypes.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{proposal.transport.acceptedProductTypes.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                  
                  <CardFooter className="pt-4">
                    <AnimatedGradient variant="button" className="w-full rounded-lg">
                      <Button className="w-full h-12 border-0 group-hover:from-primary/90 group-hover:to-secondary/90">
                        Voir les dÃ©tails
                        <ArrowLeft className="ml-2 h-4 w-4 rotate-180" />
                      </Button>
                    </AnimatedGradient>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-6">
              <PackageSearch className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-3xl font-bold mb-4">
              <GradientText>Aucun transporteur trouvÃ©</GradientText>
            </h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Nous n'avons trouvÃ© aucun transporteur disponible pour votre trajet. 
              Essayez de modifier vos critÃ¨res de recherche ou revenez plus tard.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => router.push('/send-package')} className="h-12">
                Modifier ma recherche
              </Button>
              <Button variant="outline" onClick={() => router.push('/')} className="h-12">
                Retour Ã  l'accueil
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GPListPage() {
  return (
    <Suspense fallback={<div className="container mx-auto py-10">Chargement...</div>}>
      <GPListPageContent />
    </Suspense>
  );
}




