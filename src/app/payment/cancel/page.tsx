'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { XCircle, RefreshCw, ArrowLeft, CreditCard } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function PaymentCancelPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const sessionIdParam = searchParams.get('session_id');
    setSessionId(sessionIdParam);
    setIsLoading(false);
  }, [searchParams]);

  if (isLoading) {
    return (
      <div className="container mx-auto py-10">
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="lg" text="Chargement..." />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-2xl mx-auto">
        <Button variant="ghost" onClick={() => router.push('/')} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour à l'accueil
        </Button>

        <Card className="text-center">
          <CardContent className="p-8">
            <div className="mb-6">
              <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <h1 className="text-2xl font-bold text-red-600 mb-2">
                Paiement annulé
              </h1>
              <p className="text-gray-600">
                Votre paiement a été annulé. Aucun montant n'a été débité de votre compte.
              </p>
            </div>

            <div className="bg-yellow-50 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-yellow-900 mb-2">Que s'est-il passé ?</h3>
              <p className="text-sm text-yellow-800">
                Le processus de paiement a été interrompu. Cela peut arriver si :
              </p>
              <ul className="text-sm text-yellow-800 mt-2 space-y-1 text-left">
                <li>• Vous avez fermé la fenêtre de paiement</li>
                <li>• Une erreur technique est survenue</li>
                <li>• La carte a été refusée</li>
                <li>• Vous avez annulé manuellement</li>
              </ul>
            </div>

            <div className="bg-blue-50 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-blue-900 mb-2">Pas de problème !</h3>
              <p className="text-sm text-blue-800">
                Vous pouvez réessayer le paiement à tout moment. Votre commande est toujours en attente.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button onClick={() => router.back()} className="flex-1">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Réessayer le paiement
                </Button>
                <Button variant="outline" onClick={() => router.push('/my-packages')} className="flex-1">
                  Voir mes commandes
                </Button>
                <Button variant="outline" onClick={() => router.push('/')} className="flex-1">
                  Accueil
                </Button>
              </div>

              {sessionId && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600">
                    ID de session : {sessionId}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Si le problème persiste, contactez notre support avec cette référence.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
