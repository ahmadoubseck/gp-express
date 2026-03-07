'use client';

import {Button} from "@/components/ui/button";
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
import {Label} from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {Textarea} from "@/components/ui/textarea";
import {useToast} from "@/hooks/use-toast";
import {zodResolver} from "@hookform/resolvers/zod";
import {useForm} from "react-hook-form";
import * as z from "zod";
import {useRouter} from "next/navigation";
import {useState, useEffect} from "react";
import {Calendar} from "@/components/ui/calendar";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {cn} from "@/lib/utils";
import {format} from "date-fns";
import {CalendarIcon} from "lucide-react";
import {Checkbox} from "@/components/ui/checkbox";

const offerTransportSchema = z.object({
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
  departureDate: z.date({
    required_error: "Une date de départ est requise.",
  }),
  acceptedProducts: z.array(z.string()).min(1, {
    message: "Veuillez sélectionner au moins un type de produit.",
  }),
  tarifs: z.object({
    enveloppe: z.number().min(0).max(1000).optional(),
    telephone: z.number().min(0).max(1000).optional(),
    iphone: z.number().min(0).max(1000).optional(),
    ordinateur: z.number().min(0).max(1000).optional(),
    bazin: z.number().min(0).max(1000).optional(),
    perruque: z.number().min(0).max(1000).optional(),
    airpods: z.number().min(0).max(1000).optional(),
    autre: z.number().min(0).max(1000).optional(),
  }).refine(obj => Object.values(obj).some(val => val !== undefined && val > 0), {
    message: "Au moins un tarif doit être défini et supérieur à 0 pour les produits acceptés.",
  }),
  availableWeightKg: z.number({
    required_error: "Veuillez entrer le poids disponible.",
    invalid_type_error: "Le poids doit être un nombre.",
  }).min(1, {message: "Le poids doit être supérieur à 0."})
    .max(100, {message: "Le poids ne peut pas dépasser 100 kg par transport."}),
  contactMethod: z.enum(['whatsapp', 'telephone'], {
    required_error: "Veuillez sélectionner un moyen de contact.",
  }),
});

type OfferTransportValues = z.infer<typeof offerTransportSchema>;

const productOptions = [
  {label: "Enveloppe", value: "enveloppe"},
  {label: "Téléphone", value: "telephone"},
  {label: "iPhone", value: "iphone"},
  {label: "Ordinateur", value: "ordinateur"},
  {label: "Bazin", value: "bazin"},
  {label: "Perruque", value: "perruque"},
  {label: "AirPods", value: "airpods"},
  {label: "Autre", value: "autre"},
];

export default function OfferTransportPage() {
  const {toast} = useToast();
  const router = useRouter();
  const [date, setDate] = useState<Date | undefined>(new Date()); // Initialize as Date or undefined
  const [formattedDate, setFormattedDate] = useState<string>("");

  useEffect(() => {
    if (date) {
      setFormattedDate(format(date, "PPP"));
    } else {
      setFormattedDate("");
    }
  }, [date]);

  const form = useForm<OfferTransportValues>({
    resolver: zodResolver(offerTransportSchema),
    defaultValues: {
      departureCity: "",
      arrivalCity: "",
      departureDate: new Date(),
      acceptedProducts: [],
      tarifs: {
        enveloppe: 15,
        telephone: 25,
        iphone: 30,
        ordinateur: 40,
        bazin: 30,
        perruque: 35,
        airpods: 20,
        autre: 35,
      },
      availableWeightKg: 10, // Changed from availableWeight
      contactMethod: "whatsapp",
    },
  });

  async function onSubmit(data: OfferTransportValues) {
    try {
      // Validation supplémentaire côté client
      if (!data.departureCity || !data.arrivalCity || !data.departureDate || 
          !data.acceptedProducts.length || !data.availableWeightKg || !data.contactMethod) {
        throw new Error('Tous les champs obligatoires doivent être remplis');
      }

      // Validation que les tarifs sont définis pour les produits acceptés
      const hasValidTariffs = data.acceptedProducts.some(product => 
        data.tarifs[product as keyof typeof data.tarifs] && 
        data.tarifs[product as keyof typeof data.tarifs]! > 0
      );

      if (!hasValidTariffs) {
        throw new Error('Au moins un tarif doit être défini pour les produits acceptés');
      }

      // Sanitisation des données avant envoi
      const sanitizedData = {
        ...data,
        departureCity: data.departureCity.trim(),
        arrivalCity: data.arrivalCity.trim(),
        availableWeightKg: parseFloat(data.availableWeightKg.toFixed(2)),
        tarifs: Object.fromEntries(
          Object.entries(data.tarifs).map(([key, value]) => [key, value ? parseFloat(value.toFixed(2)) : undefined])
        ),
      };

      // TODO: Implement Firebase integration
      // await saveTransportOffer(sanitizedData);
      
      toast({
        title: "Annonce de transport publiée !",
        description: "Votre proposition de transport a été ajoutée avec succès.",
      });

      router.push("/gp-profile");
    } catch (error: any) {
      console.error('Error submitting transport offer:', error);
      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue lors de la publication de votre annonce.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="container max-w-2xl mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6 text-center">Proposer un transport de colis</h1>
       <p className="text-muted-foreground mb-8 text-center">
        Offrez vos services de transport aux clients cherchant à envoyer des colis.
      </p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 p-6 shadow-lg rounded-lg bg-card">
          <div className="grid md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="departureCity"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Ville de départ</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Dakar" {...field} />
                  </FormControl>
                  <FormDescription>
                    D'où partez-vous ?
                  </FormDescription>
                  <FormMessage/>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="arrivalCity"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Ville d'arrivée</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Paris" {...field} />
                  </FormControl>
                  <FormDescription>
                    Quelle est votre destination ?
                  </FormDescription>
                  <FormMessage/>
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="departureDate"
            render={({field}) => (
              <FormItem className="flex flex-col">
                <FormLabel>Date de départ</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full md:w-[280px] justify-start text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 opacity-50"/>
                        {date ? formattedDate : (
                          <span>Choisir une date</span>
                        )}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(newDate) => {
                        setDate(newDate);
                        field.onChange(newDate); // Update form value
                      }}
                      disabled={(d) => d < new Date(new Date().setHours(0,0,0,0)) } // Disable past dates
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormDescription>
                  Quand prévoyez-vous de voyager ?
                </FormDescription>
                <FormMessage/>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="acceptedProducts"
            render={({field}) => (
              <FormItem>
                <FormLabel>Types de produits acceptés</FormLabel>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 py-2">
                  {productOptions.map((product) => (
                    <FormField
                      key={product.value}
                      control={form.control}
                      name="acceptedProducts"
                      render={({ field: itemField }) => { // Renamed field to avoid conflict
                        return (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={itemField.value?.includes(product.value)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? itemField.onChange([...(itemField.value || []), product.value])
                                    : itemField.onChange(
                                        (itemField.value || []).filter(
                                          (value) => value !== product.value
                                        )
                                      )
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {product.label}
                            </FormLabel>
                          </FormItem>
                        )
                      }}
                    />
                  ))}
                </div>
                <FormDescription>
                  Quels types de colis pouvez-vous transporter ?
                </FormDescription>
                <FormMessage/>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="tarifs"
            render={({field}) => (
              <FormItem>
                <FormLabel>Vos tarifs par type de produit (€)</FormLabel>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-6">
                  {productOptions.map((product) => (
                    <div key={product.value} className="flex flex-col space-y-1">
                      <Label htmlFor={`tarif-${product.value}`} className="text-sm">{product.label}</Label>
                      <Input
                        type="number"
                        id={`tarif-${product.value}`}
                        placeholder="Prix"
                        min="0"
                        value={field.value[product.value as keyof typeof field.value] || ''}
                        onChange={(e) => {
                          const value = e.target.value === '' ? undefined : parseFloat(e.target.value);
                          field.onChange({
                            ...field.value,
                            [product.value]: value,
                          });
                        }}
                        className="h-9"
                      />
                    </div>
                  ))}
                </div>
                <FormDescription>
                  Fixez vos prix pour chaque catégorie de produit que vous acceptez.
                </FormDescription>
                <FormMessage/>
              </FormItem>
            )}
          />
          <div className="grid md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="availableWeightKg" // Changed from availableWeight
            render={({field}) => (
              <FormItem>
                <FormLabel>Poids total disponible (en kg)</FormLabel>
                <FormControl>
                  <Input 
  type="number" 
  placeholder="Ex: 25" 
  value={field.value || ''}
  onChange={e => {
    const value = e.target.value;
    field.onChange(value === '' ? undefined : parseFloat(value));
  }} 
/>
                </FormControl>
                <FormDescription>
                  Combien de kilogrammes pouvez-vous transporter au total ?
                </FormDescription>
                <FormMessage/>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="contactMethod"
            render={({field}) => (
              <FormItem>
                <FormLabel>Moyen de contact préféré</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un moyen"/>
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    <SelectItem value="telephone">Téléphone</SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>
                  Comment les clients peuvent-ils vous joindre ?
                </FormDescription>
                <FormMessage/>
              </FormItem>
            )}
          />
          </div>
          <Button type="submit" className="w-full">Publier l'annonce de transport</Button>
        </form>
      </Form>
    </div>
  );
}
