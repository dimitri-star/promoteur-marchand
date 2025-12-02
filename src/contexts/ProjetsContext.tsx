import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { projetsData as initialProjetsData, type Projet } from "@/data/projets";
import { facturesData } from "@/data/factures";

interface ProjetsContextType {
  projets: Projet[];
  updateProjet: (projetId: string, updates: Partial<Projet>) => void;
  addProjet: (projet: Projet) => void;
  deleteProjet: (projetId: string) => void;
  getProjetById: (projetId: string) => Projet | undefined;
  recalculerDepenses: (factures: any[]) => void;
}

const ProjetsContext = createContext<ProjetsContextType | undefined>(undefined);

export function ProjetsProvider({ children }: { children: ReactNode }) {
  const [projets, setProjets] = useState<Projet[]>(initialProjetsData);

  // Fonction pour recalculer les dépenses à partir des factures
  const recalculerDepenses = useCallback((factures: any[]) => {
    setProjets((prevProjets) => {
      return prevProjets.map((projet) => {
        // Calculer la dépense réelle à partir des factures payées uniquement
        const facturesPayees = factures.filter(
          (f) => f.projetId === projet.id && f.statut === "payée"
        );
        const depenseReelle = facturesPayees.reduce((sum, f) => sum + f.montant, 0);
        
        // Si aucune facture payée, garder la dépense initiale (pour les projets sans factures)
        const nouvelleDepense = depenseReelle > 0 ? depenseReelle : projet.depense;
        
        // Recalculer le pourcentage
        const nouveauPourcentage =
          projet.budget > 0 ? Math.round((nouvelleDepense / projet.budget) * 100) : 0;

        return {
          ...projet,
          depense: nouvelleDepense,
          pourcentageRealise: nouveauPourcentage,
        };
      });
    });
  }, []);

  // Initialiser avec les factures existantes
  useEffect(() => {
    recalculerDepenses(facturesData);
    
    // Écouter les mises à jour des factures
    const handleFacturesUpdate = (event: CustomEvent) => {
      recalculerDepenses(event.detail);
    };
    
    window.addEventListener("facturesUpdated" as any, handleFacturesUpdate as EventListener);
    
    return () => {
      window.removeEventListener("facturesUpdated" as any, handleFacturesUpdate as EventListener);
    };
  }, [recalculerDepenses]);

  const updateProjet = (projetId: string, updates: Partial<Projet>) => {
    setProjets((prev) =>
      prev.map((p) => {
        if (p.id === projetId) {
          const updated = { ...p, ...updates };
          // Recalculer le pourcentage réalisé si budget ou dépense change
          if (updates.budget !== undefined || updates.depense !== undefined) {
            updated.pourcentageRealise =
              updated.budget > 0
                ? Math.round((updated.depense / updated.budget) * 100)
                : 0;
          }
          return updated;
        }
        return p;
      })
    );
  };

  const addProjet = (projet: Projet) => {
    setProjets((prev) => [...prev, projet]);
  };

  const deleteProjet = (projetId: string) => {
    setProjets((prev) => prev.filter((p) => p.id !== projetId));
  };

  const getProjetById = (projetId: string) => {
    return projets.find((p) => p.id === projetId);
  };

  return (
    <ProjetsContext.Provider
      value={{
        projets,
        updateProjet,
        addProjet,
        deleteProjet,
        getProjetById,
        recalculerDepenses,
      }}
    >
      {children}
    </ProjetsContext.Provider>
  );
}

export function useProjets() {
  const context = useContext(ProjetsContext);
  if (context === undefined) {
    // Retourner une valeur par défaut au lieu de throw pour éviter l'écran blanc
    console.error("useProjets must be used within a ProjetsProvider");
    return {
      projets: [],
      updateProjet: () => {},
      addProjet: () => {},
      deleteProjet: () => {},
      getProjetById: () => undefined,
      recalculerDepenses: () => {},
    };
  }
  return context;
}
