'use client';

import {Button} from "@/components/ui/button";
import {useRouter} from "next/navigation";

export default function OrderConfirmationPage() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2">
      <h1 className="text-4xl font-bold mb-4">Colis bien envoyé !</h1>
      <p className="text-lg mb-4">
        Votre colis a été envoyé avec succès. Merci de votre confiance !
      </p>
      <Button onClick={() => router.push("/")}>Suivre mon colis</Button>
    </div>
  );
}
