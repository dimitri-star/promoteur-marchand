import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DashboardLayout } from "@/components/DashboardLayout";
import { BlurFade } from "@/components/ui/blur-fade";
import {
  Calendar,
  Clock,
  Plus,
  Building2,
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addDays, addWeeks, addMonths, subWeeks, subMonths, isSameDay, isSameMonth, parseISO } from "date-fns";
import { fr } from "date-fns/locale/fr";
import { toast } from "sonner";
import { type VisiteChantier } from "@/data/visites";
import { useProjets } from "@/contexts/ProjetsContext";
import { useVisites } from "@/contexts/VisitesContext";
import { useTimeline } from "@/contexts/TimelineContext";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { isEtapeEnRetard, getEtapeActuelle } from "@/data/timeline";

const Planning = () => {
  const navigate = useNavigate();
  const { projets } = useProjets();
  const { visites, addVisite } = useVisites();
  const { getTimelineByProjet } = useTimeline();
  const [viewMode, setViewMode] = useState<"calendrier" | "liste">("calendrier");
  const [agendaView, setAgendaView] = useState<"jour" | "semaine" | "mois">("mois");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isVisiteDialogOpen, setIsVisiteDialogOpen] = useState(false);
  
  // Filtres
  const [projetFilter, setProjetFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Formulaire pour une visite
  const [visiteForm, setVisiteForm] = useState<{
    titre: string;
    projetId: string;
    chantier: string;
    date: string;
    heure: string;
    duree: number;
    type: "inspection" | "suivi" | "réception";
    adresse: string;
    objectif: string;
  }>({
    titre: "",
    projetId: "",
    chantier: "",
    date: "",
    heure: "",
    duree: 60,
    type: "suivi",
    adresse: "",
    objectif: "",
  });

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

  // Filtrer les visites
  const filteredVisites = useMemo(() => {
    let filtered = visites;
    
    // Filtre par projet
    if (projetFilter !== "all") {
      filtered = filtered.filter((v) => v.projetId === projetFilter);
    }
    
    // Filtre par date
    if (dateFilter !== "all") {
      const aujourdhui = new Date();
      const debutMois = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), 1);
      const finMois = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth() + 1, 0);
      
      switch (dateFilter) {
        case "aujourdhui":
          filtered = filtered.filter((v) => isSameDay(parseISO(v.date), aujourdhui));
          break;
        case "semaine":
          const start = startOfWeek(aujourdhui, { weekStartsOn: 1 });
          const end = endOfWeek(aujourdhui, { weekStartsOn: 1 });
          filtered = filtered.filter((v) => {
            const visitDate = parseISO(v.date);
            return visitDate >= start && visitDate <= end;
          });
          break;
        case "mois":
          filtered = filtered.filter((v) => {
            const visitDate = parseISO(v.date);
            return visitDate >= debutMois && visitDate <= finMois;
          });
          break;
      }
    }
    
    // Recherche
    if (searchQuery) {
      filtered = filtered.filter(
        (v) =>
          v.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
          v.projet.toLowerCase().includes(searchQuery.toLowerCase()) ||
          v.chantier.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Filtre selon la vue calendrier
    if (viewMode === "calendrier") {
      if (agendaView === "jour") {
        filtered = filtered.filter((v) => isSameDay(parseISO(v.date), currentDate));
      } else if (agendaView === "semaine") {
        const start = startOfWeek(currentDate, { weekStartsOn: 1 });
        const end = endOfWeek(currentDate, { weekStartsOn: 1 });
        filtered = filtered.filter((v) => {
          const visitDate = parseISO(v.date);
          return visitDate >= start && visitDate <= end;
        });
      } else {
        const start = startOfMonth(currentDate);
        const end = endOfMonth(currentDate);
        filtered = filtered.filter((v) => {
          const visitDate = parseISO(v.date);
          return visitDate >= start && visitDate <= end;
        });
      }
    }
    
    return filtered;
  }, [visites, currentDate, agendaView, projetFilter, dateFilter, searchQuery, viewMode]);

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

  const handlePlanifierVisite = () => {
    setVisiteForm({
      titre: "",
      projetId: "",
      chantier: "",
      date: "",
      heure: "",
      duree: 60,
      type: "suivi",
      adresse: "",
      objectif: "",
    });
    setIsVisiteDialogOpen(true);
  };

  // Créer automatiquement une visite si chantier en retard
  useEffect(() => {
    projets.forEach((projet) => {
      const etapeActuelle = getEtapeActuelle(projet.id);
      if (etapeActuelle && isEtapeEnRetard(etapeActuelle)) {
        // Vérifier si une visite n'existe pas déjà pour ce projet aujourd'hui
        const aujourdhui = new Date().toISOString().split("T")[0];
        const visiteExistante = visites.find(
          (v) => v.projetId === projet.id && v.date === aujourdhui && v.titre.includes("retard")
        );
        
        if (!visiteExistante) {
          const visiteAuto: VisiteChantier = {
            id: crypto.randomUUID(),
            titre: `Visite contrôle - Chantier en retard: ${etapeActuelle.nom}`,
            projet: projet.nom,
            projetId: projet.id,
            chantier: `Chantier - ${etapeActuelle.nom}`,
            date: aujourdhui,
            heure: "09:00",
            duree: 60,
            type: "inspection",
            adresse: projet.adresse || "",
            objectif: `Contrôle du chantier en retard - Étape "${etapeActuelle.nom}"`,
            checklist: [
              { id: crypto.randomUUID(), libelle: "Avancement OK", statut: "à_faire" },
              { id: crypto.randomUUID(), libelle: "Photos prises", statut: "à_faire" },
              { id: crypto.randomUUID(), libelle: "Matériaux livrés", statut: "à_faire" },
              { id: crypto.randomUUID(), libelle: "Anomalies", statut: "à_faire" },
            ],
            photos: [],
            compteRendu: "",
            statut: "planifiée",
          };
          addVisite(visiteAuto);
          toast.info(`Visite automatique créée pour le projet "${projet.nom}" (chantier en retard)`);
        }
      }
    });
  }, [projets, visites, addVisite]);

  // Rappels automatiques (simulation)
  useEffect(() => {
    const checkRappels = () => {
      const aujourdhui = new Date();
      visites.forEach((visite) => {
        const dateVisite = parseISO(visite.date);
        const diffDays = Math.ceil((dateVisite.getTime() - aujourdhui.getTime()) / (1000 * 60 * 60 * 24));
        const diffHours = Math.ceil((dateVisite.getTime() - aujourdhui.getTime()) / (1000 * 60 * 60));
        
        // Rappel J-1
        if (diffDays === 1 && !visite.statut?.includes("rappel_j1")) {
          toast.info(`Rappel: Visite "${visite.titre}" prévue demain à ${visite.heure}`);
        }
        
        // Rappel 1h avant
        if (diffHours === 1 && !visite.statut?.includes("rappel_1h")) {
          toast.info(`Rappel: Visite "${visite.titre}" dans 1 heure`);
        }
      });
    };
    
    // Vérifier toutes les minutes
    const interval = setInterval(checkRappels, 60000);
    checkRappels(); // Vérifier immédiatement
    
    return () => clearInterval(interval);
  }, [visites]);

  const handleValiderVisite = () => {
    if (!visiteForm.titre || !visiteForm.projetId || !visiteForm.date || !visiteForm.heure) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    const projet = projets.find((p) => p.id === visiteForm.projetId);
    const nouvelleVisite: VisiteChantier = {
      id: crypto.randomUUID(),
      titre: visiteForm.titre,
      projet: projet?.nom || "",
      projetId: visiteForm.projetId,
      chantier: visiteForm.chantier,
      date: visiteForm.date,
      heure: visiteForm.heure,
      duree: visiteForm.duree,
      type: visiteForm.type,
      adresse: visiteForm.adresse || projet?.adresse || "",
      objectif: visiteForm.objectif,
      checklist: [
        { id: crypto.randomUUID(), libelle: "Avancement OK", statut: "à_faire" },
        { id: crypto.randomUUID(), libelle: "Photos prises", statut: "à_faire" },
        { id: crypto.randomUUID(), libelle: "Matériaux livrés", statut: "à_faire" },
        { id: crypto.randomUUID(), libelle: "Anomalies détectées", statut: "à_faire" },
      ],
      photos: [],
      compteRendu: "",
      statut: "planifiée",
    };

    addVisite(nouvelleVisite);
    toast.success("Visite planifiée avec succès !");
    setIsVisiteDialogOpen(false);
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
                Planning des visites
              </h1>
              <p className="text-sm text-gray-600">
                Gérez vos visites chantier et planifiez vos déplacements
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant={viewMode === "calendrier" ? "default" : "outline"}
                onClick={() => setViewMode("calendrier")}
                className={viewMode === "calendrier" ? "bg-gradient-to-r from-[#242f3a] to-[#bca627] text-white" : "border-[#242f3a]/30"}
              >
                <Calendar className="mr-2 h-4 w-4" />
                Calendrier
              </Button>
              <Button
                variant={viewMode === "liste" ? "default" : "outline"}
                onClick={() => setViewMode("liste")}
                className={viewMode === "liste" ? "bg-gradient-to-r from-[#242f3a] to-[#bca627] text-white" : "border-[#242f3a]/30"}
              >
                <Building2 className="mr-2 h-4 w-4" />
                Liste
              </Button>
              <Button
                onClick={handlePlanifierVisite}
                className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
              >
                <Plus className="mr-2 h-4 w-4" />
                Planifier une visite
              </Button>
            </div>
          </div>
        </BlurFade>

        {/* Filtres */}
        <BlurFade inView delay={0.05}>
          <Card className="border border-[#242f3a]/20 bg-white">
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-3">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Rechercher une visite..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 bg-white border-[#242f3a]/30 text-gray-900"
                    />
                  </div>
                </div>
                <Select value={projetFilter} onValueChange={setProjetFilter}>
                  <SelectTrigger className="w-[200px] bg-white border-[#242f3a]/30">
                    <SelectValue placeholder="Tous les projets" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les projets</SelectItem>
                    {projets.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger className="w-[180px] bg-white border-[#242f3a]/30">
                    <SelectValue placeholder="Toutes les dates" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les dates</SelectItem>
                    <SelectItem value="aujourdhui">Aujourd'hui</SelectItem>
                    <SelectItem value="semaine">Cette semaine</SelectItem>
                    <SelectItem value="mois">Ce mois</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </BlurFade>

        {viewMode === "calendrier" ? (
          /* Vue Calendrier */
          <BlurFade inView delay={0.1}>
            <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-gray-900">Calendrier</CardTitle>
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
                        className="border border-[#242f3a]/20 rounded-lg p-4 hover:bg-[#242f3a]/5 cursor-pointer transition-colors"
                        onClick={() => navigate(`/planning/${visite.id}`)}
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
                                className="text-xs p-1 bg-[#242f3a]/10 rounded cursor-pointer hover:bg-[#242f3a]/20 transition-colors"
                                title={`${visite.heure} - ${visite.titre}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/planning/${visite.id}`);
                                }}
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
                                className="text-xs p-0.5 bg-[#242f3a]/10 rounded truncate cursor-pointer hover:bg-[#242f3a]/20 transition-colors"
                                title={`${visite.heure} - ${visite.titre}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/planning/${visite.id}`);
                                }}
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
          /* Vue Liste */
          <BlurFade inView delay={0.1}>
            <Card className="border border-[#242f3a]/20 bg-white">
              <CardHeader>
                <CardTitle className="text-gray-900">Liste des visites ({filteredVisites.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-[#242f3a]/20">
                        <TableHead className="font-semibold text-gray-900">Date / Heure</TableHead>
                        <TableHead className="font-semibold text-gray-900">Titre</TableHead>
                        <TableHead className="font-semibold text-gray-900">Projet</TableHead>
                        <TableHead className="font-semibold text-gray-900">Chantier</TableHead>
                        <TableHead className="font-semibold text-gray-900">Type</TableHead>
                        <TableHead className="font-semibold text-gray-900">Adresse</TableHead>
                        <TableHead className="text-right font-semibold text-gray-900">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredVisites.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                            Aucune visite trouvée
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredVisites.map((visite) => (
                          <TableRow
                            key={visite.id}
                            className="border-[#242f3a]/20 hover:bg-[#242f3a]/5 cursor-pointer"
                            onClick={() => navigate(`/planning/${visite.id}`)}
                          >
                            <TableCell className="font-medium text-gray-900">
                              <div className="flex flex-col">
                                <span>{format(parseISO(visite.date), "d MMM yyyy", { locale: fr })}</span>
                                <span className="text-sm text-gray-600">{visite.heure}</span>
                              </div>
                            </TableCell>
                            <TableCell className="font-medium text-gray-900">{visite.titre}</TableCell>
                            <TableCell className="text-gray-700">{visite.projet}</TableCell>
                            <TableCell className="text-gray-700">{visite.chantier}</TableCell>
                            <TableCell>{getTypeBadge(visite.type)}</TableCell>
                            <TableCell className="text-gray-700">{visite.adresse}</TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/planning/${visite.id}`);
                                }}
                                className="text-[#bca627] hover:text-[#bca627]/80"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </BlurFade>
        )}

        {/* Dialog Planifier une visite */}
        <Dialog open={isVisiteDialogOpen} onOpenChange={setIsVisiteDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Planifier une visite</DialogTitle>
              <DialogDescription>
                Créez une nouvelle visite chantier
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="titre">Titre de la visite *</Label>
                <Input
                  id="titre"
                  value={visiteForm.titre}
                  onChange={(e) => setVisiteForm({ ...visiteForm, titre: e.target.value })}
                  placeholder="Ex: Visite de contrôle"
                  className="border-[#242f3a]/30"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="projet">Projet *</Label>
                  <Select
                    value={visiteForm.projetId}
                    onValueChange={(value) => setVisiteForm({ ...visiteForm, projetId: value })}
                  >
                    <SelectTrigger className="border-[#242f3a]/30">
                      <SelectValue placeholder="Sélectionner un projet" />
                    </SelectTrigger>
                    <SelectContent>
                      {projets.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select
                    value={visiteForm.type}
                    onValueChange={(value: "inspection" | "suivi" | "réception") =>
                      setVisiteForm({ ...visiteForm, type: value })
                    }
                  >
                    <SelectTrigger className="border-[#242f3a]/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="inspection">Inspection</SelectItem>
                      <SelectItem value="suivi">Suivi</SelectItem>
                      <SelectItem value="réception">Réception</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="chantier">Chantier</Label>
                <Input
                  id="chantier"
                  value={visiteForm.chantier}
                  onChange={(e) => setVisiteForm({ ...visiteForm, chantier: e.target.value })}
                  placeholder="Ex: Chantier A - Appartements"
                  className="border-[#242f3a]/30"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={visiteForm.date}
                    onChange={(e) => setVisiteForm({ ...visiteForm, date: e.target.value })}
                    className="border-[#242f3a]/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="heure">Heure *</Label>
                  <Input
                    id="heure"
                    type="time"
                    value={visiteForm.heure}
                    onChange={(e) => setVisiteForm({ ...visiteForm, heure: e.target.value })}
                    className="border-[#242f3a]/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duree">Durée (min)</Label>
                  <Input
                    id="duree"
                    type="number"
                    value={visiteForm.duree}
                    onChange={(e) => setVisiteForm({ ...visiteForm, duree: parseInt(e.target.value) || 60 })}
                    className="border-[#242f3a]/30"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="adresse">Adresse</Label>
                <Input
                  id="adresse"
                  value={visiteForm.adresse}
                  onChange={(e) => setVisiteForm({ ...visiteForm, adresse: e.target.value })}
                  placeholder="Adresse du chantier"
                  className="border-[#242f3a]/30"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="objectif">Objectif</Label>
                <Textarea
                  id="objectif"
                  value={visiteForm.objectif}
                  onChange={(e) => setVisiteForm({ ...visiteForm, objectif: e.target.value })}
                  placeholder="Décrivez l'objectif de cette visite..."
                  className="border-[#242f3a]/30 min-h-[100px]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsVisiteDialogOpen(false)}
                  className="border-[#242f3a]/30"
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleValiderVisite}
                  className="bg-gradient-to-r from-[#242f3a] to-[#bca627] text-white"
                >
                  Planifier la visite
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
