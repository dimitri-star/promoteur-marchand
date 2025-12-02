import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DashboardLayout } from "@/components/DashboardLayout";
import { BlurFade } from "@/components/ui/blur-fade";
import { toast } from "sonner";
import {
  Building2,
  RefreshCw,
  TrendingUp,
  Euro,
  Plus,
  Clock,
  MapPin,
  Calendar,
  CheckCircle2,
  AlertCircle,
  FileText,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import { format, parseISO, addDays, differenceInDays, isAfter, isBefore, startOfWeek, endOfWeek } from "date-fns";
import { fr } from "date-fns/locale/fr";
import { getProjetsActifs } from "@/data/projets";
import { useProjets } from "@/contexts/ProjetsContext";
import { useFactures } from "@/contexts/FacturesContext";
import { useVisites } from "@/contexts/VisitesContext";
import { type Facture } from "@/data/factures";
import { type VisiteChantier } from "@/data/visites";

interface TacheCritique {
  id: string;
  type: "chantier" | "visite" | "facture" | "fournisseur";
  titre: string;
  projet?: string;
  projetId?: string;
  dateEcheance: string;
  priorite: "haute" | "moyenne" | "basse";
  statut: "en retard" | "à traiter" | "en cours";
  lien?: string;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { projets } = useProjets();
  const { factures } = useFactures();
  const { visites } = useVisites();
  const [periode, setPeriode] = useState<string>("mois");
  const [zoneGeographique, setZoneGeographique] = useState<string>("toutes");
  const [loading, setLoading] = useState(false);

  // Filtrer les projets selon la zone géographique
  const projetsFiltres = useMemo(() => {
    return projets.filter((p) => {
      if (zoneGeographique === "paris") return p.ville === "Paris";
      if (zoneGeographique === "idf") {
        const villesIDF = ["Paris", "Versailles", "Nanterre", "Créteil"];
        return villesIDF.includes(p.ville);
      }
      if (zoneGeographique === "province") {
        const villesIDF = ["Paris", "Versailles", "Nanterre", "Créteil"];
        return !villesIDF.includes(p.ville);
      }
      return true; // toutes les zones
    });
  }, [projets, zoneGeographique]);

  // SECTION 1 - KPI PRINCIPAUX
  // 1. Projets actifs
  const projetsActifs = useMemo(() => {
    return getProjetsActifs(projetsFiltres);
  }, [projetsFiltres]);

  // 2. Chantiers en retard (projets avec deadline dépassée)
  const chantiersEnRetard = useMemo(() => {
    const aujourdhui = new Date();
    return projetsFiltres.filter((p) => {
      if (!p.dateFinPrevue || p.statut === "terminé" || p.statut === "archivé") return false;
      const dateFin = parseISO(p.dateFinPrevue);
      return isBefore(dateFin, aujourdhui);
    }).length;
  }, [projetsFiltres]);

  // 3. Factures à payer
  const facturesAPayer = useMemo(() => {
    return factures.filter((f) => f.statut === "à_payer" || f.statut === "en_retard");
  }, [factures]);

  const montantFacturesAPayer = useMemo(() => {
    return facturesAPayer.reduce((sum, f) => sum + f.montant, 0);
  }, [facturesAPayer]);

  const nombreFacturesAPayer = facturesAPayer.length;

  // 4. Visites prévues cette semaine
  const visitesPlanifieesSemaine = useMemo(() => {
    const aujourdhui = new Date();
    const debutSemaine = startOfWeek(aujourdhui, { weekStartsOn: 1 });
    const finSemaine = endOfWeek(aujourdhui, { weekStartsOn: 1 });
    
    return visites.filter((v) => {
      const dateVisite = parseISO(v.date);
      return dateVisite >= debutSemaine && dateVisite <= finSemaine;
    }).length;
  }, [visites]);

  // KPIs
  const kpis = useMemo(() => [
    {
      label: "Projets actifs",
      value: projetsActifs,
      sousValeur: "en cours",
      icon: Building2,
      color: "text-[#bca627]",
    },
    {
      label: "Chantiers en retard",
      value: chantiersEnRetard,
      sousValeur: "deadline dépassée",
      icon: AlertTriangle,
      color: chantiersEnRetard > 0 ? "text-red-600" : "text-green-600",
    },
    {
      label: "Factures à payer",
      value: `${(montantFacturesAPayer / 1000).toFixed(0)}k €`,
      sousValeur: `${nombreFacturesAPayer} factures`,
      icon: Euro,
      color: "text-[#bca627]",
    },
    {
      label: "Visites prévues cette semaine",
      value: visitesPlanifieesSemaine,
      sousValeur: "chantiers à visiter",
      icon: Calendar,
      color: "text-[#bca627]",
    },
  ], [projetsActifs, chantiersEnRetard, montantFacturesAPayer, nombreFacturesAPayer, visitesPlanifieesSemaine]);

  // SECTION 2 - FACTURES À TRAITER
  // Trier par urgence (date d'échéance ascendante)
  const facturesATraiter = useMemo(() => {
    const facturesATrier = factures.filter((f) => f.statut === "à_valider" || f.statut === "à_payer" || f.statut === "en_retard");
    
    return facturesATrier.sort((a, b) => {
      if (!a.echeance && !b.echeance) return 0;
      if (!a.echeance) return 1;
      if (!b.echeance) return -1;
      return parseISO(a.echeance).getTime() - parseISO(b.echeance).getTime();
    });
  }, [factures]);

  // Fonction pour déterminer si une facture est urgente
  const isFactureUrgente = (facture: Facture): boolean => {
    if (!facture.echeance) return false;
    const echeance = parseISO(facture.echeance);
    const aujourdhui = new Date();
    const joursRestants = differenceInDays(echeance, aujourdhui);
    return joursRestants < 3 || isBefore(echeance, aujourdhui);
  };

  // Fonction pour déterminer si une facture est en alerte (< 5 jours)
  const isFactureAlerte = (facture: Facture): boolean => {
    if (!facture.echeance) return false;
    const echeance = parseISO(facture.echeance);
    const aujourdhui = new Date();
    const joursRestants = differenceInDays(echeance, aujourdhui);
    return joursRestants >= 0 && joursRestants < 5;
  };

  // SECTION 3 - TÂCHES CRITIQUES
  const tachesCritiques = useMemo(() => {
    const taches: TacheCritique[] = [];
    const aujourdhui = new Date();

    // 1. Chantiers en retard
    projetsFiltres.forEach((projet) => {
      if (projet.dateFinPrevue && projet.statut !== "terminé" && projet.statut !== "archivé") {
        const dateFin = parseISO(projet.dateFinPrevue);
        if (isBefore(dateFin, aujourdhui)) {
          const joursRetard = differenceInDays(aujourdhui, dateFin);
          taches.push({
            id: `chantier-${projet.id}`,
            type: "chantier",
            titre: `Chantier en retard - ${joursRetard} jour${joursRetard > 1 ? "s" : ""} de retard`,
            projet: projet.nom,
            projetId: projet.id,
            dateEcheance: projet.dateFinPrevue,
            priorite: "haute",
            statut: "en retard",
            lien: `/projets/${projet.id}`,
          });
        }
      }
    });

    // 2. Visites à faire (cette semaine)
    const debutSemaine = startOfWeek(aujourdhui, { weekStartsOn: 1 });
    const finSemaine = endOfWeek(aujourdhui, { weekStartsOn: 1 });
    
    visites.forEach((visite) => {
      const dateVisite = parseISO(visite.date);
      if (dateVisite >= debutSemaine && dateVisite <= finSemaine) {
        taches.push({
          id: `visite-${visite.id}`,
          type: "visite",
          titre: `Visite prévue - ${visite.titre}`,
          projet: visite.projet,
          projetId: visite.projetId,
          dateEcheance: visite.date,
          priorite: differenceInDays(dateVisite, aujourdhui) <= 1 ? "haute" : "moyenne",
          statut: "à traiter",
          lien: `/planning/${visite.id}`,
        });
      }
    });

    // 3. Factures urgentes (échéance < J+3 ou en retard)
    factures.forEach((facture) => {
      if (isFactureUrgente(facture) && (facture.statut === "à_payer" || facture.statut === "en_retard")) {
        const echeance = facture.echeance ? parseISO(facture.echeance) : null;
        const joursRestants = echeance ? differenceInDays(echeance, aujourdhui) : null;
        const isRetard = echeance && isBefore(echeance, aujourdhui);
        
        taches.push({
          id: `facture-${facture.id}`,
          type: "facture",
          titre: `Facture ${isRetard ? "en retard" : "urgente"} - ${facture.numero}`,
          projet: facture.projet,
          projetId: facture.projetId,
          dateEcheance: facture.echeance || facture.date,
          priorite: "haute",
          statut: isRetard ? "en retard" : "à traiter",
          lien: `/factures/${facture.id}`,
        });
      }
    });

    // 4. Demandes fournisseur en attente (simulation - factures à valider depuis plus de 3 jours)
    factures.forEach((facture) => {
      if (facture.statut === "à_valider") {
        const dateFacture = parseISO(facture.date);
        const joursDepuisCreation = differenceInDays(aujourdhui, dateFacture);
        if (joursDepuisCreation >= 3) {
          taches.push({
            id: `fournisseur-${facture.id}`,
            type: "fournisseur",
            titre: `Demande fournisseur en attente - ${facture.fournisseur}`,
            projet: facture.projet,
            projetId: facture.projetId,
            dateEcheance: facture.date,
            priorite: joursDepuisCreation >= 7 ? "haute" : "moyenne",
            statut: "à traiter",
            lien: `/factures/${facture.id}`,
          });
        }
      }
    });

    // Trier par priorité (haute > moyenne > basse) puis par date
    return taches.sort((a, b) => {
      const prioriteOrder = { haute: 0, moyenne: 1, basse: 2 };
      const prioriteDiff = prioriteOrder[a.priorite] - prioriteOrder[b.priorite];
      if (prioriteDiff !== 0) return prioriteDiff;
      return parseISO(a.dateEcheance).getTime() - parseISO(b.dateEcheance).getTime();
    });
  }, [projetsFiltres, visites, factures]);

  // Handlers
      const handleActualiser = () => {
        setLoading(true);
        toast.info("Actualisation en cours...");
        setTimeout(() => {
          setLoading(false);
          toast.success("Données actualisées avec succès");
        }, 1000);
      };

  const handleCreerProjet = () => {
    navigate("/projets");
    toast.info("Redirection vers la création de projet...");
  };

  const handleAjouterFacture = () => {
    toast.info("Redirection vers l'ajout de facture...");
    navigate("/factures");
  };

  const handlePlanifierVisite = () => {
    navigate("/planning");
    toast.info("Redirection vers la planification de visite...");
  };

  const handleValiderFacture = (factureId: string) => {
    updateFacture(factureId, { statut: "à_payer" });
    toast.success("Facture validée");
  };

  const handlePayerFacture = (factureId: string) => {
    updateFacture(factureId, { statut: "payée" });
    toast.success("Facture marquée comme payée");
  };

  const handleTraiterTache = (tache: TacheCritique) => {
    if (tache.lien) {
      navigate(tache.lien);
    } else {
      toast.success("Tâche en cours de traitement");
    }
  };

  const getPrioriteColor = (priorite: string) => {
    switch (priorite) {
      case "haute":
        return "bg-red-100 text-red-700 border-red-300";
      case "moyenne":
        return "bg-orange-100 text-orange-700 border-orange-300";
      case "basse":
        return "bg-blue-100 text-blue-700 border-blue-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const getStatutColor = (statut: string) => {
    switch (statut) {
      case "en retard":
        return "bg-red-100 text-red-700 border-red-300";
      case "à traiter":
        return "bg-orange-100 text-orange-700 border-orange-300";
      case "en cours":
        return "bg-blue-100 text-blue-700 border-blue-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-gray-900">
        {/* Header */}
        <BlurFade inView>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
                Vue d&apos;ensemble
              </h1>
              <p className="text-sm text-gray-600">Tableau de bord de vos projets immobiliers</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <Select value={periode} onValueChange={setPeriode}>
                  <SelectTrigger className="w-[140px] border-[#242f3a]/20">
                    <SelectValue placeholder="Période" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="semaine">Semaine</SelectItem>
                    <SelectItem value="mois">Mois</SelectItem>
                    <SelectItem value="trimestre">Trimestre</SelectItem>
                    <SelectItem value="annee">Année</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={zoneGeographique} onValueChange={setZoneGeographique}>
                  <SelectTrigger className="w-[160px] border-[#242f3a]/20">
                    <SelectValue placeholder="Zone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="toutes">Toutes les zones</SelectItem>
                    <SelectItem value="paris">Paris</SelectItem>
                    <SelectItem value="idf">Île-de-France</SelectItem>
                    <SelectItem value="province">Province</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleActualiser}
                disabled={loading}
                className="border-[#242f3a]/30 bg-white text-gray-700 hover:bg-[#242f3a]/5"
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                Actualiser
              </Button>
            </div>
          </div>
        </BlurFade>

        {/* SECTION 1 - KPI PRINCIPAUX */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi, idx) => (
            <BlurFade key={kpi.label} inView delay={0.05 * (idx + 1)}>
              <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">{kpi.label}</p>
                      <p className="text-3xl font-bold text-gray-900">{kpi.value}</p>
                      <p className="text-xs text-gray-500 mt-1">{kpi.sousValeur}</p>
                    </div>
                    <div className={`${kpi.color} bg-[#bca627]/10 p-3 rounded-xl`}>
                      <kpi.icon className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </BlurFade>
          ))}
        </div>

        {/* SECTION 2 - FACTURES À TRAITER */}
        <BlurFade inView delay={0.2}>
          <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-gray-900">Factures à traiter</CardTitle>
                  <CardDescription className="text-gray-600">
                    À valider ou à payer - Triées par urgence
                  </CardDescription>
                </div>
                <Badge className="bg-[#242f3a]/10 text-[#242f3a] border-[#242f3a]/30">
                  {facturesATraiter.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {facturesATraiter.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                    <p>Aucune facture à traiter</p>
                  </div>
                ) : (
                  facturesATraiter.map((facture) => {
                    const isUrgente = isFactureUrgente(facture);
                    const isAlerte = isFactureAlerte(facture);
                    const echeance = facture.echeance ? parseISO(facture.echeance) : null;
                    const joursRestants = echeance ? differenceInDays(echeance, new Date()) : null;
                    const isRetard = echeance && isBefore(echeance, new Date());

                    return (
                      <div
                        key={facture.id}
                        className={`flex items-start justify-between p-4 border rounded-lg transition-colors ${
                          isRetard ? "border-red-300 bg-red-50/50" : isAlerte ? "border-orange-300 bg-orange-50/50" : "border-[#242f3a]/20"
                        } hover:bg-[#242f3a]/5`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="h-4 w-4 text-[#bca627]" />
                            <p className="font-semibold text-gray-900">{facture.numero}</p>
                            <Badge
                              className={`text-xs ${
                                facture.statut === "à_payer"
                                  ? "bg-orange-100 text-orange-700 border-orange-300"
                                  : facture.statut === "en_retard"
                                  ? "bg-red-100 text-red-700 border-red-300"
                                  : "bg-blue-100 text-blue-700 border-blue-300"
                              }`}
                            >
                              {facture.statut === "à_valider" ? "À valider" : facture.statut === "à_payer" ? "À payer" : "En retard"}
                            </Badge>
                            {isRetard && (
                              <Badge className="bg-red-100 text-red-700 border-red-300 text-xs">
                                <AlertCircle className="h-3 w-3 mr-1" />
                                Retard
                              </Badge>
                            )}
                            {isAlerte && !isRetard && (
                              <Badge className="bg-orange-100 text-orange-700 border-orange-300 text-xs">
                                <AlertCircle className="h-3 w-3 mr-1" />
                                {joursRestants !== null && joursRestants >= 0 ? `${joursRestants} jour${joursRestants > 1 ? "s" : ""}` : "Urgent"}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm font-medium text-gray-900">{facture.projet}</p>
                          {facture.chantier && (
                            <p className="text-xs text-gray-600">{facture.chantier}</p>
                          )}
                          <p className="text-xs text-gray-500 mt-1">Fournisseur: {facture.fournisseur}</p>
                          {facture.echeance && (
                            <p className={`text-xs mt-1 ${isRetard ? "text-red-600 font-semibold" : isAlerte ? "text-orange-600 font-semibold" : "text-gray-500"}`}>
                              Échéance: {format(parseISO(facture.echeance), "d MMM yyyy", { locale: fr })}
                              {joursRestants !== null && (
                                <span className="ml-2">
                                  {isRetard ? `(${Math.abs(joursRestants)} jour${Math.abs(joursRestants) > 1 ? "s" : ""} de retard)` : `(${joursRestants} jour${joursRestants > 1 ? "s" : ""} restant${joursRestants > 1 ? "s" : ""})`}
                                </span>
                              )}
                            </p>
                          )}
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-lg font-bold text-gray-900">{facture.montant.toLocaleString()} €</p>
                          <Button
                            size="sm"
                            onClick={() =>
                              facture.statut === "à_valider"
                                ? handleValiderFacture(facture.id)
                                : handlePayerFacture(facture.id)
                            }
                            className={`mt-2 ${
                              facture.statut === "à_valider"
                                ? "bg-blue-600 hover:bg-blue-700 text-white"
                                : "bg-[#242f3a] hover:bg-[#242f3a]/90 text-white"
                            }`}
                          >
                            {facture.statut === "à_valider" ? "Valider" : "Payer"}
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <Button
                variant="outline"
                onClick={handleAjouterFacture}
                className="w-full mt-4 border-[#242f3a]/30 hover:bg-[#242f3a]/5"
              >
                <Plus className="mr-2 h-4 w-4" />
                Ajouter une facture
              </Button>
            </CardContent>
          </Card>
        </BlurFade>

        {/* SECTION 3 - TÂCHES CRITIQUES */}
        <BlurFade inView delay={0.25}>
          <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-gray-900">Tâches critiques</CardTitle>
                  <CardDescription className="text-gray-600">
                    Échéances proches, statuts en retard, urgences
                  </CardDescription>
                </div>
                <Badge className="bg-red-100 text-red-700 border-red-300">
                  {tachesCritiques.filter((t) => t.statut === "en retard" || t.priorite === "haute").length} urgentes
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tachesCritiques.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-green-500" />
                    <p>Aucune tâche critique</p>
                  </div>
                ) : (
                  tachesCritiques.map((tache) => (
                    <div
                      key={tache.id}
                      className="flex items-start justify-between p-4 border rounded-lg transition-colors border-[#242f3a]/20 hover:bg-[#242f3a]/5 cursor-pointer"
                      onClick={() => handleTraiterTache(tache)}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {tache.type === "chantier" && <Building2 className="h-4 w-4 text-[#bca627]" />}
                          {tache.type === "visite" && <MapPin className="h-4 w-4 text-[#bca627]" />}
                          {tache.type === "facture" && <FileText className="h-4 w-4 text-[#bca627]" />}
                          {tache.type === "fournisseur" && <AlertCircle className="h-4 w-4 text-[#bca627]" />}
                          <p className="font-semibold text-gray-900 text-sm">{tache.titre}</p>
                        </div>
                        {tache.projet && (
                          <p className="text-xs text-gray-600 mb-1">
                            Projet: {tache.projet}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className={`text-xs ${getPrioriteColor(tache.priorite)}`}>
                            {tache.priorite}
                          </Badge>
                          <Badge className={`text-xs ${getStatutColor(tache.statut)}`}>
                            {tache.statut}
                          </Badge>
                          <p className="text-xs text-gray-500">
                            {format(parseISO(tache.dateEcheance), "d MMM", { locale: fr })}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTraiterTache(tache);
                        }}
                        className="text-[#bca627] hover:text-[#bca627]/80 hover:bg-[#bca627]/10"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </BlurFade>

        {/* Actions principales */}
        <BlurFade inView delay={0.35}>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={handleCreerProjet}
              className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
            >
              <Plus className="mr-2 h-4 w-4" />
              Créer un projet
            </Button>
            <Button
              onClick={handleAjouterFacture}
              variant="outline"
              className="border-[#242f3a]/30 hover:bg-[#242f3a]/5"
            >
              <Plus className="mr-2 h-4 w-4" />
              Ajouter une facture
            </Button>
            <Button
              onClick={handlePlanifierVisite}
              variant="outline"
              className="border-[#242f3a]/30 hover:bg-[#242f3a]/5"
            >
              <Calendar className="mr-2 h-4 w-4" />
              Planifier une visite
            </Button>
          </div>
        </BlurFade>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
