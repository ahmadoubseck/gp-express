'use client';

import { Button } from '@/components/ui/button';
import { PricingCard } from '@/components/pricing/PricingCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, TrendingUp, Users, Shield, HeadphonesIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PricingPage() {
  const router = useRouter();

  const clientPlans = [
    {
      title: 'Gratuit',
      price: '0€',
      description: 'Pour les envois occasionnels',
      features: [
        'Jusqu\'à 3 colis par mois',
        'Accès aux GPs vérifiés',
        'Suivi de base',
        'Support email'
      ],
      cta: 'Commencer gratuitement',
    },
    {
      title: 'Premium',
      price: '9.99€/mois',
      description: 'Pour les envois réguliers',
      features: [
        'Colis illimités',
        'GPs prioritaires',
        'Suivi en temps réel',
        'Assurance incluse',
        'Support prioritaire',
        'Historique complet'
      ],
      popular: true,
      cta: 'S\'abonner Premium',
    },
    {
      title: 'Business',
      price: '29.99€/mois',
      description: 'Pour les professionnels',
      features: [
        'Tout le Premium',
        'Multi-utilisateurs',
        'API d\'intégration',
        'Rapports personnalisés',
        'Dédicace commerciale',
        'SLA garanti'
      ],
      cta: 'S\'abonner Business',
    },
  ];

  const gpPlans = [
    {
      title: 'Basic',
      price: '0€ + 10% commission',
      description: 'Pour commencer',
      features: [
        'Jusqu\'à 5 transports/mois',
        'Profil visible',
        'Notes et avis',
        'Paiement sécurisé'
      ],
      cta: 'Commencer',
    },
    {
      title: 'Pro',
      price: '19.99€/mois + 5% commission',
      description: 'Pour les transporteurs actifs',
      features: [
        'Transports illimités',
        'Mise en avant profil',
        'Clients prioritaires',
        'Assurance transport',
        'Support dédié',
        'Analytics avancés'
      ],
      popular: true,
      cta: 'S\'abonner Pro',
    },
    {
      title: 'Enterprise',
      price: '49.99€/mois + 2% commission',
      description: 'Pour les entreprises',
      features: [
        'Tout le Pro',
        'Marque blanche',
        'Équipe de transporteurs',
        'Gestion flotte',
        'Consultant dédié',
        'Commission sur mesure'
      ],
      cta: 'Nous contacter',
    },
  ];

  return (
    <div className="container mx-auto py-12 space-y-16">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Tarifs GP Express</h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Choisissez le plan qui vous convient. Commencez gratuitement, passez à premium quand vous êtes prêt.
        </p>
        <div className="flex justify-center space-x-4">
          <Badge variant="outline">Annulation sans engagement</Badge>
          <Badge variant="outline">Mise à jour flexible</Badge>
          <Badge variant="outline">Support 24/7</Badge>
        </div>
      </div>

      {/* Client Pricing */}
      <section className="space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold">Pour les Clients</h2>
          <p className="text-muted-foreground">Envoyez vos colis en toute sécurité</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {clientPlans.map((plan, index) => (
            <PricingCard
              key={index}
              {...plan}
              onSubscribe={() => router.push('/auth/sign-in')}
            />
          ))}
        </div>
      </section>

      {/* GP Pricing */}
      <section className="space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold">Pour les Transporteurs (GP)</h2>
          <p className="text-muted-foreground">Monétisez vos voyages</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {gpPlans.map((plan, index) => (
            <PricingCard
              key={index}
              {...plan}
              onSubscribe={() => router.push('/auth/sign-in')}
            />
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold">Pourquoi choisir GP Express ?</h2>
          <p className="text-muted-foreground">La plateforme la plus fiable pour vos envois</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader>
              <TrendingUp className="w-8 h-8 text-primary mb-2" />
              <CardTitle className="text-lg">Croissance Rapide</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Rejoignez des milliers d'utilisateurs et développez votre activité
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Users className="w-8 h-8 text-primary mb-2" />
              <CardTitle className="text-lg">Communauté Vérifiée</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Tous nos GPs sont vérifiés pour garantir la sécurité
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Shield className="w-8 h-8 text-primary mb-2" />
              <CardTitle className="text-lg">Protection Totale</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Assurance incluse sur tous les colis premium
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <HeadphonesIcon className="w-8 h-8 text-primary mb-2" />
              <CardTitle className="text-lg">Support 24/7</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Notre équipe est disponible pour vous aider à tout moment
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center space-y-6 bg-primary/5 rounded-lg p-8">
        <h2 className="text-3xl font-bold">Prêt à commencer ?</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Rejoignez des milliers d'utilisateurs qui font confiance à GP Express pour leurs envois entre le Sénégal et le reste du monde.
        </p>
        <div className="space-x-4">
          <Button size="lg" onClick={() => router.push('/auth/sign-in')}>
            S'inscrire gratuitement
          </Button>
          <Button size="lg" variant="outline" onClick={() => router.push('/send-package')}>
            Voir comment ça marche
          </Button>
        </div>
      </section>
    </div>
  );
}
