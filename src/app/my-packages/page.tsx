'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Package, Search, MapPin, CalendarDays, Eye, MessageSquare, ExternalLink, ArrowLeft } from 'lucide-react';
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
}

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  in_transit: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const statusLabels = {
  pending: 'En attente',
  accepted: 'Accepté',
  in_transit: 'En transit',
  delivered: 'Livré',
  cancelled: 'Annulé',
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

export default function MyPackagesPage() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [packages, setPackages] = useState<PackageData[]>([]);
  const [filteredPackages, setFilteredPackages] = useState<PackageData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    fetchPackages();
  }, []);

  useEffect(() => {
    filterPackages();
  }, [packages, searchTerm, statusFilter]);

  const fetchPackages = async () => {
    try {
      setIsLoading(true);
      // Simuler la récupération des colis de l'utilisateur
      // En production, utiliser l'API avec authentification
      const mockPackages: PackageData[] = [
        {
          id: 'pkg_1',
          trackingCode: 'GP20240315001',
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
        },
        {
          id: 'pkg_2',
          trackingCode: 'GP20240314002',
          departureCity: 'Dakar',
          arrivalCity: 'Lyon',
          productType: 'bazin',
          weight: 2.5,
          value: 300,
          status: 'delivered',
          createdAt: '2024-03-14T09:00:00Z',
          updatedAt: '2024-03-18T16:00:00Z',
          gpName: 'Moussa Sow',
          gpPhone: '+221768765432',
          price: 32,
        },
        {
          id: 'pkg_3',
          trackingCode: 'GP20240313003',
          departureCity: 'Dakar',
          arrivalCity: 'Paris',
          productType: 'iphone',
          weight: 0.3,
          value: 800,
          status: 'pending',
          createdAt: '2024-03-13T15:00:00Z',
          updatedAt: '2024-03-13T15:00:00Z',
        },
      ];

      setPackages(mockPackages);
    } catch (error) {
      console.error('Error fetching packages:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger vos colis',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterPackages = () => {
    let filtered = packages;

    // Filtrer par statut
    if (statusFilter !== 'all') {
      filtered = filtered.filter(pkg => pkg.status === statusFilter);
    }

    // Filtrer par terme de recherche
    if (searchTerm) {
      filtered = filtered.filter(pkg =>
        pkg.trackingCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pkg.departureCity.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pkg.arrivalCity.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pkg.productType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (pkg.gpName && pkg.gpName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredPackages(filtered);
  };

  const handleTrackPackage = (trackingCode: string) => {
    // Ouvrir la page de suivi dans un nouvel onglet
    window.open(`/track?code=${trackingCode}`, '_blank');
  };

  const handleContactGP = (gpPhone: string) => {
    if (!gpPhone) return;
    const whatsappUrl = `https://wa.me/${gpPhone.replace(/\+/g, '')}`;
    window.open(whatsappUrl, '_blank');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-10">
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="lg" text="Chargement de vos colis..." />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mes Colis</h1>
            <p className="text-gray-600 mt-2">Suivez tous vos envois en temps réel</p>
          </div>
          <Button variant="outline" onClick={() => router.push('/send-package')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Nouvel envoi
          </Button>
        </div>

        {/* Filtres */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Rechercher un colis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="Filtrer par statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="pending">En attente</SelectItem>
              <SelectItem value="accepted">Accepté</SelectItem>
              <SelectItem value="in_transit">En transit</SelectItem>
              <SelectItem value="delivered">Livré</SelectItem>
              <SelectItem value="cancelled">Annulé</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{packages.length}</div>
            <div className="text-sm text-gray-600">Total</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {packages.filter(p => p.status === 'pending').length}
            </div>
            <div className="text-sm text-gray-600">En attente</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {packages.filter(p => p.status === 'in_transit').length}
            </div>
            <div className="text-sm text-gray-600">En transit</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {packages.filter(p => p.status === 'delivered').length}
            </div>
            <div className="text-sm text-gray-600">Livrés</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">
              {packages.filter(p => p.status === 'cancelled').length}
            </div>
            <div className="text-sm text-gray-600">Annulés</div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des colis */}
      {filteredPackages.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchTerm || statusFilter !== 'all' ? 'Aucun colis trouvé' : 'Aucun colis'}
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || statusFilter !== 'all' 
                ? 'Essayez de modifier vos filtres de recherche'
                : 'Commencez par envoyer votre premier colis'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <Button onClick={() => router.push('/send-package')}>
                Envoyer un colis
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredPackages.map((pkg) => (
            <Card key={pkg.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">
                        {productIcons[pkg.productType as keyof typeof productIcons]}
                      </span>
                      <div>
                        <h3 className="font-semibold text-lg">{pkg.trackingCode}</h3>
                        <p className="text-sm text-gray-600">
                          {pkg.departureCity} → {pkg.arrivalCity}
                        </p>
                      </div>
                      <Badge className={statusColors[pkg.status]}>
                        {statusLabels[pkg.status]}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-gray-400" />
                        <span>{pkg.productType} • {pkg.weight}kg</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-gray-400" />
                        <span>{formatDate(pkg.createdAt)}</span>
                      </div>
                      {pkg.gpName && (
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600">Transporteur:</span>
                          <span className="font-medium">{pkg.gpName}</span>
                        </div>
                      )}
                      {pkg.price && (
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600">Prix:</span>
                          <span className="font-medium">{pkg.price}€</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTrackPackage(pkg.trackingCode)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Suivre
                    </Button>
                    {pkg.gpPhone && pkg.status !== 'cancelled' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => pkg.gpPhone && handleContactGP(pkg.gpPhone)}
                      >
                        <MessageSquare className="h-4 w-4 mr-1" />
                        Contacter
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
