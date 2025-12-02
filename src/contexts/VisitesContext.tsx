import React, { createContext, useState, useContext, ReactNode, useMemo } from "react";
import { visitesData as initialVisitesData, type VisiteChantier } from "@/data/visites";
import { toast } from "sonner";

interface VisitesContextType {
  visites: VisiteChantier[];
  addVisite: (visite: VisiteChantier) => void;
  updateVisite: (id: string, updatedFields: Partial<VisiteChantier>) => void;
  deleteVisite: (id: string) => void;
  getVisiteById: (id: string) => VisiteChantier | undefined;
}

const VisitesContext = createContext<VisitesContextType | undefined>(undefined);

export function VisitesProvider({ children }: { children: ReactNode }) {
  const [visites, setVisites] = useState<VisiteChantier[]>(initialVisitesData);

  const addVisite = (visite: VisiteChantier) => {
    setVisites((prev) => [...prev, visite]);
    toast.success("Visite ajoutée !");
  };

  const updateVisite = (id: string, updatedFields: Partial<VisiteChantier>) => {
    setVisites((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ...updatedFields } : v))
    );
    toast.success("Visite mise à jour !");
  };

  const deleteVisite = (id: string) => {
    setVisites((prev) => prev.filter((v) => v.id !== id));
    toast.success("Visite supprimée !");
  };

  const getVisiteById = (id: string) => {
    return visites.find((v) => v.id === id);
  };

  const contextValue = useMemo(() => {
    return { visites, addVisite, updateVisite, deleteVisite, getVisiteById };
  }, [visites]);

  return <VisitesContext.Provider value={contextValue}>{children}</VisitesContext.Provider>;
}

export function useVisites() {
  const context = useContext(VisitesContext);
  if (context === undefined) {
    console.error("useVisites must be used within a VisitesProvider");
    return {
      visites: [],
      addVisite: () => {},
      updateVisite: () => {},
      deleteVisite: () => {},
      getVisiteById: () => undefined,
    };
  }
  return context;
}

