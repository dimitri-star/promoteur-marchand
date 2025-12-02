// Données partagées pour les factures

export interface Facture {
  id: string;
  numero: string;
  projet: string;
  projetId: string;
  chantier?: string;
  fournisseur: string;
  date: string;
  montant: number;
  statut: "à_valider" | "à_payer" | "payée" | "en_retard";
  echeance?: string;
  categorie?: "gros_œuvre" | "second_œuvre" | "honoraires" | "équipements" | "autres";
  pdfUrl?: string;
}

// Données initiales des factures - harmonisées avec les projets
// Les montants des factures payées doivent correspondre aux dépenses des projets
export const facturesData: Facture[] = [
  // Projet 1 : Résidence Les Jardins - Budget: 2,500,000 € - Dépense: 1,875,000 €
  {
    id: "1",
    numero: "FAC-2024-001",
    projet: "Résidence Les Jardins",
    projetId: "1",
    chantier: "Chantier A - Appartements",
    fournisseur: "BTP Construction",
    date: "2024-11-15",
    montant: 800000,
    statut: "payée",
    echeance: "2024-12-15",
    categorie: "gros_œuvre",
  },
  {
    id: "2",
    numero: "FAC-2024-002",
    projet: "Résidence Les Jardins",
    projetId: "1",
    chantier: "Chantier A - Appartements",
    fournisseur: "BTP Construction",
    date: "2024-12-20",
    montant: 650000,
    statut: "payée",
    echeance: "2025-01-20",
    categorie: "gros_œuvre",
  },
  {
    id: "3",
    numero: "FAC-2024-003",
    projet: "Résidence Les Jardins",
    projetId: "1",
    chantier: "Chantier B - Parking",
    fournisseur: "Électricité Pro",
    date: "2025-01-18",
    montant: 85000,
    statut: "à_payer",
    echeance: "2025-01-22",
    categorie: "second_œuvre",
  },
  {
    id: "4",
    numero: "FAC-2024-004",
    projet: "Résidence Les Jardins",
    projetId: "1",
    chantier: "Chantier A - Appartements",
    fournisseur: "Plomberie Express",
    date: "2024-12-10",
    montant: 125000,
    statut: "payée",
    categorie: "second_œuvre",
  },
  {
    id: "5",
    numero: "FAC-2024-005",
    projet: "Résidence Les Jardins",
    projetId: "1",
    chantier: "Chantier A - Appartements",
    fournisseur: "Électricité Pro",
    date: "2025-01-15",
    montant: 250000,
    statut: "payée",
    categorie: "second_œuvre",
  },
  {
    id: "5b",
    numero: "FAC-2024-005b",
    projet: "Résidence Les Jardins",
    projetId: "1",
    chantier: "Chantier A - Appartements",
    fournisseur: "Plomberie Express",
    date: "2024-11-15",
    montant: 50000,
    statut: "payée",
    categorie: "second_œuvre",
  },
  // Projet 2 : Immeuble Le Panorama - Budget: 1,800,000 € - Dépense: 360,000 €
  {
    id: "6",
    numero: "FAC-2024-006",
    projet: "Immeuble Le Panorama",
    projetId: "2",
    chantier: "Chantier C - Façades",
    fournisseur: "Isolation Plus",
    date: "2025-01-20",
    montant: 189000,
    statut: "payée",
    echeance: "2025-01-25",
    categorie: "second_œuvre",
  },
  {
    id: "7",
    numero: "FAC-2024-007",
    projet: "Immeuble Le Panorama",
    projetId: "2",
    fournisseur: "BTP Construction",
    date: "2024-12-10",
    montant: 171000,
    statut: "payée",
    categorie: "gros_œuvre",
  },
  // Projet 3 : Centre Commercial Les Halles - Budget: 5,000,000 € - Dépense: 3,250,000 €
  {
    id: "8",
    numero: "FAC-2024-008",
    projet: "Centre Commercial Les Halles",
    projetId: "3",
    fournisseur: "BTP Construction",
    date: "2024-10-15",
    montant: 1200000,
    statut: "payée",
    categorie: "gros_œuvre",
  },
  {
    id: "9",
    numero: "FAC-2024-009",
    projet: "Centre Commercial Les Halles",
    projetId: "3",
    fournisseur: "BTP Construction",
    date: "2024-11-20",
    montant: 1500000,
    statut: "payée",
    categorie: "gros_œuvre",
  },
  {
    id: "10",
    numero: "FAC-2024-010",
    projet: "Centre Commercial Les Halles",
    projetId: "3",
    fournisseur: "Isolation Plus",
    date: "2024-12-25",
    montant: 320000,
    statut: "payée",
    categorie: "gros_œuvre",
  },
  {
    id: "11",
    numero: "FAC-2024-011",
    projet: "Centre Commercial Les Halles",
    projetId: "3",
    fournisseur: "Électricité Pro",
    date: "2025-01-10",
    montant: 230000,
    statut: "payée",
    categorie: "second_œuvre",
  },
  // Projet 4 : Résidence Le Parc - Budget: 1,200,000 € - Dépense: 480,000 €
  {
    id: "12",
    numero: "FAC-2024-012",
    projet: "Résidence Le Parc",
    projetId: "4",
    fournisseur: "Électricité Pro",
    date: "2024-11-15",
    montant: 120000,
    statut: "payée",
    categorie: "second_œuvre",
  },
  {
    id: "13",
    numero: "FAC-2024-013",
    projet: "Résidence Le Parc",
    projetId: "4",
    fournisseur: "BTP Construction",
    date: "2024-12-20",
    montant: 240000,
    statut: "payée",
    categorie: "gros_œuvre",
  },
  {
    id: "14",
    numero: "FAC-2024-014",
    projet: "Résidence Le Parc",
    projetId: "4",
    fournisseur: "Plomberie Express",
    date: "2024-12-15",
    montant: 120000,
    statut: "payée",
    categorie: "second_œuvre",
  },
];

// Fonctions utilitaires
export const getFacturesByProjet = (projetId: string, factures: Facture[]): Facture[] => {
  return factures.filter((f) => f.projetId === projetId);
};

export const getTotalFacturesByProjet = (projetId: string, factures: Facture[]): number => {
  return getFacturesByProjet(projetId, factures).reduce((sum, f) => sum + f.montant, 0);
};

export const getResteAPayerByProjet = (projetId: string, factures: Facture[]): number => {
  return getFacturesByProjet(projetId, factures)
    .filter((f) => f.statut === "à_payer" || f.statut === "en_retard")
    .reduce((sum, f) => sum + f.montant, 0);
};

export const getFournisseursByProjet = (projetId: string, factures: Facture[]): string[] => {
  const fournisseurs = getFacturesByProjet(projetId, factures).map((f) => f.fournisseur);
  return Array.from(new Set(fournisseurs));
};

