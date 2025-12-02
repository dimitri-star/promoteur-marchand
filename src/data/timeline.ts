// Données partagées pour les timelines de projets

export interface EtapeTimeline {
  id: string;
  nom: "démarrage" | "gros_œuvre" | "second_œuvre" | "finitions" | "livraison";
  datePrevue: string;
  dateReelle?: string;
  statut: "planifiée" | "en_cours" | "terminée" | "en_retard";
  pourcentage?: number; // Pourcentage de complétion de l'étape
}

export interface TimelineProjet {
  projetId: string;
  etapes: EtapeTimeline[];
}

// Données initiales des timelines
export const timelinesData: TimelineProjet[] = [
  {
    projetId: "1",
    etapes: [
      {
        id: "e1-1",
        nom: "démarrage",
        datePrevue: "2023-06-01",
        dateReelle: "2023-06-01",
        statut: "terminée",
        pourcentage: 100,
      },
      {
        id: "e1-2",
        nom: "gros_œuvre",
        datePrevue: "2023-09-30",
        dateReelle: "2023-10-15",
        statut: "terminée",
        pourcentage: 100,
      },
      {
        id: "e1-3",
        nom: "second_œuvre",
        datePrevue: "2024-03-31",
        dateReelle: undefined,
        statut: "en_cours",
        pourcentage: 65,
      },
      {
        id: "e1-4",
        nom: "finitions",
        datePrevue: "2024-09-30",
        dateReelle: undefined,
        statut: "planifiée",
        pourcentage: 0,
      },
      {
        id: "e1-5",
        nom: "livraison",
        datePrevue: "2024-12-31",
        dateReelle: undefined,
        statut: "planifiée",
        pourcentage: 0,
      },
    ],
  },
  {
    projetId: "2",
    etapes: [
      {
        id: "e2-1",
        nom: "démarrage",
        datePrevue: "2024-02-01",
        dateReelle: "2024-02-01",
        statut: "terminée",
        pourcentage: 100,
      },
      {
        id: "e2-2",
        nom: "gros_œuvre",
        datePrevue: "2024-08-31",
        dateReelle: undefined,
        statut: "en_cours",
        pourcentage: 20,
      },
      {
        id: "e2-3",
        nom: "second_œuvre",
        datePrevue: "2024-12-31",
        dateReelle: undefined,
        statut: "planifiée",
        pourcentage: 0,
      },
      {
        id: "e2-4",
        nom: "finitions",
        datePrevue: "2025-04-30",
        dateReelle: undefined,
        statut: "planifiée",
        pourcentage: 0,
      },
      {
        id: "e2-5",
        nom: "livraison",
        datePrevue: "2025-02-28",
        dateReelle: undefined,
        statut: "planifiée",
        pourcentage: 0,
      },
    ],
  },
  {
    projetId: "3",
    etapes: [
      {
        id: "e3-1",
        nom: "démarrage",
        datePrevue: "2023-03-01",
        dateReelle: "2023-03-01",
        statut: "terminée",
        pourcentage: 100,
      },
      {
        id: "e3-2",
        nom: "gros_œuvre",
        datePrevue: "2023-12-31",
        dateReelle: "2024-01-15",
        statut: "terminée",
        pourcentage: 100,
      },
      {
        id: "e3-3",
        nom: "second_œuvre",
        datePrevue: "2024-06-30",
        dateReelle: undefined,
        statut: "en_cours",
        pourcentage: 50,
      },
      {
        id: "e3-4",
        nom: "finitions",
        datePrevue: "2024-10-31",
        dateReelle: undefined,
        statut: "planifiée",
        pourcentage: 0,
      },
      {
        id: "e3-5",
        nom: "livraison",
        datePrevue: "2024-12-31",
        dateReelle: undefined,
        statut: "planifiée",
        pourcentage: 0,
      },
    ],
  },
  {
    projetId: "4",
    etapes: [
      {
        id: "e4-1",
        nom: "démarrage",
        datePrevue: "2023-09-01",
        dateReelle: "2023-09-01",
        statut: "terminée",
        pourcentage: 100,
      },
      {
        id: "e4-2",
        nom: "gros_œuvre",
        datePrevue: "2024-01-31",
        dateReelle: "2024-02-15",
        statut: "terminée",
        pourcentage: 100,
      },
      {
        id: "e4-3",
        nom: "second_œuvre",
        datePrevue: "2024-03-31",
        dateReelle: undefined,
        statut: "en_pause",
        pourcentage: 40,
      },
      {
        id: "e4-4",
        nom: "finitions",
        datePrevue: "2024-04-30",
        dateReelle: undefined,
        statut: "en_retard",
        pourcentage: 0,
      },
      {
        id: "e4-5",
        nom: "livraison",
        datePrevue: "2024-05-31",
        dateReelle: undefined,
        statut: "planifiée",
        pourcentage: 0,
      },
    ],
  },
];

// Fonction utilitaire pour obtenir la timeline d'un projet
export const getTimelineByProjet = (projetId: string): EtapeTimeline[] => {
  const timeline = timelinesData.find((t) => t.projetId === projetId);
  return timeline?.etapes || [];
};

// Fonction pour calculer si une étape est en retard
export const isEtapeEnRetard = (etape: EtapeTimeline): boolean => {
  if (etape.statut === "terminée") return false;
  const aujourdhui = new Date();
  const datePrevue = new Date(etape.datePrevue);
  return datePrevue < aujourdhui && etape.statut !== "terminée";
};

// Fonction pour obtenir l'étape actuelle d'un projet
export const getEtapeActuelle = (projetId: string): EtapeTimeline | null => {
  const etapes = getTimelineByProjet(projetId);
  return etapes.find((e) => e.statut === "en_cours" || e.statut === "en_retard") || null;
};

