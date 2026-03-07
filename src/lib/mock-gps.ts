export interface Transport {
  id: string;
  departureCity: string;
  arrivalCity: string;
  departureDate: string;
  acceptedProductTypes: string[];
  availableWeightKg: number;
}

export interface GP {
  id: string;
  name: string;
  tarifs: Record<string, number>;
  phone: string;
  serviceName: string;
  about: string;
  profilePicture: string;
  rating: number;
  reviews: Array<{ author: string; text: string }>;
  transports: Transport[];
}

export const mockGPs: GP[] = [
  {
    id: 'gp1',
    name: 'Fatou Diop',
    serviceName: 'GP Express Dakar',
    about: "Livraison rapide et securisee a Dakar et a l'international.",
    phone: '+221771234567',
    profilePicture: 'https://picsum.photos/id/237/200/300',
    rating: 4.5,
    reviews: [
      { author: 'Client A', text: 'Service impeccable, colis arrive a temps.' },
      { author: 'Client B', text: 'Tres professionnelle et communication facile.' },
    ],
    tarifs: {
      enveloppe: 15,
      telephone: 25,
      iphone: 35,
      ordinateur: 50,
      bazin: 30,
      perruque: 28,
      airpods: 20,
      autre: 40,
    },
    transports: [
      {
        id: 'transport1a',
        departureCity: 'Dakar',
        arrivalCity: 'Paris',
        departureDate: '2026-03-15',
        acceptedProductTypes: ['enveloppe', 'telephone', 'iphone', 'airpods'],
        availableWeightKg: 20,
      },
      {
        id: 'transport1b',
        departureCity: 'Dakar',
        arrivalCity: 'Lyon',
        departureDate: '2026-03-20',
        acceptedProductTypes: ['enveloppe', 'bazin', 'perruque'],
        availableWeightKg: 15,
      },
    ],
  },
  {
    id: 'gp2',
    name: 'Moussa Sow',
    serviceName: 'Sow Colis Express',
    about: "Votre colis, notre priorite. Voyages reguliers vers l'Europe.",
    phone: '+221768765432',
    profilePicture: 'https://picsum.photos/id/238/200/300',
    rating: 4.2,
    reviews: [
      { author: 'Client C', text: 'Bon service, mais un leger retard.' },
      { author: 'Client D', text: 'GP fiable, je recommande.' },
    ],
    tarifs: {
      enveloppe: 18,
      telephone: 28,
      iphone: 38,
      ordinateur: 55,
      bazin: 32,
      perruque: 30,
      airpods: 22,
      autre: 45,
    },
    transports: [
      {
        id: 'transport2a',
        departureCity: 'Dakar',
        arrivalCity: 'Paris',
        departureDate: '2026-03-10',
        acceptedProductTypes: ['telephone', 'iphone', 'ordinateur', 'autre'],
        availableWeightKg: 25,
      },
      {
        id: 'transport2b',
        departureCity: 'Thies',
        arrivalCity: 'Marseille',
        departureDate: '2026-03-25',
        acceptedProductTypes: ['bazin', 'perruque', 'enveloppe'],
        availableWeightKg: 10,
      },
    ],
  },
  {
    id: 'gp3',
    name: 'Awa Fall',
    serviceName: 'Fall Transport Logistique',
    about: "Transport de colis vers la France et l'Italie.",
    phone: '+221782345678',
    profilePicture: 'https://picsum.photos/id/239/200/300',
    rating: 4.8,
    reviews: [
      { author: 'Client E', text: 'Excellente communication, colis bien protege.' },
      { author: 'Client F', text: "La meilleure GP que j'ai utilisee !" },
    ],
    tarifs: {
      enveloppe: 12,
      telephone: 22,
      iphone: 30,
      ordinateur: 45,
      bazin: 28,
      perruque: 25,
      airpods: 18,
      autre: 38,
    },
    transports: [
      {
        id: 'transport3a',
        departureCity: 'Dakar',
        arrivalCity: 'Rome',
        departureDate: '2026-04-01',
        acceptedProductTypes: ['enveloppe', 'autre'],
        availableWeightKg: 18,
      },
      {
        id: 'transport3b',
        departureCity: 'Dakar',
        arrivalCity: 'Paris',
        departureDate: '2026-04-05',
        acceptedProductTypes: ['telephone', 'iphone', 'ordinateur', 'bazin', 'perruque', 'airpods'],
        availableWeightKg: 30,
      },
    ],
  },
];

export const findTransportProposal = (gpId: string, transportId: string) => {
  const gp = mockGPs.find((candidate) => candidate.id === gpId);
  if (!gp) return null;
  const transport = gp.transports.find((candidate) => candidate.id === transportId);
  if (!transport) return null;
  return { gp, transport };
};
