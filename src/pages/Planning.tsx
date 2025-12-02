import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DashboardLayout } from "@/components/DashboardLayout";
import { BlurFade } from "@/components/ui/blur-fade";
import {
  Calendar,
  MapPin,
  Clock,
  Plus,
  Building2,
  Navigation,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addDays, addWeeks, addMonths, subWeeks, subMonths, isSameDay, isSameMonth, parseISO } from "date-fns";
import { fr } from "date-fns/locale/fr";
import { toast } from "sonner";

interface VisiteChantier {
  id: string;
  titre: string;
  projet: string;
  chantier: string;
  date: string;
  heure: string;
  duree?: number; // en minutes
  type: "inspection" | "suivi" | "réception";
  adresse: string;
  latitude?: number;
  longitude?: number;
  commentaire?: string;
}

interface Chantier {
  id: string;
  nom: string;
  projet: string;
  adresse: string;
  latitude: number;
  longitude: number;
  ville: string;
}

// Données de démonstration
const visitesInitiales: VisiteChantier[] = [
  {
    id: "v1",
    titre: "Visite gros œuvre",
    projet: "Résidence Les Jardins",
    chantier: "Chantier A - Appartements",
    date: "2024-01-19",
    heure: "09:00",
    duree: 60,
    type: "inspection",
    adresse: "15 Rue de la Paix, 75001 Paris",
    latitude: 48.8566,
    longitude: 2.3522,
  },
  {
    id: "v2",
    titre: "Réception finitions",
    projet: "Immeuble Le Panorama",
    chantier: "Chantier C - Façades",
    date: "2024-01-19",
    heure: "14:00",
    duree: 90,
    type: "réception",
    adresse: "42 Avenue des Champs, 75008 Paris",
    latitude: 48.8705,
    longitude: 2.3074,
  },
  {
    id: "v3",
    titre: "Suivi avancement",
    projet: "Résidence Les Jardins",
    chantier: "Chantier B - Parking",
    date: "2024-01-20",
    heure: "10:30",
    duree: 45,
    type: "suivi",
    adresse: "15 Rue de la Paix, 75001 Paris",
    latitude: 48.8566,
    longitude: 2.3522,
  },
  {
    id: "v4",
    titre: "Inspection électricité",
    projet: "Résidence Le Parc",
    chantier: "Chantier D - Espaces verts",
    date: "2024-01-21",
    heure: "11:00",
    duree: 60,
    type: "inspection",
    adresse: "8 Boulevard du Parc, 75016 Paris",
    latitude: 48.8569,
    longitude: 2.2776,
  },
  {
    id: "v5",
    titre: "Réception finale",
    projet: "Résidence Les Jardins",
    chantier: "Chantier A - Appartements",
    date: "2024-01-22",
    heure: "15:00",
    duree: 120,
    type: "réception",
    adresse: "15 Rue de la Paix, 75001 Paris",
    latitude: 48.8566,
    longitude: 2.3522,
  },
];

const chantiers: Chantier[] = [
  {
    id: "c1",
    nom: "Chantier A - Appartements",
    projet: "Résidence Les Jardins",
    adresse: "15 Rue de la Paix, 75001 Paris",
    latitude: 48.8566,
    longitude: 2.3522,
    ville: "Paris",
  },
  {
    id: "c2",
    nom: "Chantier B - Parking",
    projet: "Résidence Les Jardins",
    adresse: "15 Rue de la Paix, 75001 Paris",
    latitude: 48.8566,
    longitude: 2.3522,
    ville: "Paris",
  },
  {
    id: "c3",
    nom: "Chantier C - Façades",
    projet: "Immeuble Le Panorama",
    adresse: "42 Avenue des Champs, 75008 Paris",
    latitude: 48.8705,
    longitude: 2.3074,
    ville: "Paris",
  },
  {
    id: "c4",
    nom: "Chantier D - Espaces verts",
    projet: "Résidence Le Parc",
    adresse: "8 Boulevard du Parc, 75016 Paris",
    latitude: 48.8569,
    longitude: 2.2776,
    ville: "Paris",
  },
];

const Planning = () => {
  const [viewMode, setViewMode] = useState<"agenda" | "carte">("agenda");
  const [agendaView, setAgendaView] = useState<"jour" | "semaine" | "mois">("semaine");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [visites, setVisites] = useState<VisiteChantier[]>(visitesInitiales);
  const [isTourneeDialogOpen, setIsTourneeDialogOpen] = useState(false);
  const [selectedChantiers, setSelectedChantiers] = useState<string[]>([]);
  const [tourneeDate, setTourneeDate] = useState("");
  const [tourneeHeure, setTourneeHeure] = useState("");
  const [ordreVisite, setOrdreVisite] = useState<string[]>([]);

  // Calculer les dates pour la vue semaine
  const semaineDates = useMemo(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [currentDate]);

  // Calculer les dates pour la vue mois
  const moisDates = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    const startWeek = startOfWeek(start, { weekStartsOn: 1 });
    const endWeek = endOfWeek(end, { weekStartsOn: 1 });
    const dates = [];
    let current = startWeek;
    while (current <= endWeek) {
      dates.push(current);
      current = addDays(current, 1);
    }
    return dates;
  }, [currentDate]);

  // Filtrer les visites selon la vue
  const filteredVisites = useMemo(() => {
    if (agendaView === "jour") {
      return visites.filter((v) => isSameDay(parseISO(v.date), currentDate));
    } else if (agendaView === "semaine") {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 });
      const end = endOfWeek(currentDate, { weekStartsOn: 1 });
      return visites.filter((v) => {
        const visitDate = parseISO(v.date);
        return visitDate >= start && visitDate <= end;
      });
    } else {
      const start = startOfMonth(currentDate);
      const end = endOfMonth(currentDate);
      return visites.filter((v) => {
        const visitDate = parseISO(v.date);
        return visitDate >= start && visitDate <= end;
      });
    }
  }, [visites, currentDate, agendaView]);

  // Visites aujourd'hui pour la carte
  const visitesAujourdhui = useMemo(() => {
    const aujourdhui = new Date();
    return visites.filter((v) => isSameDay(parseISO(v.date), aujourdhui));
  }, [visites]);

  // Visites cette semaine pour la carte
  const visitesCetteSemaine = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    const end = endOfWeek(new Date(), { weekStartsOn: 1 });
    return visites.filter((v) => {
      const visitDate = parseISO(v.date);
      return visitDate >= start && visitDate <= end;
    });
  }, [visites]);

  const handlePrevious = () => {
    if (agendaView === "jour") {
      setCurrentDate(addDays(currentDate, -1));
    } else if (agendaView === "semaine") {
      setCurrentDate(subWeeks(currentDate, 1));
    } else {
      setCurrentDate(subMonths(currentDate, 1));
    }
  };

  const handleNext = () => {
    if (agendaView === "jour") {
      setCurrentDate(addDays(currentDate, 1));
    } else if (agendaView === "semaine") {
      setCurrentDate(addWeeks(currentDate, 1));
    } else {
      setCurrentDate(addMonths(currentDate, 1));
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handlePlanifierTournee = () => {
    setSelectedChantiers([]);
    setOrdreVisite([]);
    setTourneeDate("");
    setTourneeHeure("");
    setIsTourneeDialogOpen(true);
  };

  const handleToggleChantier = (chantierId: string) => {
    setSelectedChantiers((prev) => {
      if (prev.includes(chantierId)) {
        return prev.filter((id) => id !== chantierId);
      } else {
        return [...prev, chantierId];
      }
    });
  };

  const handleValiderTournee = () => {
    if (selectedChantiers.length === 0) {
      toast.error("Sélectionnez au moins un chantier");
      return;
    }
    if (!tourneeDate || !tourneeHeure) {
      toast.error("Remplissez la date et l'heure");
      return;
    }

    // Créer les visites pour la tournée
    const ordre = ordreVisite.length > 0 ? ordreVisite : selectedChantiers;
    const nouvellesVisites: VisiteChantier[] = ordre.map((chantierId, index) => {
      const chantier = chantiers.find((c) => c.id === chantierId);
      if (!chantier) return null;
      
      const heureVisite = new Date(`${tourneeDate}T${tourneeHeure}`);
      heureVisite.setMinutes(heureVisite.getMinutes() + index * 60); // 1h entre chaque visite

      return {
        id: crypto.randomUUID(),
        titre: `Visite tournée - ${chantier.nom}`,
        projet: chantier.projet,
        chantier: chantier.nom,
        date: tourneeDate,
        heure: format(heureVisite, "HH:mm"),
        duree: 60,
        type: "suivi" as const,
        adresse: chantier.adresse,
        latitude: chantier.latitude,
        longitude: chantier.longitude,
      };
    }).filter(Boolean) as VisiteChantier[];

    setVisites((prev) => [...prev, ...nouvellesVisites]);
    toast.success(`Tournée planifiée avec ${nouvellesVisites.length} visites`);
    setIsTourneeDialogOpen(false);
  };

  const handleMoveChantier = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index > 0) {
      const newOrdre = [...ordreVisite];
      [newOrdre[index], newOrdre[index - 1]] = [newOrdre[index - 1], newOrdre[index]];
      setOrdreVisite(newOrdre);
    } else if (direction === "down" && index < ordreVisite.length - 1) {
      const newOrdre = [...ordreVisite];
      [newOrdre[index], newOrdre[index + 1]] = [newOrdre[index + 1], newOrdre[index]];
      setOrdreVisite(newOrdre);
    }
  };

  const getTypeBadge = (type: VisiteChantier["type"]) => {
    const configs = {
      inspection: { label: "Inspection", className: "bg-blue-100 text-blue-700 border-blue-300" },
      suivi: { label: "Suivi", className: "bg-[#bca627]/10 text-[#bca627] border-[#bca627]/30" },
      réception: { label: "Réception", className: "bg-green-100 text-green-700 border-green-300" },
    };
    const config = configs[type];
    return <Badge className={`${config.className} text-xs`}>{config.label}</Badge>;
  };

  const getVisitesForDate = (date: Date) => {
    return filteredVisites.filter((v) => isSameDay(parseISO(v.date), date));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-gray-900">
        {/* Header */}
        <BlurFade inView>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
                Planning & Déplacements
              </h1>
              <p className="text-sm text-gray-600">
                Gérez vos visites chantier et planifiez vos déplacements
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant={viewMode === "agenda" ? "default" : "outline"}
                onClick={() => setViewMode("agenda")}
                className={viewMode === "agenda" ? "bg-gradient-to-r from-[#242f3a] to-[#bca627] text-white" : "border-[#242f3a]/30"}
              >
                <Calendar className="mr-2 h-4 w-4" />
                Agenda
              </Button>
              <Button
                variant={viewMode === "carte" ? "default" : "outline"}
                onClick={() => setViewMode("carte")}
                className={viewMode === "carte" ? "bg-gradient-to-r from-[#242f3a] to-[#bca627] text-white" : "border-[#242f3a]/30"}
              >
                <MapPin className="mr-2 h-4 w-4" />
                Carte
              </Button>
              <Button
                onClick={handlePlanifierTournee}
                className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
              >
                <Navigation className="mr-2 h-4 w-4" />
                Planifier une tournée
              </Button>
            </div>
          </div>
        </BlurFade>

        {viewMode === "agenda" ? (
          /* Vue Agenda */
          <BlurFade inView delay={0.1}>
            <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-gray-900">Agenda</CardTitle>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1 border border-[#242f3a]/30 rounded">
                      <Button
                        variant={agendaView === "jour" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setAgendaView("jour")}
                        className={agendaView === "jour" ? "bg-[#242f3a] text-white" : ""}
                      >
                        Jour
                      </Button>
                      <Button
                        variant={agendaView === "semaine" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setAgendaView("semaine")}
                        className={agendaView === "semaine" ? "bg-[#242f3a] text-white" : ""}
                      >
                        Semaine
                      </Button>
                      <Button
                        variant={agendaView === "mois" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setAgendaView("mois")}
                        className={agendaView === "mois" ? "bg-[#242f3a] text-white" : ""}
                      >
                        Mois
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handlePrevious}
                        className="border-[#242f3a]/30"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleToday}
                        className="border-[#242f3a]/30"
                      >
                        Aujourd'hui
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleNext}
                        className="border-[#242f3a]/30"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-700 mt-2">
                  {agendaView === "jour" && format(currentDate, "EEEE d MMMM yyyy", { locale: fr })}
                  {agendaView === "semaine" &&
                    `${format(semaineDates[0], "d MMM", { locale: fr })} - ${format(semaineDates[6], "d MMM yyyy", { locale: fr })}`}
                  {agendaView === "mois" && format(currentDate, "MMMM yyyy", { locale: fr })}
                </div>
              </CardHeader>
              <CardContent>
                {agendaView === "jour" ? (
                  <div className="space-y-3">
                    {getVisitesForDate(currentDate).map((visite) => (
                      <div
                        key={visite.id}
                        className="border border-[#242f3a]/20 rounded-lg p-4 hover:bg-[#242f3a]/5"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Clock className="h-4 w-4 text-[#bca627]" />
                              <span className="font-semibold text-gray-900">{visite.heure}</span>
                              {getTypeBadge(visite.type)}
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-1">{visite.titre}</h3>
                            <p className="text-sm text-gray-600 mb-1">
                              {visite.projet} • {visite.chantier}
                            </p>
                            <p className="text-sm text-gray-500">{visite.adresse}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                    {getVisitesForDate(currentDate).length === 0 && (
                      <div className="text-center py-12 text-gray-500">
                        <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                        <p>Aucune visite planifiée ce jour</p>
                      </div>
                    )}
                  </div>
                ) : agendaView === "semaine" ? (
                  <div className="grid grid-cols-7 gap-2">
                    {semaineDates.map((date, index) => {
                      const visitesDuJour = getVisitesForDate(date);
                      const isToday = isSameDay(date, new Date());
                      return (
                        <div
                          key={index}
                          className={`border border-[#242f3a]/20 rounded-lg p-2 min-h-[120px] ${
                            isToday ? "bg-[#bca627]/10" : "bg-white"
                          }`}
                        >
                          <div className={`text-sm font-medium mb-2 ${isToday ? "text-[#bca627]" : "text-gray-700"}`}>
                            {format(date, "EEE d", { locale: fr })}
                          </div>
                          <div className="space-y-1">
                            {visitesDuJour.map((visite) => (
                              <div
                                key={visite.id}
                                className="text-xs p-1 bg-[#242f3a]/10 rounded cursor-pointer hover:bg-[#242f3a]/20"
                                title={`${visite.heure} - ${visite.titre}`}
                              >
                                <div className="font-medium text-gray-900">{visite.heure}</div>
                                <div className="text-gray-600 truncate">{visite.titre}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-7 gap-1">
                    {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((jour) => (
                      <div key={jour} className="text-sm font-medium text-gray-700 p-2 text-center">
                        {jour}
                      </div>
                    ))}
                    {moisDates.map((date, index) => {
                      const visitesDuJour = getVisitesForDate(date);
                      const isToday = isSameDay(date, new Date());
                      const isCurrentMonth = isSameMonth(date, currentDate);
                      return (
                        <div
                          key={index}
                          className={`border border-[#242f3a]/20 rounded p-1 min-h-[80px] ${
                            isToday ? "bg-[#bca627]/10" : isCurrentMonth ? "bg-white" : "bg-gray-50"
                          } ${!isCurrentMonth ? "opacity-50" : ""}`}
                        >
                          <div className={`text-xs font-medium mb-1 ${isToday ? "text-[#bca627]" : "text-gray-700"}`}>
                            {format(date, "d")}
                          </div>
                          <div className="space-y-0.5">
                            {visitesDuJour.slice(0, 2).map((visite) => (
                              <div
                                key={visite.id}
                                className="text-xs p-0.5 bg-[#242f3a]/10 rounded truncate"
                                title={`${visite.heure} - ${visite.titre}`}
                              >
                                {visite.heure}
                              </div>
                            ))}
                            {visitesDuJour.length > 2 && (
                              <div className="text-xs text-gray-500">+{visitesDuJour.length - 2}</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </BlurFade>
        ) : (
          /* Vue Carte */
          <BlurFade inView delay={0.1}>
            <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-gray-900">Carte des chantiers</CardTitle>
                  <Select defaultValue="aujourdhui">
                    <SelectTrigger className="w-[180px] border-[#242f3a]/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="aujourdhui">Aujourd'hui</SelectItem>
                      <SelectItem value="semaine">Cette semaine</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[600px] bg-gray-100 rounded-lg border border-[#242f3a]/20 relative overflow-hidden">
                  {/* Carte simplifiée - placeholder pour intégration Google Maps/Leaflet */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <MapPin className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                      <p className="text-lg font-medium mb-2">Carte des chantiers</p>
                      <p className="text-sm">
                        {visitesAujourdhui.length} visite(s) aujourd'hui
                      </p>
                      <p className="text-sm">
                        {visitesCetteSemaine.length} visite(s) cette semaine
                      </p>
                    </div>
                  </div>
                  
                  {/* Points de chantiers (simulés) */}
                  {chantiers.map((chantier, index) => {
                    const hasVisite = visitesAujourdhui.some((v) => v.chantier === chantier.nom);
                    if (!hasVisite) return null;
                    
                    // Position simulée sur la carte (pourrait être calculée avec les coordonnées réelles)
                    const left = 20 + (index % 3) * 30;
                    const top = 20 + Math.floor(index / 3) * 30;
                    
                    return (
                      <div
                        key={chantier.id}
                        className="absolute cursor-pointer group"
                        style={{ left: `${left}%`, top: `${top}%` }}
                        onClick={() => toast.info(`Chantier: ${chantier.nom}`)}
                      >
                        <div className="relative">
                          <div className="h-4 w-4 bg-[#bca627] rounded-full border-2 border-white shadow-lg group-hover:scale-150 transition-transform" />
                          <div className="absolute left-1/2 -translate-x-1/2 top-6 whitespace-nowrap bg-[#242f3a] text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                            {chantier.nom}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* Liste des visites */}
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-medium text-gray-700">Visites planifiées aujourd'hui</p>
                  {visitesAujourdhui.length > 0 ? (
                    <div className="space-y-2">
                      {visitesAujourdhui.map((visite) => (
                        <div
                          key={visite.id}
                          className="border border-[#242f3a]/20 rounded-lg p-3 hover:bg-[#242f3a]/5"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-gray-900">{visite.titre}</p>
                              <p className="text-sm text-gray-600">
                                {visite.chantier} • {visite.heure}
                              </p>
                            </div>
                            {getTypeBadge(visite.type)}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Aucune visite aujourd'hui</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </BlurFade>
        )}

        {/* Dialog Planifier une tournée */}
        <Dialog open={isTourneeDialogOpen} onOpenChange={setIsTourneeDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Planifier une tournée</DialogTitle>
              <DialogDescription>
                Sélectionnez plusieurs chantiers dans une même zone et planifiez une tournée
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 mt-4">
              {/* Sélection des chantiers */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-3">Sélectionner les chantiers</p>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {chantiers.map((chantier) => (
                    <div
                      key={chantier.id}
                      className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedChantiers.includes(chantier.id)
                          ? "border-[#242f3a] bg-[#242f3a]/10"
                          : "border-[#242f3a]/20 hover:bg-[#242f3a]/5"
                      }`}
                      onClick={() => {
                        handleToggleChantier(chantier.id);
                        if (!ordreVisite.includes(chantier.id) && selectedChantiers.includes(chantier.id)) {
                          setOrdreVisite([...ordreVisite, chantier.id]);
                        } else if (!selectedChantiers.includes(chantier.id)) {
                          setOrdreVisite(ordreVisite.filter((id) => id !== chantier.id));
                        }
                      }}
                    >
                      <div>
                        <p className="font-medium text-gray-900">{chantier.nom}</p>
                        <p className="text-sm text-gray-600">{chantier.projet}</p>
                        <p className="text-xs text-gray-500">{chantier.adresse}</p>
                      </div>
                      {selectedChantiers.includes(chantier.id) && (
                        <CheckCircle2 className="h-5 w-5 text-[#bca627]" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Ordre de visite */}
              {selectedChantiers.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-3">Ordre de visite</p>
                  <div className="space-y-2">
                    {(ordreVisite.length > 0 ? ordreVisite : selectedChantiers).map((chantierId, index) => {
                      const chantier = chantiers.find((c) => c.id === chantierId);
                      if (!chantier) return null;
                      return (
                        <div
                          key={chantierId}
                          className="flex items-center gap-2 p-2 border border-[#242f3a]/20 rounded"
                        >
                          <span className="text-sm font-medium text-[#bca627] w-6">{index + 1}.</span>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{chantier.nom}</p>
                            <p className="text-xs text-gray-500">{chantier.adresse}</p>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMoveChantier(index, "up")}
                              disabled={index === 0}
                              className="h-6 w-6 p-0"
                            >
                              ↑
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMoveChantier(index, "down")}
                              disabled={index === (ordreVisite.length > 0 ? ordreVisite : selectedChantiers).length - 1}
                              className="h-6 w-6 p-0"
                            >
                              ↓
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Date et heure */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Date</label>
                  <Input
                    type="date"
                    value={tourneeDate}
                    onChange={(e) => setTourneeDate(e.target.value)}
                    className="border-[#242f3a]/30"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Heure de départ</label>
                  <Input
                    type="time"
                    value={tourneeHeure}
                    onChange={(e) => setTourneeHeure(e.target.value)}
                    className="border-[#242f3a]/30"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsTourneeDialogOpen(false)}
                  className="border-[#242f3a]/30"
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleValiderTournee}
                  className="bg-gradient-to-r from-[#242f3a] to-[#bca627] text-white"
                >
                  Planifier la tournée
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Planning;

