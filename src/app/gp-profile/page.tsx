'use client';

import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Button} from "@/components/ui/button";
import {useEffect, useState} from "react";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {Input} from "@/components/ui/input";
import {Textarea} from "@/components/ui/textarea";
import {useForm} from "react-hook-form";
import * as z from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {cn} from "@/lib/utils";
import {useToast} from "@/hooks/use-toast";

const profileFormSchema = z.object({
  name: z.string().min(2, {
    message: "Le nom doit comporter au moins 2 caractères.",
  }),
  lastName: z.string().min(2, {
    message: "Le prénom doit comporter au moins 2 caractères.",
  }),
  serviceName: z.string().min(2, {
    message: "Le nom du service doit comporter au moins 2 caractères.",
  }),
  phone: z.string().min(8, {
    message: "Le numéro de téléphone doit comporter au moins 8 caractères.",
  }),
  about: z.string().max(250, {
    message: "La description ne doit pas dépasser 250 caractères.",
  }).optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function GPProfilePage() {
  const {toast} = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "Fatou",
      lastName: "Diop",
      serviceName: "GP Express Dakar",
      phone: "+221771234567",
      about: "Je suis une GP passionnée basée à Dakar, prête à livrer vos colis rapidement et en toute sécurité.",
    },
  });

  function onSubmit(data: ProfileFormValues) {
    console.log(data);
    toast({
      title: "Profil mis à jour.",
      description: "Vos informations de profil ont été mises à jour avec succès.",
    });
    setIsEditing(false);
  }

  return (
    <div className="container max-w-3xl mx-auto py-10">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-3xl font-bold">Votre Profil</h1>
        <Button onClick={() => setIsEditing(!isEditing)}>{isEditing ? "Voir le profil" : "Modifier le profil"}</Button>
      </div>

      {isEditing ? (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="name"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Nom</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom" {...field} />
                  </FormControl>
                  <FormDescription>
                    Votre nom.
                  </FormDescription>
                  <FormMessage/>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Prénom</FormLabel>
                  <FormControl>
                    <Input placeholder="Prénom" {...field} />
                  </FormControl>
                  <FormDescription>
                    Votre prénom.
                  </FormDescription>
                  <FormMessage/>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="serviceName"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Nom du service GP</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom du service GP" {...field} />
                  </FormControl>
                  <FormDescription>
                    Le nom de votre service GP.
                  </FormDescription>
                  <FormMessage/>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Numéro de téléphone</FormLabel>
                  <FormControl>
                    <Input placeholder="Numéro de téléphone" {...field} />
                  </FormControl>
                  <FormDescription>
                    Votre numéro de téléphone pour contact.
                  </FormDescription>
                  <FormMessage/>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="about"
              render={({field}) => (
                <FormItem>
                  <FormLabel>À propos</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Décrivez votre service GP"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Quelques mots sur votre service (250 caractères max).
                  </FormDescription>
                  <FormMessage/>
                </FormItem>
              )}
            />

            <Button type="submit">Enregistrer le profil</Button>
          </form>
        </Form>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center space-x-4">
            <Avatar>
              <AvatarImage src="https://picsum.photos/500/500" alt="Avatar"/>
              <AvatarFallback>FD</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-2xl font-semibold">{form.getValues("name")} {form.getValues("lastName")}</h2>
              <p className="text-muted-foreground">{form.getValues("serviceName")}</p>
            </div>
          </div>
          <div className="grid gap-4">
            <div>
              <h3 className="text-lg font-semibold">Informations</h3>
              <p>Nom: {form.getValues("name")}</p>
              <p>Prénom: {form.getValues("lastName")}</p>
              <p>Nom du service: {form.getValues("serviceName")}</p>
              <p>Téléphone: {form.getValues("phone")}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold">À propos</h3>
              <p>{form.getValues("about") || "Aucune description fournie."}</p>
            </div>
          </div>

          <div className="mt-6 p-4 border rounded">
            <h2 className="text-xl font-semibold">Mes Annonces</h2>
            <p>Aucune annonce publiée pour le moment.</p>
          </div>

          <div className="mt-6 p-4 border rounded">
            <h2 className="text-xl font-semibold">Évaluations</h2>
            <p>Aucune évaluation pour le moment.</p>
          </div>

          <div className="mt-6 p-4 border rounded">
            <h2 className="text-xl font-semibold">Historique de Livraisons</h2>
            <p>Aucune livraison effectuée pour le moment.</p>
          </div>
        </div>
      )}
    </div>
  );
}
