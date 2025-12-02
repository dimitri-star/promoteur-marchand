// Données partagées pour les projets - source unique de vérité

export interface Projet {
  id: string;
  nom: string;
  ville: string;
  statut: "en_cours" | "planifié" | "terminé" | "en_pause" | "archivé" | "en_retard";
  budget: number;
  depense: number;
  pourcentageRealise: number;
  responsable: string;
  type: "Maison" | "Immeuble" | "Rénovation" | "Commercial" | "Mixte" | "résidentiel" | "commercial" | "mixte";
  adresse?: string;
  nombreFournisseurs?: number;
  nombreFactures?: number;
  dateDebut?: string;
  dateFinPrevue?: string;
}

// Données initiales des projets - source unique
export const projetsData: Projet[] = [
  {
    id: "1",
    nom: "Résidence Les Jardins",
    ville: "Paris",
    statut: "en_cours",
    budget: 2500000,
    depense: 1875000,
    pourcentageRealise: 75,
    responsable: "Jean Dupont",
    type: "Immeuble",
    adresse: "15 Rue de la Paix, 75001 Paris",
    dateDebut: "2023-06-01",
    dateFinPrevue: "2024-06-30",
  },
  {
    id: "2",
    nom: "Immeuble Le Panorama",
    ville: "Lyon",
    statut: "planifié",
    budget: 1800000,
    depense: 360000,
    pourcentageRealise: 20,
    responsable: "Marie Martin",
    type: "Immeuble",
    adresse: "42 Avenue des Champs, 69001 Lyon",
    dateDebut: "2024-02-01",
    dateFinPrevue: "2025-02-28",
  },
  {
    id: "3",
    nom: "Centre Commercial Les Halles",
    ville: "Marseille",
    statut: "en_cours",
    budget: 5000000,
    depense: 3250000,
    pourcentageRealise: 65,
    responsable: "Pierre Bernard",
    type: "Commercial",
    adresse: "8 Boulevard du Port, 13001 Marseille",
    dateDebut: "2023-03-01",
    dateFinPrevue: "2024-12-31",
  },
  {
    id: "4",
    nom: "Résidence Le Parc",
    ville: "Paris",
    statut: "en_pause",
    budget: 1200000,
    depense: 480000,
    pourcentageRealise: 40,
    responsable: "Sophie Leroy",
    type: "Rénovation",
    adresse: "25 Avenue du Parc, 75016 Paris",
    dateDebut: "2023-09-01",
    dateFinPrevue: "2024-05-31",
  },
  {
    id: "5",
    nom: "Complexe Mixte Les Terrasses",
    ville: "Toulouse",
    statut: "planifié",
    budget: 3200000,
    depense: 0,
    pourcentageRealise: 0,
    responsable: "Luc Moreau",
    type: "Mixte",
    adresse: "12 Rue de la République, 31000 Toulouse",
    dateDebut: "2024-03-01",
    dateFinPrevue: "2025-08-31",
  },
  {
    id: "6",
    nom: "Résidence Les Oliviers",
    ville: "Nice",
    statut: "terminé",
    budget: 950000,
    depense: 950000,
    pourcentageRealise: 100,
    responsable: "Anne Petit",
    type: "Maison",
    adresse: "30 Promenade des Anglais, 06000 Nice",
    dateDebut: "2022-01-01",
    dateFinPrevue: "2023-12-31",
  },
  {
    id: "7",
    nom: "Bureaux Le Business Center",
    ville: "Paris",
    statut: "en_cours",
    budget: 4200000,
    depense: 2520000,
    pourcentageRealise: 60,
    responsable: "Jean Dupont",
    type: "Commercial",
    adresse: "50 Avenue des Champs-Élysées, 75008 Paris",
    dateDebut: "2023-04-01",
    dateFinPrevue: "2024-10-31",
  },
  {
    id: "8",
    nom: "Résidence Les Pins",
    ville: "Bordeaux",
    statut: "planifié",
    budget: 1500000,
    depense: 150000,
    pourcentageRealise: 10,
    responsable: "Claude Dubois",
    type: "Immeuble",
    adresse: "18 Quai des Chartrons, 33000 Bordeaux",
    dateDebut: "2024-04-01",
    dateFinPrevue: "2025-06-30",
  },
];

// Fonctions utilitaires pour calculer les statistiques
export const getProjetsActifs = (projets: Projet[]): number => {
  return projets.filter((p) => p.statut === "en_cours").length;
};

export const getProjetsParStatut = (projets: Projet[]) => {
  return {
    en_cours: projets.filter((p) => p.statut === "en_cours").length,
    planifié: projets.filter((p) => p.statut === "planifié").length,
    terminé: projets.filter((p) => p.statut === "terminé").length,
    en_pause: projets.filter((p) => p.statut === "en_pause").length,
    archivé: projets.filter((p) => p.statut === "archivé").length,
  };
};

export const getTotalBudget = (projets: Projet[]): number => {
  return projets.reduce((sum, p) => sum + p.budget, 0);
};

export const getTotalDepense = (projets: Projet[]): number => {
  return projets.reduce((sum, p) => sum + p.depense, 0);
};

