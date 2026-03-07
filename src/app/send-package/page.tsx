'use client';

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, Package, MapPin, Weight, DollarSign, Info, Shield, Clock, Star } from "lucide-react";
import { GradientText } from "@/components/ui/gradient-text";
import { AnimatedGradient } from "@/components/ui/animated-gradient";
import { useState } from "react";

const sendPackageSchema = z.object({
  departureCity: z.string().min(2, {
    message: "La ville de départ doit comporter au moins 2 caractères.",
  }).regex(/^[a-zA-Z\s\-\']{2,50}$/, {
    message: "Format de ville invalide. Utilisez uniquement des lettres, espaces, tirets et apostrophes.",
  }),
  arrivalCity: z.string().min(2, {
    message: "La ville d'arrivée doit comporter au moins 2 caractères.",
  }).regex(/^[a-zA-Z\s\-\']{2,50}$/, {
    message: "Format de ville invalide. Utilisez uniquement des lettres, espaces, tirets et apostrophes.",
  }),
  productType: z.enum(['enveloppe', 'telephone', 'bazin', 'autre', 'iphone', 'ordinateur', 'perruque', 'airpods'], {
    required_error: "Veuillez sélectionner un type de produit.",
  }),
  weight: z.number({
    required_error: "Veuillez entrer le poids du colis.",
    invalid_type_error: "Le poids doit être un nombre.",
  }).min(0.1, { message: "Le poids doit être supérieur à 0.1 kg." })
    .max(50, { message: "Le poids ne peut pas dépasser 50 kg par colis." }),
  value: z.number({
    required_error: "Veuillez entrer la valeur du colis.",
    invalid_type_error: "La valeur doit être un nombre.",
  }).min(1, { message: "La valeur doit être supérieure à 1€." })
    .max(10000, { message: "La valeur ne peut pas dépasser 10 000€ par colis." }),
  description: z.string().optional(),
  recipientName: z.string().min(2, {
    message: "Le nom du destinataire doit comporter au moins 2 caractères.",
  }).max(100, { message: "Le nom ne peut pas dépasser 100 caractères." }),
  recipientPhone: z.string().regex(/^(\+33|\+221|0)[1-9][0-9]{8,14}$/, {
    message: "Format de téléphone invalide. Utilisez +33, +221 ou 0 suivi de 9-15 chiffres.",
  }),
  recipientAddress: z.string().min(10, {
    message: "L'adresse doit comporter au moins 10 caractères.",
  }).max(500, { message: "L'adresse ne peut pas dépasser 500 caractères." }),
  senderEmail: z.string().email({
    message: "Adresse email invalide.",
  }).max(100, { message: "L'email ne peut pas dépasser 100 caractères." }),
});

export type SendPackageValues = z.infer<typeof sendPackageSchema>;

export default function SendPackagePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<SendPackageValues>({
    resolver: zodResolver(sendPackageSchema),
    defaultValues: {
      departureCity: "",
      arrivalCity: "",
      productType: undefined,
      weight: undefined,
      value: undefined,
      description: "",
      recipientName: "",
      recipientPhone: "",
      recipientAddress: "",
      senderEmail: "",
    },
  });

  const onSubmit = async (values: SendPackageValues) => {
    setIsSubmitting(true);
    try {
      console.log('Form submitted with values:', values);
      
      // Ajout de validation côté client supplémentaire
      if (!values.departureCity || !values.arrivalCity || !values.productType || !values.weight || !values.value) {
        console.error('Missing required fields:', values);
        throw new Error('Tous les champs obligatoires doivent être remplis');
      }

      // Sanitisation des données avant envoi
      const sanitizedValues = {
        ...values,
        departureCity: values.departureCity.trim(),
        arrivalCity: values.arrivalCity.trim(),
        description: values.description?.trim() || '',
        weight: parseFloat(values.weight.toFixed(2)),
        value: parseFloat(values.value.toFixed(2)),
      };

      console.log('Sanitized values:', sanitizedValues);

      // Simuler l'envoi du formulaire (pour le moment)
      // const response = await fetch('/api/send-package', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
      //   },
      //   body: JSON.stringify(sanitizedValues),
      // });

      // if (!response.ok) {
      //   const errorData = await response.json().catch(() => ({}));
      //   throw new Error(errorData.message || 'Erreur lors de l\'envoi du colis');
      // }

      // const result = await response.json();

      toast({
        title: "Colis enregistré !",
        description: "Votre colis a été enregistré avec succès. Redirection vers les transporteurs disponibles...",
      });

      // Redirection vers la liste des GPs avec les paramètres du colis
      const queryParams = new URLSearchParams({
        departureCity: sanitizedValues.departureCity,
        arrivalCity: sanitizedValues.arrivalCity,
        productType: sanitizedValues.productType,
        packageWeight: sanitizedValues.weight.toString(),
        packageValue: sanitizedValues.value.toString(),
        packageDescription: sanitizedValues.description,
      });

      console.log('Redirecting to:', `/gps-list?${queryParams.toString()}`);

      setTimeout(() => {
        router.push(`/gps-list?${queryParams.toString()}`);
      }, 1500);
    } catch (error: any) {
      console.error('Erreur lors de l\'envoi du colis:', error);
      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue lors de l'envoi du colis. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const productTypes = [
    { value: 'enveloppe', label: 'Enveloppe', icon: '📧', description: 'Documents, lettres, papiers' },
    { value: 'telephone', label: 'Téléphone', icon: '📱', description: 'Smartphones, téléphones portables' },
    { value: 'iphone', label: 'iPhone', icon: '🍎', description: 'iPhones et accessoires Apple' },
    { value: 'ordinateur', label: 'Ordinateur', icon: '💻', description: 'Laptops, ordinateurs portables' },
    { value: 'bazin', label: 'Bazin', icon: '👗', description: 'Tissus bazin, vêtements traditionnels' },
    { value: 'perruque', label: 'Perruque', icon: '💇', description: 'Perruques, extensions capillaires' },
    { value: 'airpods', label: 'AirPods', icon: '🎧', description: 'Écouteurs sans fil Apple' },
    { value: 'autre', label: 'Autre', icon: '📦', description: 'Autres types de produits' },
  ];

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
                <Package className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Envoyer un colis</h1>
                <p className="text-sm text-muted-foreground">Remplissez les informations pour trouver le meilleur transporteur</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Formulaire principal */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-2 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Package className="h-5 w-5 text-primary" />
                  <span>Informations du colis</span>
                </CardTitle>
                <CardDescription>
                  Détaillez précisément votre colis pour trouver le transporteur idéal
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    {/* Section Destination */}
                    <div className="space-y-6">
                      <div className="flex items-center space-x-2 pb-2 border-b">
                        <MapPin className="h-4 w-4 text-primary" />
                        <h3 className="text-lg font-semibold">Destination</h3>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="departureCity"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Ville de départ</FormLabel>
                              <FormControl>
                                <Input placeholder="Ex: Dakar" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="arrivalCity"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Ville d'arrivée</FormLabel>
                              <FormControl>
                                <Input placeholder="Ex: Paris" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* Section Produit */}
                    <div className="space-y-6">
                      <div className="flex items-center space-x-2 pb-2 border-b">
                        <Package className="h-4 w-4 text-primary" />
                        <h3 className="text-lg font-semibold">Type de produit</h3>
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="productType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Catégorie du produit</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-12">
                                  <SelectValue placeholder="Sélectionnez le type de produit" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {productTypes.map((type) => (
                                  <SelectItem key={type.value} value={type.value}>
                                    <div className="flex items-center space-x-3">
                                      <span className="text-lg">{type.icon}</span>
                                      <div>
                                        <div className="font-medium">{type.label}</div>
                                        <div className="text-xs text-muted-foreground">{type.description}</div>
                                      </div>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Section Caractéristiques */}
                    <div className="space-y-6">
                      <div className="flex items-center space-x-2 pb-2 border-b">
                        <Weight className="h-4 w-4 text-primary" />
                        <h3 className="text-lg font-semibold">Caractéristiques</h3>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="weight"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center space-x-2">
                                <Weight className="h-4 w-4" />
                                <span>Poids (kg)</span>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  step="0.1"
                                  placeholder="0.5"
                                  value={field.value || ''}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    field.onChange(value === '' ? undefined : parseFloat(value));
                                  }}
                                />
                              </FormControl>
                              <FormDescription>
                                Poids exact du colis en kilogrammes
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="value"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center space-x-2">
                                <DollarSign className="h-4 w-4" />
                                <span>Valeur estimée (€)</span>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="100"
                                  value={field.value || ''}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    field.onChange(value === '' ? undefined : parseFloat(value));
                                  }}
                                />
                              </FormControl>
                              <FormDescription>
                                Valeur déclarée pour l'assurance
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description (optionnel)</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Décrivez votre colis en détail..."
                                className="min-h-[100px]"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              Précisez les particularités, fragilité, ou instructions spéciales
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <AnimatedGradient variant="button" className="rounded-xl">
                      <Button 
                        type="submit" 
                        size="lg" 
                        className="w-full h-14 text-lg border-0"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                            Recherche des transporteurs...
                          </>
                        ) : (
                          <>
                            Trouver un transporteur
                            <ArrowLeft className="ml-2 h-5 w-5 rotate-180" />
                          </>
                        )}
                      </Button>
                    </AnimatedGradient>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Carte confiance */}
            <Card className="border-2 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-primary">
                  <Shield className="h-5 w-5" />
                  <span>Garantie GP Express</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="rounded-full bg-green-100 p-1">
                    <Shield className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Assurance jusqu'à 1000€</p>
                    <p className="text-xs text-muted-foreground">Vos colis sont protégés</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="rounded-full bg-blue-100 p-1">
                    <Clock className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Livraison rapide</p>
                    <p className="text-xs text-muted-foreground">48-72h en moyenne</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="rounded-full bg-purple-100 p-1">
                    <Package className="h-4 w-4 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Suivi temps réel</p>
                    <p className="text-xs text-muted-foreground">Suivez votre colis étape par étape</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Carte infos */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Info className="h-5 w-5" />
                  <span>Conseils utiles</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <div className="h-2 w-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground">
                      Emballez soigneusement votre colis pour garantir sa sécurité pendant le transport
                    </p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="h-2 w-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground">
                      Déclarez la valeur réelle de votre colis pour une couverture d'assurance optimale
                    </p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="h-2 w-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground">
                      Vérifiez les produits interdits et les restrictions douanières du pays de destination
                    </p>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="rounded-lg bg-muted p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Produits interdits</p>
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="secondary" className="text-xs">Armes</Badge>
                      <Badge variant="secondary" className="text-xs">Stupéfiants</Badge>
                      <Badge variant="secondary" className="text-xs">Contrefaçon</Badge>
                      <Badge variant="secondary" className="text-xs">Produits périssables</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <Card className="bg-gradient-to-br from-primary/5 to-secondary/5">
              <CardContent className="pt-6">
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold">
                    <GradientText>2,500+</GradientText>
                  </div>
                  <p className="text-sm text-muted-foreground">Transporteurs vérifiés disponibles</p>
                  <div className="flex items-center justify-center space-x-1 pt-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">4.9/5 satisfaction client</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
