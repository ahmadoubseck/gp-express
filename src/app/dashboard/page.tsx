'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Package, Users, TrendingUp, Calendar, Star, Phone } from 'lucide-react';
import { getCurrentUserRole } from '@/lib/auth';

export default function DashboardPage() {
  const router = useRouter();
  const [userRole, setUserRole] = useState<'client' | 'gp'>('client');

  useEffect(() => {
    const role = getCurrentUserRole();
    if (role) {
      setUserRole(role);
    }
  }, []);

  const clientStats = [
    { label: 'Colis envoyés', value: '12', icon: Package },
    { label: 'GPs utilisés', value: '8', icon: Users },
    { label: 'Total dépensé', value: '450€', icon: TrendingUp },
  ];

  const gpStats = [
    { label: 'Transports effectués', value: '24', icon: Package },
    { label: 'Clients satisfaits', value: '18', icon: Users },
    { label: 'Revenus totaux', value: '720€', icon: TrendingUp },
  ];

  const recentActivity = [
    { id: 1, type: 'delivery', title: 'Colis arrivé à Paris', date: '2024-08-15', status: 'completed' },
    { id: 2, type: 'pickup', title: 'Nouvelle demande de Dakar', date: '2024-08-14', status: 'pending' },
    { id: 3, type: 'review', title: 'Nouvel avis 5 étoiles', date: '2024-08-13', status: 'completed' },
  ];

  const upcomingTransports = [
    { id: 1, from: 'Dakar', to: 'Paris', date: '2024-08-20', weight: '15kg', status: 'confirmed' },
    { id: 2, from: 'Thiès', to: 'Lyon', date: '2024-08-25', weight: '8kg', status: 'pending' },
  ];

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Tableau de bord</h1>
          <p className="text-muted-foreground">
            Bienvenue sur GP Express - {userRole === 'client' ? 'Client' : 'Transporteur'}
          </p>
        </div>
        <div className="space-x-2">
          {userRole === 'client' ? (
            <Button onClick={() => router.push('/send-package')}>
              Envoyer un colis
            </Button>
          ) : (
            <Button onClick={() => router.push('/offer-transport')}>
              Proposer un transport
            </Button>
          )}
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {(userRole === 'client' ? clientStats : gpStats).map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="activity" className="space-y-4">
        <TabsList>
          <TabsTrigger value="activity">Activité récente</TabsTrigger>
          {userRole === 'gp' && <TabsTrigger value="transports">Transports à venir</TabsTrigger>}
          <TabsTrigger value="profile">Mon profil</TabsTrigger>
        </TabsList>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Activité récente</CardTitle>
              <CardDescription>Vos dernières activités sur GP Express</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div>
                      <p className="font-medium">{activity.title}</p>
                      <p className="text-sm text-muted-foreground">{activity.date}</p>
                    </div>
                  </div>
                  <Badge variant={activity.status === 'completed' ? 'default' : 'secondary'}>
                    {activity.status === 'completed' ? 'Terminé' : 'En attente'}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {userRole === 'gp' && (
          <TabsContent value="transports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Transports à venir</CardTitle>
                <CardDescription>Vos prochains transports planifiés</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {upcomingTransports.map((transport) => (
                  <div key={transport.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Package className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium">{transport.from} → {transport.to}</p>
                        <p className="text-sm text-muted-foreground">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          {transport.date} • {transport.weight}
                        </p>
                      </div>
                    </div>
                    <Badge variant={transport.status === 'confirmed' ? 'default' : 'secondary'}>
                      {transport.status === 'confirmed' ? 'Confirmé' : 'En attente'}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        )}

        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Mon profil</CardTitle>
              <CardDescription>Gérez vos informations personnelles</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Nom</label>
                  <p className="text-muted-foreground">Jean Dupont</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <p className="text-muted-foreground">jean.dupont@email.com</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Téléphone</label>
                  <p className="text-muted-foreground">
                    <Phone className="w-4 h-4 inline mr-1" />
                    +221 77 123 45 67
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">Note moyenne</label>
                  <p className="text-muted-foreground">
                    <Star className="w-4 h-4 inline mr-1 text-yellow-500" />
                    4.8/5
                  </p>
                </div>
              </div>
              <div className="pt-4">
                <Button variant="outline">Modifier le profil</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
