import React, { createContext, useState, useContext, ReactNode, useMemo, useEffect } from "react";
import { facturesData as initialFacturesData, type Facture } from "@/data/factures";
import { toast } from "sonner";

interface FacturesContextType {
  factures: Facture[];
  addFacture: (facture: Facture) => void;
  updateFacture: (id: string, updatedFields: Partial<Facture>) => void;
  deleteFacture: (id: string) => void;
  getFactureById: (id: string) => Facture | undefined;
}

const FacturesContext = createContext<FacturesContextType | undefined>(undefined);

export function FacturesProvider({ children }: { children: ReactNode }) {
  const [factures, setFactures] = useState<Facture[]>(initialFacturesData);
  
  // Notifier les autres contextes lors du changement initial
  useEffect(() => {
    const event = new CustomEvent("facturesUpdated", { detail: factures });
    window.dispatchEvent(event);
  }, []);

  const addFacture = (facture: Facture) => {
    setFactures((prev) => {
      const updated = [...prev, facture];
      // Notifier les autres contextes du changement
      const event = new CustomEvent("facturesUpdated", { detail: updated });
      window.dispatchEvent(event);
      return updated;
    });
    toast.success("Facture ajoutée !");
  };

  const updateFacture = (id: string, updatedFields: Partial<Facture>) => {
    setFactures((prev) => {
      const updated = prev.map((f) => (f.id === id ? { ...f, ...updatedFields } : f));
      // Notifier les autres contextes du changement
      const event = new CustomEvent("facturesUpdated", { detail: updated });
      window.dispatchEvent(event);
      return updated;
    });
    toast.success("Facture mise à jour !");
  };

  const deleteFacture = (id: string) => {
    setFactures((prev) => {
      const updated = prev.filter((f) => f.id !== id);
      // Notifier les autres contextes du changement
      const event = new CustomEvent("facturesUpdated", { detail: updated });
      window.dispatchEvent(event);
      return updated;
    });
    toast.success("Facture supprimée !");
  };

  const getFactureById = (id: string) => {
    return factures.find((f) => f.id === id);
  };

  const contextValue = useMemo(() => {
    return { factures, addFacture, updateFacture, deleteFacture, getFactureById };
  }, [factures]);

  return <FacturesContext.Provider value={contextValue}>{children}</FacturesContext.Provider>;
}

export function useFactures() {
  const context = useContext(FacturesContext);
  if (context === undefined) {
    // Retourner une valeur par défaut au lieu de throw pour éviter l'écran blanc
    console.error("useFactures must be used within a FacturesProvider");
    return {
      factures: [],
      addFacture: () => {},
      updateFacture: () => {},
      deleteFacture: () => {},
      getFactureById: () => undefined,
    };
  }
  return context;
}

