import React, { createContext, useState, useContext, ReactNode, useMemo } from "react";
import { timelinesData as initialTimelinesData, type TimelineProjet, type EtapeTimeline } from "@/data/timeline";
import { toast } from "sonner";

interface TimelineContextType {
  timelines: TimelineProjet[];
  getTimelineByProjet: (projetId: string) => EtapeTimeline[];
  updateEtape: (projetId: string, etapeId: string, updatedFields: Partial<EtapeTimeline>) => void;
  addEtape: (projetId: string, nouvelleEtape: EtapeTimeline) => void;
  deleteEtape: (projetId: string, etapeId: string) => void;
}

const TimelineContext = createContext<TimelineContextType | undefined>(undefined);

export function TimelineProvider({ children }: { children: ReactNode }) {
  const [timelines, setTimelines] = useState<TimelineProjet[]>(initialTimelinesData);

  const getTimelineByProjet = (projetId: string): EtapeTimeline[] => {
    const timeline = timelines.find((t) => t.projetId === projetId);
    return timeline?.etapes || [];
  };

  const updateEtape = (projetId: string, etapeId: string, updatedFields: Partial<EtapeTimeline>) => {
    setTimelines((prevTimelines) =>
      prevTimelines.map((timeline) =>
        timeline.projetId === projetId
          ? {
              ...timeline,
              etapes: timeline.etapes.map((etape) =>
                etape.id === etapeId ? { ...etape, ...updatedFields } : etape
              ),
            }
          : timeline
      )
    );
    toast.success("Étape mise à jour !");
  };

  const addEtape = (projetId: string, nouvelleEtape: EtapeTimeline) => {
    setTimelines((prevTimelines) => {
      const existingTimeline = prevTimelines.find((t) => t.projetId === projetId);
      if (existingTimeline) {
        return prevTimelines.map((timeline) =>
          timeline.projetId === projetId
            ? { ...timeline, etapes: [...timeline.etapes, nouvelleEtape] }
            : timeline
        );
      } else {
        return [...prevTimelines, { projetId, etapes: [nouvelleEtape] }];
      }
    });
    toast.success("Étape ajoutée !");
  };

  const deleteEtape = (projetId: string, etapeId: string) => {
    setTimelines((prevTimelines) =>
      prevTimelines.map((timeline) =>
        timeline.projetId === projetId
          ? {
              ...timeline,
              etapes: timeline.etapes.filter((etape) => etape.id !== etapeId),
            }
          : timeline
      )
    );
    toast.success("Étape supprimée !");
  };

  const contextValue = useMemo(() => {
    return { timelines, getTimelineByProjet, updateEtape, addEtape, deleteEtape };
  }, [timelines]);

  return <TimelineContext.Provider value={contextValue}>{children}</TimelineContext.Provider>;
}

export function useTimeline() {
  const context = useContext(TimelineContext);
  if (context === undefined) {
    console.error("useTimeline must be used within a TimelineProvider");
    return {
      timelines: [],
      getTimelineByProjet: () => [],
      updateEtape: () => {},
      addEtape: () => {},
      deleteEtape: () => {},
    };
  }
  return context;
}

