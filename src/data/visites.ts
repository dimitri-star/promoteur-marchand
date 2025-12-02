// Données partagées pour les visites chantier

export interface VisiteChantier {
  id: string;
  titre: string;
  projet: string;
  projetId: string;
  chantier: string;
  date: string;
  heure: string;
  duree?: number; // en minutes
  type: "inspection" | "suivi" | "réception";
  adresse: string;
  latitude?: number;
  longitude?: number;
  objectif?: string;
  checklist?: ChecklistItem[];
  photos?: Photo[];
  compteRendu?: string;
  commentaire?: string;
  statut?: "planifiée" | "en_cours" | "terminée" | "annulée";
}

export interface ChecklistItem {
  id: string;
  libelle: string;
  statut: "à_faire" | "fait" | "non_applicable";
  commentaire?: string;
}

export interface Photo {
  id: string;
  url: string;
  nom: string;
  date: string;
  description?: string;
}

// Données initiales des visites
export const visitesData: VisiteChantier[] = [
  {
    id: "v1",
    titre: "Visite gros œuvre",
    projet: "Résidence Les Jardins",
    projetId: "1",
    chantier: "Chantier A - Appartements",
    date: "2024-01-19",
    heure: "09:00",
    duree: 60,
    type: "inspection",
    adresse: "15 Rue de la Paix, 75001 Paris",
    latitude: 48.8566,
    longitude: 2.3522,
    objectif: "Vérifier l'avancement des travaux de gros œuvre et contrôler la qualité des matériaux",
    statut: "planifiée",
    checklist: [
      { id: "c1", libelle: "Vérification des fondations", statut: "à_faire" },
      { id: "c2", libelle: "Contrôle des murs porteurs", statut: "à_faire" },
      { id: "c3", libelle: "Inspection des réseaux", statut: "à_faire" },
    ],
    photos: [],
    compteRendu: "",
  },
  {
    id: "v2",
    titre: "Réception finitions",
    projet: "Immeuble Le Panorama",
    projetId: "2",
    chantier: "Chantier C - Façades",
    date: "2024-01-19",
    heure: "14:00",
    duree: 90,
    type: "réception",
    adresse: "42 Avenue des Champs, 69001 Lyon",
    latitude: 48.8705,
    longitude: 2.3074,
    objectif: "Réceptionner les travaux de finition des façades",
    statut: "planifiée",
    checklist: [
      { id: "c4", libelle: "Vérification des enduits", statut: "à_faire" },
      { id: "c5", libelle: "Contrôle des menuiseries", statut: "à_faire" },
      { id: "c6", libelle: "Inspection de l'étanchéité", statut: "à_faire" },
    ],
    photos: [],
    compteRendu: "",
  },
  {
    id: "v3",
    titre: "Suivi avancement",
    projet: "Résidence Les Jardins",
    projetId: "1",
    chantier: "Chantier B - Parking",
    date: "2024-01-20",
    heure: "10:30",
    duree: 45,
    type: "suivi",
    adresse: "15 Rue de la Paix, 75001 Paris",
    latitude: 48.8566,
    longitude: 2.3522,
    objectif: "Faire le point sur l'avancement du chantier parking",
    statut: "planifiée",
    checklist: [
      { id: "c7", libelle: "Vérification du béton", statut: "à_faire" },
      { id: "c8", libelle: "Contrôle des canalisations", statut: "à_faire" },
    ],
    photos: [],
    compteRendu: "",
  },
];

// Fonctions utilitaires
export const getVisitesByProjet = (projetId: string, visites: VisiteChantier[]): VisiteChantier[] => {
  return visites.filter((v) => v.projetId === projetId);
};

export const getVisitesByDate = (date: string, visites: VisiteChantier[]): VisiteChantier[] => {
  return visites.filter((v) => v.date === date);
};

