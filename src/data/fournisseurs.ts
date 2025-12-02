// Données partagées pour les fournisseurs

export interface Fournisseur {
  id: string;
  nom: string;
  contact?: string;
  email?: string;
  telephone?: string;
  typesTravaux?: string[];
  projetIds?: string[];
  scoreQualite?: number; // Optionnel, de 0 à 5
  notes?: Array<{
    date: string;
    auteur: string;
    contenu: string;
  }>;
  documents?: Array<{
    id: string;
    nom: string;
    type: string;
    date: string;
    url?: string;
  }>;
}

// Données initiales des fournisseurs
export const fournisseursData: Fournisseur[] = [
  {
    id: "four1",
    nom: "BTP Construction",
    contact: "Pierre Martin",
    email: "contact@btp.fr",
    telephone: "01 23 45 67 89",
    typesTravaux: ["Gros œuvre", "Maçonnerie"],
    projetIds: ["1", "3"],
    scoreQualite: 4.5,
    notes: [
      {
        date: "2024-01-10",
        auteur: "Jean Dupont",
        contenu: "Excellent travail sur le chantier A. Respect des délais et qualité irréprochable.",
      },
    ],
  },
  {
    id: "four2",
    nom: "Électricité Pro",
    contact: "Marie Dubois",
    email: "contact@elecpro.fr",
    telephone: "01 34 56 78 90",
    typesTravaux: ["Électricité"],
    projetIds: ["1", "4"],
    scoreQualite: 4.0,
  },
  {
    id: "four3",
    nom: "Isolation Plus",
    contact: "Jean Bernard",
    email: "contact@isoplus.fr",
    telephone: "01 45 67 89 01",
    typesTravaux: ["Isolation", "Plomberie"],
    projetIds: ["2"],
    scoreQualite: 3.5,
  },
  {
    id: "four4",
    nom: "Plomberie Express",
    contact: "Sophie Leroy",
    email: "contact@plombexpress.fr",
    telephone: "01 56 78 90 12",
    typesTravaux: ["Plomberie"],
    projetIds: ["1"],
    scoreQualite: 4.8,
  },
];

export const getFournisseursByProjet = (projetId: string): Fournisseur[] => {
  return fournisseursData.filter((f) => f.projetIds?.includes(projetId));
};

