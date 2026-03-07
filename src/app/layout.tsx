import type {Metadata} from 'next';
import {Inter} from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { HelpCircle, MessageCircle } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'GP Express - Livraison de colis Sénégal-Monde',
  description: 'La solution de référence pour envoyer vos colis entre le Sénégal et le reste du monde. Rapide, sécurisé et économique.',
  keywords: ['livraison', 'colis', 'Sénégal', 'international', 'transport', 'GP Express'],
  authors: [{ name: 'GP Express Team' }],
  openGraph: {
    title: 'GP Express - Livraison de colis Sénégal-Monde',
    description: 'La solution de référence pour envoyer vos colis entre le Sénégal et le reste du monde.',
    type: 'website',
    locale: 'fr_FR',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${inter.variable} font-sans`}>
      <body className="antialiased">
        {children}
        <Toaster />
        
        {/* Floating Help Button */}
        <div className="fixed bottom-6 right-6 z-40">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="relative flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-all hover:scale-110 hover:shadow-xl">
                <MessageCircle className="h-6 w-6" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3 rounded-full bg-green-500 animate-pulse" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="max-w-md">
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center space-x-2">
                  <HelpCircle className="h-5 w-5" />
                  <span>Besoin d'aide ?</span>
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Notre service client est disponible 24h/24 et 7j/7 pour vous accompagner dans vos envois.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="space-y-4 py-4">
                <div className="rounded-lg bg-muted p-4 space-y-2">
                  <h4 className="font-medium">Contact rapide</h4>
                  <p className="text-sm text-muted-foreground">📞 +221 33 123 45 67</p>
                  <p className="text-sm text-muted-foreground">✉️ support@gp-express.sn</p>
                  <p className="text-sm text-muted-foreground">💬 WhatsApp: +221 77 123 45 67</p>
                </div>
                <div className="rounded-lg bg-muted p-4 space-y-2">
                  <h4 className="font-medium">Horaires d'ouverture</h4>
                  <p className="text-sm text-muted-foreground">Lun - Ven: 8h - 20h</p>
                  <p className="text-sm text-muted-foreground">Sam - Dim: 9h - 18h</p>
                </div>
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel>Fermer</AlertDialogCancel>
                <AlertDialogAction>Contacter le support</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </body>
    </html>
  );
}

