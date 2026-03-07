'use client';

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Package, Plane, Shield, Clock, MapPin, Star, ArrowRight, Users, TrendingUp, Globe } from 'lucide-react';
import { GradientText } from "@/components/ui/gradient-text";
import { AnimatedGradient } from "@/components/ui/animated-gradient";
import { FloatingElement } from "@/components/ui/floating-element";
import { StatsCard } from "@/components/ui/stats-card";
import { FeatureCard } from "@/components/ui/feature-card";
import { TestimonialCard } from "@/components/ui/testimonial-card";

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Navigation */}
      <nav className="fixed top-0 z-50 w-full glass-effect">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="rounded-xl bg-primary p-2">
                <Package className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">
                <span className="text-primary">GP</span> Express
              </span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Services</a>
              <a href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">Comment ça marche</a>
              <a href="#testimonials" className="text-muted-foreground hover:text-foreground transition-colors">Témoignages</a>
              <Button variant="outline" onClick={() => router.push("/auth/sign-in")}>
                Se connecter
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 hero-gradient opacity-5" />
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center rounded-full bg-primary/10 px-4 py-2 text-sm text-primary">
                  <Shield className="mr-2 h-4 w-4" />
                  Livraison sécurisée garantie
                </div>
                <h1 className="text-5xl lg:text-7xl font-bold text-balance">
                  <GradientText>
                    Votre colis,
                  </GradientText>
                  <br />
                  <span className="text-foreground">où que vous soyez</span>
                </h1>
                <p className="text-xl text-muted-foreground text-pretty max-w-2xl">
                  La solution de référence pour envoyer vos colis entre le Sénégal et le reste du monde. 
                  Rapide, sécurisé et économique.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <AnimatedGradient variant="button" className="rounded-xl">
                  <Button 
                    size="lg" 
                    className="w-full sm:w-auto h-14 text-lg border-0"
                    onClick={() => router.push("/send-package")}
                  >
                    Envoyer un colis
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </AnimatedGradient>
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="w-full sm:w-auto h-14 text-lg border-2"
                  onClick={() => router.push("/offer-transport")}
                >
                  Devenir transporteur
                </Button>
              </div>
              
              <div className="flex items-center space-x-8 text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span className="text-sm">10,000+ clients</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  <span className="text-sm">4.9/5 satisfaction</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Globe className="h-5 w-5" />
                  <span className="text-sm">50+ pays</span>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <FloatingElement className="relative">
                <div className="relative mx-auto w-full max-w-md">
                  <div className="absolute inset-0 hero-gradient rounded-3xl blur-3xl opacity-20 animate-pulse-slow" />
                  <div className="relative bg-card rounded-3xl shadow-2xl border p-8">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="rounded-full bg-green-500 p-2">
                            <Package className="h-4 w-4 text-white" />
                          </div>
                          <div>
                            <p className="font-semibold">Colis en transit</p>
                            <p className="text-sm text-muted-foreground">Dakar → Paris</p>
                          </div>
                        </div>
                        <span className="text-sm font-medium text-green-600">Actif</span>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Progression</span>
                          <span className="font-medium">75%</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full animate-gradient" style={{ width: '75%' }} />
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">Arrivée estimée</span>
                        </div>
                        <span className="text-sm font-medium">Demain 14h</span>
                      </div>
                    </div>
                  </div>
                </div>
              </FloatingElement>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6">
            <StatsCard
              title="Colis livrés"
              value="50,000+"
              description="Depuis notre lancement"
              icon={Package}
              trend={{ value: "25%", isPositive: true }}
            />
            <StatsCard
              title="Transporteurs"
              value="2,500+"
              description="Vérifiés et de confiance"
              icon={Users}
              trend={{ value: "18%", isPositive: true }}
            />
            <StatsCard
              title="Pays couverts"
              value="50+"
              description="À travers le monde"
              icon={Globe}
              trend={{ value: "12%", isPositive: true }}
            />
            <StatsCard
              title="Satisfaction"
              value="4.9/5"
              description="Note moyenne clients"
              icon={Star}
              trend={{ value: "0.2", isPositive: true }}
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold">
              Pourquoi choisir <GradientText>GP Express</GradientText>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Une solution complète conçue pour simplifier vos envois internationaux
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              title="Livraison ultra-rapide"
              description="Nos transporteurs garantissent des délais de livraison optimisés avec un suivi en temps réel de votre colis du départ à l'arrivée."
              icon={Clock}
            />
            <FeatureCard
              title="Sécurité maximale"
              description="Tous nos transporteurs sont vérifiés, vos colis sont assurés jusqu'à 1000€ et le paiement est sécurisé via escrow."
              icon={Shield}
            />
            <FeatureCard
              title="Tarifs compétitifs"
              description="Comparez les meilleures offres et économisez jusqu'à 60% par rapport aux services postaux traditionnels."
              icon={TrendingUp}
            />
            <FeatureCard
              title="Réseau mondial"
              description="Accédez à notre réseau de transporteurs dans plus de 50 pays pour vos envois vers et depuis le Sénégal."
              icon={Globe}
            />
            <FeatureCard
              title="Suivi en temps réel"
              description="Suivez votre colis étape par étape avec notifications automatiques et localisation GPS en temps réel."
              icon={MapPin}
            />
            <FeatureCard
              title="Service client 24/7"
              description="Notre équipe d'assistance est disponible 7j/7 pour répondre à toutes vos questions et vous accompagner."
              icon={Users}
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold">
              Comment ça <GradientText>marche</GradientText>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Envoyez votre colis en 3 simples étapes
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
                1
              </div>
              <h3 className="text-xl font-semibold">Décrivez votre colis</h3>
              <p className="text-muted-foreground">
                Remplissez le formulaire avec les détails de votre envoi : villes, type de produit, poids et valeur.
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
                2
              </div>
              <h3 className="text-xl font-semibold">Choisissez votre transporteur</h3>
              <p className="text-muted-foreground">
                Comparez les offres disponibles : tarifs, dates de départ, avis des autres clients.
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
                3
              </div>
              <h3 className="text-xl font-semibold">Payez et suivez</h3>
              <p className="text-muted-foreground">
                Payez en toute sécurité et suivez votre colis en temps réel jusqu'à sa livraison.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold">
              Ce que disent nos <GradientText>clients</GradientText>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Des milliers de clients nous font déjà confiance pour leurs envois
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <TestimonialCard
              name="Marie Diop"
              role="Étudiante à Paris"
              content="Service incroyable ! J'ai pu recevoir des documents du Sénégal en seulement 48h. Le suivi en temps réel est très rassurant."
              rating={5}
            />
            <TestimonialCard
              name="Ibrahim Ba"
              role="Entrepreneur à Dakar"
              content="Je fais confiance à GP Express pour tous mes envois professionnels. Les tarifs sont compétitifs et la livraison toujours ponctuelle."
              rating={5}
            />
            <TestimonialCard
              name="Fatoumata Camara"
              role="Mère de famille à Lyon"
              content="J'envoie régulièrement des colis pour ma famille au Sénégal. C'est rapide, sécurisé et beaucoup moins cher que les autres services."
              rating={5}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-secondary p-12 text-center">
            <div className="absolute inset-0 bg-black/10" />
            <div className="relative z-10 space-y-6">
              <h2 className="text-4xl font-bold text-white">
                Prêt à envoyer votre premier colis ?
              </h2>
              <p className="text-xl text-white/90 max-w-2xl mx-auto">
                Rejoignez des milliers de clients qui utilisent déjà GP Express pour leurs envois internationaux.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  size="lg" 
                  variant="secondary"
                  className="h-14 text-lg"
                  onClick={() => router.push("/send-package")}
                >
                  Envoyer un colis
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="h-14 text-lg border-white text-white hover:bg-white hover:text-primary"
                  onClick={() => router.push("/offer-transport")}
                >
                  Devenir transporteur
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
