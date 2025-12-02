import { useState, useEffect } from "react";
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
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale/fr";

interface Facture {
  id: string;
  numero: string;
  projet: string;
  chantier: string;
  montant: number;
  dateEcheance: string;
  statut: "à valider" | "à payer" | "payée";
  fournisseur?: string;
}

interface TacheCritique {
  id: string;
  type: "chantier" | "visite" | "facture" | "projet";
  titre: string;
  projet?: string;
  chantier?: string;
  dateEcheance: string;
  priorite: "haute" | "moyenne" | "basse";
  statut: "en retard" | "à traiter" | "en cours";
}

interface VisiteChantier {
  id: string;
  projet: string;
  chantier: string;
  date: string;
  heure: string;
  adresse: string;
  type: "inspection" | "suivi" | "réception";
}

// Données factures à traiter (initiales)
const facturesATraiterInitiales: Facture[] = [
    {
      id: "1",
      numero: "FAC-2024-001",
      projet: "Résidence Les Jardins",
      chantier: "Chantier A - Appartements",
      montant: 12500,
      dateEcheance: "2024-01-20",
      statut: "à valider",
      fournisseur: "BTP Construction",
    },
    {
      id: "2",
      numero: "FAC-2024-002",
      projet: "Résidence Les Jardins",
      chantier: "Chantier B - Parking",
      montant: 8500,
      dateEcheance: "2024-01-22",
      statut: "à payer",
      fournisseur: "Électricité Pro",
    },
    {
      id: "3",
      numero: "FAC-2024-003",
      projet: "Immeuble Le Panorama",
      chantier: "Chantier C - Façades",
      montant: 18900,
      dateEcheance: "2024-01-25",
      statut: "à valider",
      fournisseur: "Isolation Plus",
    },
    {
      id: "4",
      numero: "FAC-2024-004",
      projet: "Résidence Les Jardins",
      chantier: "Chantier A - Appartements",
      montant: 5200,
      dateEcheance: "2024-01-18",
      statut: "à payer",
      fournisseur: "Plomberie Express",
    },
];

// Données tâches critiques (initiales)
const tachesCritiquesInitiales: TacheCritique[] = [
    {
      id: "1",
      type: "chantier",
      titre: "Chantier en retard - Retard de 5 jours",
      projet: "Résidence Les Jardins",
      chantier: "Chantier A - Appartements",
      dateEcheance: "2024-01-15",
      priorite: "haute",
      statut: "en retard",
    },
    {
      id: "2",
      type: "visite",
      titre: "Visite de réception prévue",
      projet: "Immeuble Le Panorama",
      chantier: "Chantier C - Façades",
      dateEcheance: "2024-01-19",
      priorite: "haute",
      statut: "à traiter",
    },
    {
      id: "3",
      type: "facture",
      titre: "Facture à valider - Urgent",
      projet: "Résidence Les Jardins",
      dateEcheance: "2024-01-18",
      priorite: "haute",
      statut: "à traiter",
    },
    {
      id: "4",
      type: "projet",
      titre: "Démarrage nouveau projet",
      projet: "Résidence Le Parc",
      dateEcheance: "2024-01-22",
      priorite: "moyenne",
      statut: "à traiter",
    },
];

// Données visites chantier (initiales)
const visitesChantierInitiales: VisiteChantier[] = [
    {
      id: "1",
      projet: "Résidence Les Jardins",
      chantier: "Chantier A - Appartements",
      date: "2024-01-19",
      heure: "09:00",
      adresse: "15 Rue de la Paix, 75001 Paris",
      type: "inspection",
    },
    {
      id: "2",
      projet: "Immeuble Le Panorama",
      chantier: "Chantier C - Façades",
      date: "2024-01-19",
      heure: "14:00",
      adresse: "42 Avenue des Champs, 75008 Paris",
      type: "réception",
    },
    {
      id: "3",
      projet: "Résidence Les Jardins",
      chantier: "Chantier B - Parking",
      date: "2024-01-20",
      heure: "10:30",
      adresse: "15 Rue de la Paix, 75001 Paris",
      type: "suivi",
    },
    {
      id: "4",
      projet: "Résidence Le Parc",
      chantier: "Chantier D - Espaces verts",
      date: "2024-01-21",
      heure: "11:00",
      adresse: "8 Boulevard du Parc, 75016 Paris",
      type: "inspection",
    },
    {
      id: "5",
      projet: "Résidence Les Jardins",
      chantier: "Chantier A - Appartements",
      date: "2024-01-22",
      heure: "15:00",
      adresse: "15 Rue de la Paix, 75001 Paris",
      type: "réception",
    },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [periode, setPeriode] = useState<string>("mois");
  const [zoneGeographique, setZoneGeographique] = useState<string>("toutes");
  const [factures, setFactures] = useState<Facture[]>(facturesATraiterInitiales);
  const [taches, setTaches] = useState<TacheCritique[]>(tachesCritiquesInitiales);
  const [visites, setVisites] = useState<VisiteChantier[]>(visitesChantierInitiales);
  const [loading, setLoading] = useState(false);

  // Données KPIs
  const projetsActifs = 12;
  const chantiersEnCours = 8;
  const chantiersEnRetard = 3;
  const montantFacturesAPayer = 45000;
  const visitesPlanifieesSemaine = 5;

  // Filtrer les factures selon le statut
  const facturesATraiter = factures.filter((f) => f.statut !== "payée");

  // KPIs
  const kpis = [
    {
      label: "Projets actifs",
      value: projetsActifs,
      sousValeur: "en cours",
      icon: Building2,
      color: "text-[#bca627]",
    },
    {
      label: "Chantiers en cours",
      value: chantiersEnCours,
      sousValeur: `${chantiersEnRetard} en retard`,
      icon: TrendingUp,
      color: chantiersEnRetard > 0 ? "text-orange-600" : "text-green-600",
    },
    {
      label: "Factures à payer",
      value: `${(montantFacturesAPayer / 1000).toFixed(0)}k €`,
      sousValeur: `${facturesATraiter.filter((f) => f.statut === "à payer").length} factures`,
      icon: Euro,
      color: "text-[#bca627]",
    },
    {
      label: "Visites cette semaine",
      value: visitesPlanifieesSemaine,
      sousValeur: "chantiers à visiter",
      icon: Calendar,
      color: "text-[#bca627]",
    },
  ];

  // Handlers
  const handleActualiser = () => {
    setLoading(true);
    toast.info("Actualisation en cours...");
    // Simuler un délai d'actualisation
    setTimeout(() => {
      setLoading(false);
      toast.success("Données actualisées");
    }, 1000);
  };

  const handleCreerProjet = () => {
    toast.info("Redirection vers la création de projet...");
    // TODO: Rediriger vers la page de création de projet
    console.log("Créer un projet");
  };

  const handleAjouterFacture = () => {
    toast.info("Redirection vers l'ajout de facture...");
    navigate("/factures");
  };

  const handlePlanifierVisite = () => {
    toast.info("Redirection vers la planification de visite...");
    // TODO: Rediriger vers la page de planification de visite
    console.log("Planifier une visite");
  };

  const handleValiderFacture = (factureId: string) => {
    setFactures((prev) =>
      prev.map((f) => (f.id === factureId ? { ...f, statut: "à payer" as const } : f))
    );
    toast.success("Facture validée");
  };

  const handlePayerFacture = (factureId: string) => {
    setFactures((prev) =>
      prev.map((f) => (f.id === factureId ? { ...f, statut: "payée" as const } : f))
    );
    toast.success("Facture marquée comme payée");
  };

  const handleTraiterTache = (tacheId: string) => {
    setTaches((prev) =>
      prev.map((t) => (t.id === tacheId ? { ...t, statut: "en cours" as const } : t))
    );
    toast.success("Tâche en cours de traitement");
  };

  const handleVoirDetailsVisite = (visiteId: string) => {
    const visite = visites.find((v) => v.id === visiteId);
    if (visite) {
      toast.info(`Détails de la visite: ${visite.projet} - ${visite.chantier}`);
      // TODO: Ouvrir un modal ou rediriger vers les détails
      console.log("Voir détails visite:", visite);
    }
  };

  // Effet pour mettre à jour les données quand les filtres changent
  useEffect(() => {
    // TODO: Implémenter la logique de filtrage réelle
    console.log("Filtres mis à jour:", { periode, zoneGeographique });
    // Pour l'instant, on peut juste logger ou faire une requête API
  }, [periode, zoneGeographique]);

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

  const getTypeVisiteColor = (type: string) => {
    switch (type) {
      case "réception":
        return "bg-green-100 text-green-700 border-green-300";
      case "inspection":
        return "bg-blue-100 text-blue-700 border-blue-300";
      case "suivi":
        return "bg-[#bca627]/10 text-[#bca627] border-[#bca627]/30";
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

        {/* Section 1 - KPIs */}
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

        {/* Section 2 - À traiter */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Colonne gauche - Factures à valider / à payer */}
        <BlurFade inView delay={0.2}>
            <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
            <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-gray-900">Factures à traiter</CardTitle>
              <CardDescription className="text-gray-600">
                      À valider ou à payer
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
                    facturesATraiter.map((facture) => (
                        <div
                        key={facture.id}
                        className="flex items-start justify-between p-4 border border-[#242f3a]/20 rounded-lg hover:bg-[#242f3a]/5 transition-colors"
                        >
                          <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="h-4 w-4 text-[#bca627]" />
                            <p className="font-semibold text-gray-900">{facture.numero}</p>
                            <Badge
                              className={`text-xs ${
                                facture.statut === "à payer"
                                  ? "bg-orange-100 text-orange-700 border-orange-300"
                                  : "bg-blue-100 text-blue-700 border-blue-300"
                              }`}
                            >
                              {facture.statut}
                            </Badge>
                          </div>
                          <p className="text-sm font-medium text-gray-900">{facture.projet}</p>
                          <p className="text-xs text-gray-600">{facture.chantier}</p>
                          {facture.fournisseur && (
                            <p className="text-xs text-gray-500 mt-1">Fournisseur: {facture.fournisseur}</p>
                          )}
                          <p className="text-xs text-gray-500 mt-1">
                            Échéance: {format(new Date(facture.dateEcheance), "d MMM yyyy", { locale: fr })}
                              </p>
                            </div>
                        <div className="text-right ml-4">
                          <p className="text-lg font-bold text-gray-900">{facture.montant.toLocaleString()} €</p>
                          <Button
                            size="sm"
                            onClick={() =>
                              facture.statut === "à valider"
                                ? handleValiderFacture(facture.id)
                                : handlePayerFacture(facture.id)
                            }
                            className="mt-2 bg-[#242f3a] hover:bg-[#242f3a]/90 text-white"
                          >
                            {facture.statut === "à valider" ? "Valider" : "Payer"}
                          </Button>
                          </div>
                        </div>
                      ))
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

          {/* Colonne droite - Tâches critiques */}
          <BlurFade inView delay={0.25}>
            <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-gray-900">Tâches critiques</CardTitle>
                    <CardDescription className="text-gray-600">
                      Échéances proches, statuts en retard
                    </CardDescription>
                  </div>
                  <Badge className="bg-red-100 text-red-700 border-red-300">
                    {taches.filter((t) => t.statut === "en retard" || t.priorite === "haute").length} urgentes
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                  <div className="space-y-3">
                  {taches.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-green-500" />
                      <p>Aucune tâche critique</p>
                    </div>
                  ) : (
                    taches.map((tache) => (
                        <div
                        key={tache.id}
                        className="flex items-start justify-between p-4 border rounded-lg transition-colors border-[#242f3a]/20 hover:bg-[#242f3a]/5"
                        >
                          <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {tache.type === "chantier" && <Building2 className="h-4 w-4 text-[#bca627]" />}
                            {tache.type === "visite" && <MapPin className="h-4 w-4 text-[#bca627]" />}
                            {tache.type === "facture" && <FileText className="h-4 w-4 text-[#bca627]" />}
                            {tache.type === "projet" && <TrendingUp className="h-4 w-4 text-[#bca627]" />}
                            <p className="font-semibold text-gray-900 text-sm">{tache.titre}</p>
                          </div>
                          {tache.projet && (
                            <p className="text-xs text-gray-600 mb-1">
                              Projet: {tache.projet}
                              {tache.chantier && ` • ${tache.chantier}`}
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
                              {format(new Date(tache.dateEcheance), "d MMM", { locale: fr })}
                              </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleTraiterTache(tache.id)}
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
        </div>

        {/* Section 3 - Timeline / Planning des visites */}
        <BlurFade inView delay={0.3}>
          <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-gray-900">Prochaines visites chantier</CardTitle>
                  <CardDescription className="text-gray-600">
                    Planning des visites de cette semaine
                  </CardDescription>
                </div>
                <Badge className="bg-[#242f3a]/10 text-[#242f3a] border-[#242f3a]/30">
                  {visites.length} visites
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {visites.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                    <p>Aucune visite planifiée cette semaine</p>
                  </div>
                ) : (
                  visites.map((visite) => (
                    <div
                      key={visite.id}
                      className="flex items-center justify-between p-4 border border-[#242f3a]/20 rounded-lg hover:bg-[#242f3a]/5 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="flex flex-col items-center justify-center w-16 h-16 rounded-lg bg-[#242f3a]/5 border border-[#242f3a]/20">
                          <p className="text-xs font-semibold text-gray-600 uppercase">
                            {format(new Date(visite.date), "MMM", { locale: fr })}
                          </p>
                          <p className="text-xl font-bold text-[#242f3a]">
                            {format(new Date(visite.date), "d", { locale: fr })}
                          </p>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <MapPin className="h-4 w-4 text-[#bca627]" />
                            <p className="font-semibold text-gray-900">{visite.projet}</p>
                            <Badge className={`text-xs ${getTypeVisiteColor(visite.type)}`}>
                              {visite.type}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">{visite.chantier}</p>
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{visite.heure}</span>
                            </div>
                            <span>•</span>
                            <span className="truncate max-w-xs">{visite.adresse}</span>
                          </div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleVoirDetailsVisite(visite.id)}
                        className="border-[#242f3a]/30 hover:bg-[#242f3a]/5"
                      >
                        Voir détails
                      </Button>
                    </div>
                  ))
                )}
              </div>
              <Button
                variant="outline"
                onClick={handlePlanifierVisite}
                className="w-full mt-4 border-[#242f3a]/30 hover:bg-[#242f3a]/5"
              >
                <Plus className="mr-2 h-4 w-4" />
                Planifier une visite
              </Button>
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
