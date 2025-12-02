import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DashboardLayout } from "@/components/DashboardLayout";
import { BlurFade } from "@/components/ui/blur-fade";
import {
  ArrowLeft,
  Building2,
  Calendar,
  FileText,
  Users,
  MapPin,
  Clock,
  Plus,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
  Edit,
  Trash2,
} from "lucide-react";
import { format, parseISO, isBefore, isAfter } from "date-fns";
import { fr } from "date-fns/locale/fr";
import { toast } from "sonner";
import { useProjets } from "@/contexts/ProjetsContext";
import { useFactures } from "@/contexts/FacturesContext";
import { useVisites } from "@/contexts/VisitesContext";
import { useTimeline } from "@/contexts/TimelineContext";
import { getFournisseursByProjet, fournisseursData, type Fournisseur } from "@/data/fournisseurs";
import { isEtapeEnRetard, type EtapeTimeline } from "@/data/timeline";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

// Interfaces
interface Chantier {
  id: string;
  nom: string;
  statut: "planifié" | "en_cours" | "terminé" | "en_pause";
  dateDebut?: string;
  dateFin?: string;
  budget: number;
  depense: number;
  taches: Tache[];
}

interface Tache {
  id: string;
  titre: string;
  echeance: string;
  priorite: "haute" | "moyenne" | "basse";
  statut: "à_faire" | "en_cours" | "terminée";
  chantierId: string;
}

interface FactureProjet {
  id: string;
  numero: string;
  fournisseur: string;
  date: string;
  montant: number;
  statut: "à_valider" | "à_payer" | "payée" | "en_retard";
  echeance?: string;
}

interface Fournisseur {
  id: string;
  nom: string;
  contact: string;
  email?: string;
  telephone?: string;
  typesTravaux: string[];
  nbInterventions: number;
  montantTotal: number;
}

interface Visite {
  id: string;
  date: string;
  heure: string;
  chantier: string;
  type: "inspection" | "suivi" | "réception";
  commentaire?: string;
  statut: "passée" | "planifiée";
}

interface EvenementJournal {
  id: string;
  date: string;
  type: "creation" | "modification" | "statut" | "chantier" | "facture" | "visite";
  description: string;
  auteur: string;
}

// Données de démonstration
const projetsData: Record<string, any> = {
  "1": {
    id: "1",
    nom: "Résidence Les Jardins",
    adresse: "15 Rue de la Paix, 75001 Paris",
    statut: "en_cours",
    responsable: "Jean Dupont",
    budget: 2500000,
    depense: 1875000,
    resteAEngager: 625000,
    chantiers: [
      {
        id: "c1",
        nom: "Chantier A - Appartements",
        statut: "en_cours",
        dateDebut: "2024-01-01",
        budget: 1200000,
        depense: 900000,
        taches: [
          { id: "t1", titre: "Finition peinture", echeance: "2024-01-25", priorite: "haute", statut: "en_cours", chantierId: "c1" },
          { id: "t2", titre: "Installation sanitaires", echeance: "2024-01-28", priorite: "moyenne", statut: "à_faire", chantierId: "c1" },
        ],
      },
      {
        id: "c2",
        nom: "Chantier B - Parking",
        statut: "planifié",
        dateDebut: "2024-02-01",
        budget: 500000,
        depense: 0,
        taches: [
          { id: "t3", titre: "Préparation sol", echeance: "2024-02-05", priorite: "haute", statut: "à_faire", chantierId: "c2" },
        ],
      },
    ],
    factures: [
      { id: "f1", numero: "FAC-2024-001", fournisseur: "BTP Construction", date: "2024-01-15", montant: 12500, statut: "à_payer", echeance: "2024-01-20" },
      { id: "f2", numero: "FAC-2024-002", fournisseur: "Électricité Pro", date: "2024-01-18", montant: 8500, statut: "payée" },
      { id: "f3", numero: "FAC-2024-003", fournisseur: "Isolation Plus", date: "2024-01-20", montant: 18900, statut: "à_valider" },
    ],
    fournisseurs: [
      { id: "four1", nom: "BTP Construction", contact: "Pierre Martin", email: "contact@btp.fr", telephone: "01 23 45 67 89", typesTravaux: ["Gros œuvre", "Maçonnerie"], nbInterventions: 5, montantTotal: 45000 },
      { id: "four2", nom: "Électricité Pro", contact: "Marie Dubois", email: "contact@elecpro.fr", telephone: "01 34 56 78 90", typesTravaux: ["Électricité"], nbInterventions: 3, montantTotal: 28000 },
      { id: "four3", nom: "Isolation Plus", contact: "Jean Bernard", email: "contact@isoplus.fr", telephone: "01 45 67 89 01", typesTravaux: ["Isolation", "Plomberie"], nbInterventions: 2, montantTotal: 22000 },
    ],
    visites: [
      { id: "v1", date: "2024-01-19", heure: "09:00", chantier: "Chantier A - Appartements", type: "inspection", commentaire: "Vérification avancement", statut: "passée" },
      { id: "v2", date: "2024-01-22", heure: "15:00", chantier: "Chantier A - Appartements", type: "réception", statut: "planifiée" },
      { id: "v3", date: "2024-01-25", heure: "10:30", chantier: "Chantier B - Parking", type: "suivi", statut: "planifiée" },
    ],
    journal: [
      { id: "j1", date: "2024-01-01", type: "creation", description: "Projet créé", auteur: "Jean Dupont" },
      { id: "j2", date: "2024-01-05", type: "chantier", description: "Chantier A - Appartements ajouté", auteur: "Jean Dupont" },
      { id: "j3", date: "2024-01-10", type: "statut", description: "Statut changé en 'En cours'", auteur: "Jean Dupont" },
      { id: "j4", date: "2024-01-15", type: "facture", description: "Facture FAC-2024-001 ajoutée", auteur: "Système" },
    ],
  },
};

const FicheProjet = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProjetById, updateProjet } = useProjets();
  const { factures, addFacture, updateFacture, deleteFacture } = useFactures();
  const { visites, addVisite, updateVisite, deleteVisite } = useVisites();
  const { getTimelineByProjet, updateEtape } = useTimeline();
  const [activeTab, setActiveTab] = useState("overview");
  
  // Récupérer le projet depuis le contexte
  const projetPartage = getProjetById(id || "");
  
  // Fusionner les données du contexte avec les données de démo (chantiers, factures, etc.)
  const projetDemo = projetsData[id || "1"] || projetsData["1"];
  
  // Si le projet n'existe pas dans les données partagées, utiliser les données de démo
  const [projet, setProjet] = useState(
    projetPartage
      ? {
          ...projetDemo,
          nom: projetPartage.nom,
          adresse: projetPartage.adresse || projetDemo.adresse,
          statut: projetPartage.statut,
          responsable: projetPartage.responsable,
          budget: projetPartage.budget,
          depense: projetPartage.depense,
          resteAEngager: projetPartage.budget - projetPartage.depense,
          dateDebut: projetPartage.dateDebut,
          dateFinPrevue: projetPartage.dateFinPrevue,
        }
      : projetDemo
  );
  
  // Mettre à jour le projet quand il change dans le contexte
  useEffect(() => {
    if (projetPartage) {
      setProjet((prev) => ({
        ...prev,
        nom: projetPartage.nom,
        adresse: projetPartage.adresse || prev.adresse,
        statut: projetPartage.statut,
        responsable: projetPartage.responsable,
        budget: projetPartage.budget,
        depense: projetPartage.depense,
        resteAEngager: projetPartage.budget - projetPartage.depense,
        dateDebut: projetPartage.dateDebut,
        dateFinPrevue: projetPartage.dateFinPrevue,
      }));
    }
  }, [projetPartage]);

  // États pour les modals
  const [isVisiteDialogOpen, setIsVisiteDialogOpen] = useState(false);
  const [isTacheDialogOpen, setIsTacheDialogOpen] = useState(false);
  const [isFactureDialogOpen, setIsFactureDialogOpen] = useState(false);
  const [isFournisseurDialogOpen, setIsFournisseurDialogOpen] = useState(false);
  const [isProjetEditDialogOpen, setIsProjetEditDialogOpen] = useState(false);
  const [isTimelineEditDialogOpen, setIsTimelineEditDialogOpen] = useState(false);
  const [isDocumentDialogOpen, setIsDocumentDialogOpen] = useState(false);
  const [selectedChantier, setSelectedChantier] = useState<string>("");
  const [editingFacture, setEditingFacture] = useState<Facture | null>(null);
  const [editingEtape, setEditingEtape] = useState<EtapeTimeline | null>(null);
  const [editingFournisseur, setEditingFournisseur] = useState<Fournisseur | null>(null);
  const [factureForm, setFactureForm] = useState({
    numero: "",
    fournisseur: "",
    date: new Date().toISOString().split("T")[0],
    montant: 0,
    echeance: "",
    statut: "à_valider" as Facture["statut"],
  });
  const [projetForm, setProjetForm] = useState({
    nom: "",
    adresse: "",
    dateDebut: "",
    dateFinPrevue: "",
    statut: "planifié" as any,
    budget: 0,
    responsable: "",
  });

  // Mettre à jour le formulaire de facture quand editingFacture change
  useEffect(() => {
    if (editingFacture) {
      setFactureForm({
        numero: editingFacture.numero,
        fournisseur: editingFacture.fournisseur,
        date: editingFacture.date,
        montant: editingFacture.montant,
        echeance: editingFacture.echeance || "",
        statut: editingFacture.statut,
      });
    } else {
      setFactureForm({
        numero: `FAC-${new Date().getFullYear()}-${String(factures.filter(f => f.projetId === id).length + 1).padStart(3, "0")}`,
        fournisseur: "",
        date: new Date().toISOString().split("T")[0],
        montant: 0,
        echeance: "",
        statut: "à_valider",
      });
    }
  }, [editingFacture, factures, id]);

  // Mettre à jour le formulaire de projet quand le projet change
  useEffect(() => {
    setProjetForm({
      nom: projet.nom,
      adresse: projet.adresse || "",
      dateDebut: projet.dateDebut || "",
      dateFinPrevue: projet.dateFinPrevue || "",
      statut: projet.statut,
      budget: projet.budget,
      responsable: projet.responsable,
    });
  }, [projet]);

  // Formulaires
  const [visiteForm, setVisiteForm] = useState({
    date: "",
    heure: "",
    chantier: "",
    type: "inspection" as "inspection" | "suivi" | "réception",
    commentaire: "",
  });

  const [tacheForm, setTacheForm] = useState({
    titre: "",
    echeance: "",
    priorite: "moyenne" as "haute" | "moyenne" | "basse",
    chantierId: "",
  });

  const getStatutBadge = (statut: string) => {
    const configs: Record<string, { label: string; className: string }> = {
      en_cours: { label: "En cours", className: "bg-green-100 text-green-700 border-green-300" },
      planifié: { label: "Planifié", className: "bg-blue-100 text-blue-700 border-blue-300" },
      terminé: { label: "Terminé", className: "bg-gray-100 text-gray-700 border-gray-300" },
      en_pause: { label: "En pause", className: "bg-orange-100 text-orange-700 border-orange-300" },
      archivé: { label: "Archivé", className: "bg-red-100 text-red-700 border-red-300" },
    };
    const config = configs[statut] || configs.en_cours;
    return <Badge className={`${config.className} text-xs`}>{config.label}</Badge>;
  };

  const handlePlanifierVisite = () => {
    setVisiteForm({
      date: "",
      heure: "",
      chantier: projet.chantiers[0]?.nom || "",
      type: "inspection",
      commentaire: "",
    });
    setIsVisiteDialogOpen(true);
  };

  const handleSubmitVisite = () => {
    if (!visiteForm.date || !visiteForm.heure || !visiteForm.chantier) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    const nouvelleVisite: VisiteChantier = {
      id: crypto.randomUUID(),
      titre: `Visite ${visiteForm.type} - ${visiteForm.chantier}`,
      projet: projet.nom,
      projetId: id || "",
      chantier: visiteForm.chantier,
      chantierId: "",
      date: visiteForm.date,
      heure: visiteForm.heure,
      duree: 60,
      type: visiteForm.type,
      adresse: projet.adresse || "",
      objectif: visiteForm.commentaire || "",
      checklist: [],
      photos: [],
      compteRendu: "",
    };
    
    addVisite(nouvelleVisite);
    setIsVisiteDialogOpen(false);
    setVisiteForm({
      date: "",
      heure: "",
      chantier: "",
      type: "inspection",
      commentaire: "",
    });
  };

  const handleAjouterTache = (chantierId: string) => {
    setTacheForm({
      titre: "",
      echeance: "",
      priorite: "moyenne",
      chantierId,
    });
    setSelectedChantier(chantierId);
    setIsTacheDialogOpen(true);
  };

  const handleSubmitTache = () => {
    const nouvelleTache: Tache = {
      id: crypto.randomUUID(),
      titre: tacheForm.titre,
      echeance: tacheForm.echeance,
      priorite: tacheForm.priorite,
      statut: "à_faire",
      chantierId: tacheForm.chantierId,
    };
    setProjet((prev: any) => ({
      ...prev,
      chantiers: prev.chantiers.map((c: Chantier) =>
        c.id === tacheForm.chantierId
          ? { ...c, taches: [...c.taches, nouvelleTache] }
          : c
      ),
    }));
    toast.success("Tâche ajoutée");
    setIsTacheDialogOpen(false);
  };

  // Calculs
  const nbChantiers = projet.chantiers?.length || 0;
  const nbFactures = projet.factures?.length || 0;
  const pourcentageBudget = (projet.depense / projet.budget) * 100;

  // Tâches à venir
  const tachesAVenir = useMemo(() => {
    const toutesTaches: Tache[] = [];
    projet.chantiers?.forEach((c: Chantier) => {
      toutesTaches.push(...c.taches);
    });
    return toutesTaches
      .filter((t) => t.statut !== "terminée")
      .sort((a, b) => new Date(a.echeance).getTime() - new Date(b.echeance).getTime())
      .slice(0, 5);
  }, [projet]);

  // Visites à venir
  const visitesAVenir = useMemo(() => {
    return projet.visites
      ?.filter((v: Visite) => v.statut === "planifiée")
      .sort((a: Visite, b: Visite) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 3) || [];
  }, [projet]);

  // Factures avec échéance proche
  const facturesEcheanceProche = useMemo(() => {
    const aujourdhui = new Date();
    const dans7Jours = new Date(aujourdhui.getTime() + 7 * 24 * 60 * 60 * 1000);
    return projet.factures
      ?.filter((f: FactureProjet) => {
        if (!f.echeance) return false;
        const dateEcheance = new Date(f.echeance);
        return dateEcheance >= aujourdhui && dateEcheance <= dans7Jours;
      })
      .slice(0, 3) || [];
  }, [projet]);

  return (
    <DashboardLayout>
      <div className="space-y-6 text-gray-900">
        {/* Header */}
        <BlurFade inView>
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/projets")}
              className="text-gray-700 hover:text-gray-900"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
          </div>
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
                {projet.nom}
              </h1>
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <MapPin className="h-4 w-4" />
                <span>{projet.adresse}</span>
              </div>
              <div className="flex flex-wrap items-center gap-4 mb-2">
                {getStatutBadge(projet.statut)}
                <span className="text-sm text-gray-600">
                  Responsable: <span className="font-medium">{projet.responsable}</span>
                </span>
              </div>
              {/* Dates clés */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                {projet.dateDebut && (
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>Début: {format(new Date(projet.dateDebut), "d MMM yyyy", { locale: fr })}</span>
                  </div>
                )}
                {projet.dateFinPrevue && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>Fin prévue: {format(new Date(projet.dateFinPrevue), "d MMM yyyy", { locale: fr })}</span>
                  </div>
                )}
              </div>
            </div>
            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                className="border-[#242f3a]/30"
                onClick={() => setIsProjetEditDialogOpen(true)}
              >
                <Edit className="mr-2 h-4 w-4" />
                Modifier le projet
              </Button>
              <Button
                size="sm"
                className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                onClick={() => {
                  setActiveTab("factures");
                  setEditingFacture(null);
                  setIsFactureDialogOpen(true);
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Ajouter facture
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="border-[#242f3a]/30"
                onClick={() => navigate("/fournisseurs")}
              >
                <Plus className="mr-2 h-4 w-4" />
                Ajouter fournisseur
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="border-[#242f3a]/30"
                onClick={() => {
                  setActiveTab("visites");
                  handlePlanifierVisite();
                }}
              >
                <Calendar className="mr-2 h-4 w-4" />
                Planifier visite
              </Button>
            </div>
          </div>

          {/* KPIs Header */}
          <div className="grid gap-4 md:grid-cols-3 mt-6">
            <Card className="border border-[#242f3a]/20 bg-white">
              <CardContent className="p-4">
                <p className="text-sm text-gray-600 mb-1">Budget</p>
                <p className="text-2xl font-bold text-gray-900">
                  {projet.budget.toLocaleString()} €
                </p>
              </CardContent>
            </Card>
            <Card className="border border-[#242f3a]/20 bg-white">
              <CardContent className="p-4">
                <p className="text-sm text-gray-600 mb-1">Dépensé</p>
                <p className="text-2xl font-bold text-gray-900">
                  {projet.depense.toLocaleString()} €
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {pourcentageBudget.toFixed(1)}% du budget
                </p>
              </CardContent>
            </Card>
            <Card className="border border-[#242f3a]/20 bg-white">
              <CardContent className="p-4">
                <p className="text-sm text-gray-600 mb-1">Reste à engager</p>
                <p className="text-2xl font-bold text-gray-900">
                  {projet.resteAEngager.toLocaleString()} €
                </p>
              </CardContent>
            </Card>
          </div>
        </BlurFade>

        {/* Tabs */}
        <BlurFade inView delay={0.1}>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="bg-white border-[#242f3a]/20">
              <TabsTrigger value="overview" className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]">
                Vue d'ensemble
              </TabsTrigger>
              <TabsTrigger value="budget" className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]">
                Budget / Dépenses
              </TabsTrigger>
              <TabsTrigger value="factures" className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]">
                Factures
              </TabsTrigger>
              <TabsTrigger value="fournisseurs" className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]">
                Fournisseurs
              </TabsTrigger>
              <TabsTrigger value="visites" className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]">
                Visites & déplacements
              </TabsTrigger>
              <TabsTrigger value="documents" className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]">
                Documents
              </TabsTrigger>
              <TabsTrigger value="journal" className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]">
                Journal
              </TabsTrigger>
            </TabsList>

            {/* Vue d'ensemble */}
            <TabsContent value="overview" className="space-y-6">
              {/* SECTION B - Timeline du chantier */}
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-gray-900">Timeline du chantier</CardTitle>
                      <CardDescription className="text-gray-600">
                        Avancement réel par rapport au planning prévu
                      </CardDescription>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsTimelineEditDialogOpen(true)}
                      className="border-[#242f3a]/30"
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Modifier
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const timeline = getTimelineByProjet(id || "");
                    const getEtapeLabel = (nom: EtapeTimeline["nom"]) => {
                      const labels: Record<EtapeTimeline["nom"], string> = {
                        démarrage: "Démarrage",
                        gros_œuvre: "Gros œuvre",
                        second_œuvre: "Second œuvre",
                        finitions: "Finitions",
                        livraison: "Livraison",
                      };
                      return labels[nom];
                    };
                    
                    return timeline.length > 0 ? (
                      <div className="space-y-4">
                        {timeline.map((etape, index) => {
                          const enRetard = isEtapeEnRetard(etape);
                          const getStatutBadge = () => {
                            switch (etape.statut) {
                              case "terminée":
                                return <Badge className="bg-green-100 text-green-700 border-green-300 text-xs">Terminée</Badge>;
                              case "en_cours":
                                return <Badge className="bg-blue-100 text-blue-700 border-blue-300 text-xs">En cours</Badge>;
                              case "en_retard":
                                return <Badge className="bg-red-100 text-red-700 border-red-300 text-xs">En retard</Badge>;
                              default:
                                return <Badge className="bg-gray-100 text-gray-700 border-gray-300 text-xs">Planifiée</Badge>;
                            }
                          };
                          
                          return (
                            <div key={etape.id} className="flex items-start gap-4 border-l-2 border-[#242f3a]/20 pl-4 relative">
                              <div className={`absolute -left-2 top-2 h-4 w-4 rounded-full border-2 ${
                                etape.statut === "terminée" ? "bg-green-500 border-green-600" :
                                etape.statut === "en_cours" ? "bg-blue-500 border-blue-600" :
                                etape.statut === "en_retard" ? "bg-red-500 border-red-600" :
                                "bg-gray-300 border-gray-400"
                              }`} />
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h4 className="font-semibold text-gray-900">{getEtapeLabel(etape.nom)}</h4>
                                  {getStatutBadge()}
                                  {enRetard && (
                                    <Badge className="bg-red-100 text-red-700 border-red-300 text-xs">
                                      <AlertCircle className="h-3 w-3 mr-1" />
                                      Retard
                                    </Badge>
                                  )}
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div>
                                    <p className="text-gray-600">Date prévue:</p>
                                    <p className="font-medium text-gray-900">
                                      {format(parseISO(etape.datePrevue), "d MMM yyyy", { locale: fr })}
                                    </p>
                                  </div>
                                  {etape.dateReelle ? (
                                    <div>
                                      <p className="text-gray-600">Date réelle:</p>
                                      <p className="font-medium text-gray-900">
                                        {format(parseISO(etape.dateReelle), "d MMM yyyy", { locale: fr })}
                                      </p>
                                    </div>
                                  ) : (
                                    <div>
                                      <p className="text-gray-600">Date réelle:</p>
                                      <p className="text-gray-400">Non définie</p>
                                    </div>
                                  )}
                                </div>
                                {etape.pourcentage !== undefined && etape.pourcentage > 0 && (
                                  <div className="mt-2">
                                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-[#bca627]"
                                        style={{ width: `${etape.pourcentage}%` }}
                                      />
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">{etape.pourcentage}% complété</p>
                                  </div>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditingEtape(etape);
                                  setIsTimelineEditDialogOpen(true);
                                }}
                                className="text-[#bca627] hover:text-[#bca627]/80"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <p>Aucune timeline disponible pour ce projet</p>
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>

              <div className="grid gap-6 md:grid-cols-2">
                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardHeader>
                    <CardTitle className="text-gray-900">KPIs principaux</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Budget vs Dépensé</p>
                      <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#bca627]"
                          style={{ width: `${Math.min(pourcentageBudget, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between mt-2 text-sm">
                        <span className="text-gray-600">Dépensé: {projet.depense.toLocaleString()} €</span>
                        <span className="text-gray-600">Budget: {projet.budget.toLocaleString()} €</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Chantiers</p>
                        <p className="text-2xl font-bold text-gray-900">{nbChantiers}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Factures</p>
                        <p className="text-2xl font-bold text-gray-900">{nbFactures}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardHeader>
                    <CardTitle className="text-gray-900">Prochains événements</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {tachesAVenir.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-2">Tâches à venir</p>
                        <div className="space-y-2">
                          {tachesAVenir.map((tache) => (
                            <div key={tache.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span className="text-sm text-gray-700">{tache.titre}</span>
                              <span className="text-xs text-gray-500">
                                {format(new Date(tache.echeance), "d MMM", { locale: fr })}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {visitesAVenir.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-2">Visites planifiées</p>
                        <div className="space-y-2">
                          {visitesAVenir.map((visite: Visite) => (
                            <div key={visite.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span className="text-sm text-gray-700">{visite.chantier}</span>
                              <span className="text-xs text-gray-500">
                                {format(new Date(visite.date), "d MMM", { locale: fr })} {visite.heure}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {facturesEcheanceProche.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-2">Factures à échéance</p>
                        <div className="space-y-2">
                          {facturesEcheanceProche.map((facture: FactureProjet) => (
                            <div key={facture.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span className="text-sm text-gray-700">{facture.numero}</span>
                              <span className="text-xs text-gray-500">
                                {facture.echeance && format(new Date(facture.echeance), "d MMM", { locale: fr })}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Chantiers & tâches */}
            <TabsContent value="chantiers" className="space-y-6">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <CardTitle className="text-gray-900">Chantiers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {projet.chantiers?.map((chantier: Chantier) => (
                      <div key={chantier.id} className="border border-[#242f3a]/20 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-gray-900">{chantier.nom}</h3>
                            <p className="text-sm text-gray-600">
                              Budget: {chantier.budget.toLocaleString()} € | Dépensé: {chantier.depense.toLocaleString()} €
                            </p>
                          </div>
                          {getStatutBadge(chantier.statut)}
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-700">Tâches</p>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAjouterTache(chantier.id)}
                              className="border-[#242f3a]/30"
                            >
                              <Plus className="mr-2 h-3 w-3" />
                              Ajouter une tâche
                            </Button>
                          </div>
                          {chantier.taches.length > 0 ? (
                            <div className="space-y-2">
                              {chantier.taches.map((tache) => (
                                <div
                                  key={tache.id}
                                  className="flex items-center justify-between p-2 bg-gray-50 rounded"
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-700">{tache.titre}</span>
                                    <Badge
                                      className={`text-xs ${
                                        tache.priorite === "haute"
                                          ? "bg-red-100 text-red-700"
                                          : tache.priorite === "moyenne"
                                          ? "bg-orange-100 text-orange-700"
                                          : "bg-blue-100 text-blue-700"
                                      }`}
                                    >
                                      {tache.priorite}
                                    </Badge>
                                  </div>
                                  <span className="text-xs text-gray-500">
                                    {format(new Date(tache.echeance), "d MMM yyyy", { locale: fr })}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500">Aucune tâche</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* SECTION C - Budget / Dépenses */}
            <TabsContent value="budget" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardHeader>
                    <CardTitle className="text-gray-900">Budget / Dépenses</CardTitle>
                    <CardDescription className="text-gray-600">
                      Comparaison du budget théorique et des dépenses réelles
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Budget prévu</span>
                        <span className="text-lg font-bold text-gray-900">{projet.budget.toLocaleString()} €</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Dépenses réelles</span>
                        <span className="text-lg font-bold text-[#bca627]">{projet.depense.toLocaleString()} €</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Reste à dépenser</span>
                        <span className="text-lg font-bold text-green-600">
                          {(projet.budget - projet.depense).toLocaleString()} €
                        </span>
                      </div>
                    </div>
                    <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#bca627]"
                        style={{ width: `${Math.min(pourcentageBudget, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 text-center">
                      {pourcentageBudget.toFixed(1)}% du budget utilisé
                    </p>
                  </CardContent>
                </Card>
                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardHeader>
                    <CardTitle className="text-gray-900">Graphique Budget vs Dépensé</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={[
                        { name: "Budget", value: projet.budget },
                        { name: "Dépensé", value: projet.depense },
                        { name: "Reste", value: projet.budget - projet.depense },
                      ]}>
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value: number) => `${value.toLocaleString()} €`} />
                        <Bar dataKey="value">
                          <Cell fill="#242f3a" />
                          <Cell fill="#bca627" />
                          <Cell fill="#22c55e" />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* SECTION D - Factures du projet */}
            <TabsContent value="factures" className="space-y-6">
              {/* Statistiques factures */}
              {(() => {
                const facturesProjet = factures.filter((f) => f.projetId === id);
                const montantTotal = facturesProjet.reduce((sum, f) => sum + f.montant, 0);
                const resteAPayer = facturesProjet
                  .filter((f) => f.statut === "à_payer" || f.statut === "en_retard")
                  .reduce((sum, f) => sum + f.montant, 0);
                const facturesEnRetard = facturesProjet.filter((f) => f.statut === "en_retard").length;
                const facturesAValider = facturesProjet.filter((f) => f.statut === "à_valider").length;
                
                return (
                  <>
                    <div className="grid gap-4 md:grid-cols-4">
                      <Card className="border border-[#242f3a]/20 bg-white">
                        <CardContent className="p-4">
                          <p className="text-sm text-gray-600 mb-1">Montant total</p>
                          <p className="text-xl font-bold text-gray-900">{montantTotal.toLocaleString()} €</p>
                        </CardContent>
                      </Card>
                      <Card className="border border-[#242f3a]/20 bg-white">
                        <CardContent className="p-4">
                          <p className="text-sm text-gray-600 mb-1">Reste à payer</p>
                          <p className="text-xl font-bold text-orange-600">{resteAPayer.toLocaleString()} €</p>
                        </CardContent>
                      </Card>
                      <Card className="border border-[#242f3a]/20 bg-white">
                        <CardContent className="p-4">
                          <p className="text-sm text-gray-600 mb-1">Factures en retard</p>
                          <p className="text-xl font-bold text-red-600">{facturesEnRetard}</p>
                        </CardContent>
                      </Card>
                      <Card className="border border-[#242f3a]/20 bg-white">
                        <CardContent className="p-4">
                          <p className="text-sm text-gray-600 mb-1">Factures à valider</p>
                          <p className="text-xl font-bold text-blue-600">{facturesAValider}</p>
                        </CardContent>
                      </Card>
                    </div>

                    <Card className="border border-[#242f3a]/20 bg-white">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-gray-900">Table des factures</CardTitle>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-[#242f3a]/30"
                            onClick={() => {
                              setEditingFacture(null);
                              setIsFactureDialogOpen(true);
                            }}
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Ajouter une facture
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {facturesProjet.length === 0 ? (
                          <div className="text-center py-8 text-gray-500">
                            <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                            <p>Aucune facture pour ce projet</p>
                          </div>
                        ) : (
                          <Table>
                            <TableHeader>
                              <TableRow className="border-[#242f3a]/20">
                                <TableHead>Numéro</TableHead>
                                <TableHead>Fournisseur</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Montant</TableHead>
                                <TableHead>Statut</TableHead>
                                <TableHead>Échéance</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {facturesProjet.map((facture) => (
                                <TableRow key={facture.id} className="border-[#242f3a]/20">
                                  <TableCell className="font-medium">{facture.numero}</TableCell>
                                  <TableCell>{facture.fournisseur}</TableCell>
                                  <TableCell>
                                    {format(parseISO(facture.date), "d MMM yyyy", { locale: fr })}
                                  </TableCell>
                                  <TableCell>{facture.montant.toLocaleString()} €</TableCell>
                                  <TableCell>
                                    <Badge
                                      className={`text-xs ${
                                        facture.statut === "payée"
                                          ? "bg-green-100 text-green-700"
                                          : facture.statut === "à_payer"
                                          ? "bg-orange-100 text-orange-700"
                                          : facture.statut === "en_retard"
                                          ? "bg-red-100 text-red-700"
                                          : "bg-blue-100 text-blue-700"
                                      }`}
                                    >
                                      {facture.statut.replace("_", " ")}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    {facture.echeance
                                      ? format(parseISO(facture.echeance), "d MMM yyyy", { locale: fr })
                                      : "-"}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                          setEditingFacture(facture);
                                          setIsFactureDialogOpen(true);
                                        }}
                                      >
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                          if (confirm("Êtes-vous sûr de vouloir supprimer cette facture ?")) {
                                            deleteFacture(facture.id);
                                          }
                                        }}
                                        className="text-red-600 hover:text-red-700"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        )}
                      </CardContent>
                    </Card>
                  </>
                );
              })()}
            </TabsContent>

            {/* SECTION E - Fournisseurs liés au projet */}
            <TabsContent value="fournisseurs" className="space-y-6">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-gray-900">Fournisseurs rattachés au projet</CardTitle>
                    <Button
                      size="sm"
                      className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                      onClick={() => navigate("/fournisseurs")}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter un fournisseur
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const fournisseursProjet = getFournisseursByProjet(id || "");
                    const facturesProjet = factures.filter((f) => f.projetId === id);
                    
                    return fournisseursProjet.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Users className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                        <p>Aucun fournisseur rattaché à ce projet</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {fournisseursProjet.map((fournisseur) => {
                          const facturesFournisseur = facturesProjet.filter((f) => f.fournisseur === fournisseur.nom);
                          const montantTotal = facturesFournisseur.reduce((sum, f) => sum + f.montant, 0);
                          
                          return (
                            <div
                              key={fournisseur.id}
                              className="border border-[#242f3a]/20 rounded-lg p-4 hover:bg-[#242f3a]/5 transition-colors cursor-pointer"
                              onClick={() => navigate(`/fournisseurs/${fournisseur.id}`)}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h3 className="font-semibold text-gray-900 mb-2">{fournisseur.nom}</h3>
                                  <div className="space-y-1 text-sm text-gray-600">
                                    {fournisseur.contact && <p>Contact: {fournisseur.contact}</p>}
                                    {fournisseur.email && <p>Email: {fournisseur.email}</p>}
                                    {fournisseur.telephone && <p>Téléphone: {fournisseur.telephone}</p>}
                                    {fournisseur.typesTravaux && fournisseur.typesTravaux.length > 0 && (
                                      <p>Types de travaux: {fournisseur.typesTravaux.join(", ")}</p>
                                    )}
                                    <p className="font-medium text-gray-900 mt-2">
                                      {facturesFournisseur.length} facture(s) | {montantTotal.toLocaleString()} €
                                    </p>
                                  </div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/fournisseurs/${fournisseur.id}`);
                                  }}
                                >
                                  Voir
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>
            </TabsContent>

            {/* SECTION F - Visites & déplacements */}
            <TabsContent value="visites" className="space-y-6">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-gray-900">Visites & déplacements</CardTitle>
                    <Button
                      onClick={() => {
                        setVisiteForm({
                          date: "",
                          heure: "",
                          chantier: "",
                          type: "inspection",
                          commentaire: "",
                        });
                        setIsVisiteDialogOpen(true);
                      }}
                      className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Planifier une visite
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const visitesProjet = visites.filter((v) => v.projetId === id);
                    const aujourdhui = new Date();
                    const visitesPassees = visitesProjet.filter((v) => parseISO(v.date) < aujourdhui);
                    const visitesFutures = visitesProjet.filter((v) => parseISO(v.date) >= aujourdhui);
                    
                    return visitesProjet.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                        <p>Aucune visite pour ce projet</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {visitesFutures.length > 0 && (
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-4">Visites futures</h3>
                            <div className="space-y-4">
                              {visitesFutures.map((visite) => (
                                <div
                                  key={visite.id}
                                  className="border border-[#242f3a]/20 rounded-lg p-4 hover:bg-[#242f3a]/5 transition-colors cursor-pointer"
                                  onClick={() => navigate(`/planning/${visite.id}`)}
                                >
                                  <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2 mb-2">
                                        <Calendar className="h-4 w-4 text-[#bca627]" />
                                        <span className="font-semibold text-gray-900">
                                          {format(parseISO(visite.date), "d MMM yyyy", { locale: fr })} à {visite.heure}
                                        </span>
                                        <Badge className="bg-blue-100 text-blue-700 text-xs">Planifiée</Badge>
                                      </div>
                                      <p className="text-sm font-medium text-gray-900 mb-1">{visite.titre}</p>
                                      <p className="text-sm text-gray-600 mb-1">
                                        <strong>Chantier:</strong> {visite.chantier}
                                      </p>
                                      <p className="text-sm text-gray-600 mb-1">
                                        <strong>Type:</strong> {visite.type}
                                      </p>
                                      <p className="text-sm text-gray-500">{visite.adresse}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          navigate(`/planning/${visite.id}`);
                                        }}
                                      >
                                        Voir
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          navigate(`/planning/${visite.id}`);
                                        }}
                                      >
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          if (confirm("Êtes-vous sûr de vouloir supprimer cette visite ?")) {
                                            deleteVisite(visite.id);
                                          }
                                        }}
                                        className="text-red-600 hover:text-red-700"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {visitesPassees.length > 0 && (
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-4">Visites passées</h3>
                            <div className="space-y-4">
                              {visitesPassees.map((visite) => (
                                <div
                                  key={visite.id}
                                  className="border border-[#242f3a]/20 rounded-lg p-4 hover:bg-[#242f3a]/5 transition-colors cursor-pointer"
                                  onClick={() => navigate(`/planning/${visite.id}`)}
                                >
                                  <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2 mb-2">
                                        <Calendar className="h-4 w-4 text-[#bca627]" />
                                        <span className="font-semibold text-gray-900">
                                          {format(parseISO(visite.date), "d MMM yyyy", { locale: fr })} à {visite.heure}
                                        </span>
                                        <Badge className="bg-gray-100 text-gray-700 text-xs">Passée</Badge>
                                      </div>
                                      <p className="text-sm font-medium text-gray-900 mb-1">{visite.titre}</p>
                                      <p className="text-sm text-gray-600 mb-1">
                                        <strong>Chantier:</strong> {visite.chantier}
                                      </p>
                                      {visite.compteRendu && (
                                        <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                                          {visite.compteRendu}
                                        </p>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          navigate(`/planning/${visite.id}`);
                                        }}
                                      >
                                        Voir
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          navigate(`/planning/${visite.id}`);
                                        }}
                                      >
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          if (confirm("Êtes-vous sûr de vouloir supprimer cette visite ?")) {
                                            deleteVisite(visite.id);
                                          }
                                        }}
                                        className="text-red-600 hover:text-red-700"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>
            </TabsContent>

            {/* SECTION G - Documents */}
            <TabsContent value="documents" className="space-y-6">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-gray-900">Documents</CardTitle>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-[#242f3a]/30"
                      onClick={() => {
                        toast.info("Fonctionnalité d'upload à venir");
                      }}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Uploader un document
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Devis */}
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-[#bca627]" />
                        Devis
                      </h3>
                      <div className="space-y-2">
                        <div className="border border-[#242f3a]/20 rounded-lg p-3 flex items-center justify-between hover:bg-[#242f3a]/5">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-[#bca627]" />
                            <div>
                              <p className="font-medium text-gray-900">Devis initial - {projet.nom}</p>
                              <p className="text-xs text-gray-500">Créé le {projet.dateDebut ? format(parseISO(projet.dateDebut), "d MMM yyyy", { locale: fr }) : "N/A"}</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            Télécharger
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Plans */}
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-[#bca627]" />
                        Plans
                      </h3>
                      <div className="space-y-2">
                        <div className="border border-[#242f3a]/20 rounded-lg p-3 flex items-center justify-between hover:bg-[#242f3a]/5">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-[#bca627]" />
                            <div>
                              <p className="font-medium text-gray-900">Plan architectural</p>
                              <p className="text-xs text-gray-500">PDF - 2.5 MB</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            Télécharger
                          </Button>
                        </div>
                        <div className="border border-[#242f3a]/20 rounded-lg p-3 flex items-center justify-between hover:bg-[#242f3a]/5">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-[#bca627]" />
                            <div>
                              <p className="font-medium text-gray-900">Plan technique</p>
                              <p className="text-xs text-gray-500">PDF - 1.8 MB</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            Télécharger
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Factures jointes */}
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-[#bca627]" />
                        Factures jointes
                      </h3>
                      <div className="space-y-2">
                        {factures
                          .filter((f) => f.projetId === id && f.pdfUrl)
                          .map((facture) => (
                            <div
                              key={facture.id}
                              className="border border-[#242f3a]/20 rounded-lg p-3 flex items-center justify-between hover:bg-[#242f3a]/5"
                            >
                              <div className="flex items-center gap-3">
                                <FileText className="h-5 w-5 text-[#bca627]" />
                                <div>
                                  <p className="font-medium text-gray-900">{facture.numero}</p>
                                  <p className="text-xs text-gray-500">
                                    {format(parseISO(facture.date), "d MMM yyyy", { locale: fr })} - {facture.montant.toLocaleString()} €
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button variant="ghost" size="sm" onClick={() => navigate(`/factures/${facture.id}`)}>
                                  Voir
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    if (confirm("Êtes-vous sûr de vouloir supprimer cette facture ?")) {
                                      deleteFacture(facture.id);
                                    }
                                  }}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        {factures.filter((f) => f.projetId === id && f.pdfUrl).length === 0 && (
                          <p className="text-sm text-gray-500">Aucune facture avec document joint</p>
                        )}
                      </div>
                    </div>

                    {/* Photos travaux */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-[#bca627]" />
                          Photos travaux
                        </h3>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-[#242f3a]/30"
                          onClick={() => setIsDocumentDialogOpen(true)}
                        >
                          <Upload className="mr-2 h-4 w-4" />
                          Ajouter une photo
                        </Button>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        {visites
                          .filter((v) => v.projetId === id && v.photos && v.photos.length > 0)
                          .flatMap((v) => v.photos || [])
                          .slice(0, 6)
                          .map((photo) => (
                            <div
                              key={photo.id}
                              className="border border-[#242f3a]/20 rounded-lg overflow-hidden hover:opacity-80 transition-opacity cursor-pointer relative group"
                            >
                              <img
                                src={photo.url}
                                alt={photo.nom}
                                className="w-full h-32 object-cover"
                              />
                              <div className="p-2">
                                <p className="text-xs font-medium text-gray-900 truncate">{photo.nom}</p>
                                <p className="text-xs text-gray-500">
                                  {format(parseISO(photo.date), "d MMM yyyy", { locale: fr })}
                                </p>
                              </div>
                              <Button
                                variant="destructive"
                                size="sm"
                                className="absolute top-2 right-2 h-6 w-6 p-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const visite = visites.find(v => v.photos?.some(p => p.id === photo.id));
                                  if (visite && confirm("Êtes-vous sûr de vouloir supprimer cette photo ?")) {
                                    const updatedPhotos = visite.photos?.filter(p => p.id !== photo.id) || [];
                                    updateVisite(visite.id, { photos: updatedPhotos });
                                  }
                                }}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        {visites.filter((v) => v.projetId === id && v.photos && v.photos.length > 0).length === 0 && (
                          <p className="text-sm text-gray-500 col-span-3">Aucune photo disponible</p>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Journal */}
            <TabsContent value="journal" className="space-y-6">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <CardTitle className="text-gray-900">Historique des événements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {projet.journal?.map((evenement: EvenementJournal) => (
                      <div
                        key={evenement.id}
                        className="flex gap-4 border-l-2 border-[#242f3a]/20 pl-4"
                      >
                        <div className="flex-shrink-0">
                          <div className="h-2 w-2 rounded-full bg-[#bca627] mt-2" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-600">
                            {format(new Date(evenement.date), "d MMM yyyy à HH:mm", { locale: fr })}
                          </p>
                          <p className="text-sm font-medium text-gray-900">{evenement.description}</p>
                          <p className="text-xs text-gray-500 mt-1">Par {evenement.auteur}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </BlurFade>

        {/* Dialog Planifier visite */}
        <Dialog open={isVisiteDialogOpen} onOpenChange={setIsVisiteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Planifier une visite</DialogTitle>
              <DialogDescription>
                Planifier une nouvelle visite pour ce projet
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Date</label>
                <Input
                  type="date"
                  value={visiteForm.date}
                  onChange={(e) => setVisiteForm({ ...visiteForm, date: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Heure</label>
                <Input
                  type="time"
                  value={visiteForm.heure}
                  onChange={(e) => setVisiteForm({ ...visiteForm, heure: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Chantier</label>
                <Select
                  value={visiteForm.chantier}
                  onValueChange={(value) => setVisiteForm({ ...visiteForm, chantier: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {projet.chantiers?.map((c: Chantier) => (
                      <SelectItem key={c.id} value={c.nom}>
                        {c.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Type</label>
                <Select
                  value={visiteForm.type}
                  onValueChange={(value: any) => setVisiteForm({ ...visiteForm, type: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inspection">Inspection</SelectItem>
                    <SelectItem value="suivi">Suivi</SelectItem>
                    <SelectItem value="réception">Réception</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Commentaire</label>
                <Textarea
                  value={visiteForm.commentaire}
                  onChange={(e) => setVisiteForm({ ...visiteForm, commentaire: e.target.value })}
                  className="mt-1"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsVisiteDialogOpen(false)}
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleSubmitVisite}
                  className="bg-gradient-to-r from-[#242f3a] to-[#bca627]"
                >
                  Planifier
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Dialog Ajouter tâche */}
        <Dialog open={isTacheDialogOpen} onOpenChange={setIsTacheDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ajouter une tâche</DialogTitle>
              <DialogDescription>
                Ajouter une nouvelle tâche au chantier
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Titre</label>
                <Input
                  value={tacheForm.titre}
                  onChange={(e) => setTacheForm({ ...tacheForm, titre: e.target.value })}
                  className="mt-1"
                  placeholder="Titre de la tâche"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Échéance</label>
                <Input
                  type="date"
                  value={tacheForm.echeance}
                  onChange={(e) => setTacheForm({ ...tacheForm, echeance: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Priorité</label>
                <Select
                  value={tacheForm.priorite}
                  onValueChange={(value: any) => setTacheForm({ ...tacheForm, priorite: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="haute">Haute</SelectItem>
                    <SelectItem value="moyenne">Moyenne</SelectItem>
                    <SelectItem value="basse">Basse</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsTacheDialogOpen(false)}
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleSubmitTache}
                  className="bg-gradient-to-r from-[#242f3a] to-[#bca627]"
                >
                  Ajouter
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Dialog Ajouter/Modifier Facture */}
        <Dialog open={isFactureDialogOpen} onOpenChange={setIsFactureDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingFacture ? "Modifier la facture" : "Ajouter une facture"}</DialogTitle>
              <DialogDescription>
                {editingFacture ? "Modifiez les informations de la facture" : "Remplissez les informations pour ajouter une nouvelle facture"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="numero">Numéro *</Label>
                      <Input
                        id="numero"
                        value={factureForm.numero}
                        onChange={(e) => setFactureForm({ ...factureForm, numero: e.target.value })}
                        className="bg-white border-[#242f3a]/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fournisseur">Fournisseur *</Label>
                      <Input
                        id="fournisseur"
                        value={factureForm.fournisseur}
                        onChange={(e) => setFactureForm({ ...factureForm, fournisseur: e.target.value })}
                        className="bg-white border-[#242f3a]/30"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="date">Date *</Label>
                      <Input
                        id="date"
                        type="date"
                        value={factureForm.date}
                        onChange={(e) => setFactureForm({ ...factureForm, date: e.target.value })}
                        className="bg-white border-[#242f3a]/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="montant">Montant (€) *</Label>
                      <Input
                        id="montant"
                        type="number"
                        value={factureForm.montant}
                        onChange={(e) => setFactureForm({ ...factureForm, montant: parseFloat(e.target.value) || 0 })}
                        className="bg-white border-[#242f3a]/30"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="echeance">Échéance</Label>
                      <Input
                        id="echeance"
                        type="date"
                        value={factureForm.echeance}
                        onChange={(e) => setFactureForm({ ...factureForm, echeance: e.target.value })}
                        className="bg-white border-[#242f3a]/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="statut">Statut *</Label>
                      <Select
                        value={factureForm.statut}
                        onValueChange={(value) => setFactureForm({ ...factureForm, statut: value as Facture["statut"] })}
                      >
                        <SelectTrigger className="bg-white border-[#242f3a]/30">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="à_valider">À valider</SelectItem>
                          <SelectItem value="à_payer">À payer</SelectItem>
                          <SelectItem value="payée">Payée</SelectItem>
                          <SelectItem value="en_retard">En retard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsFactureDialogOpen(false);
                        setEditingFacture(null);
                      }}
                      className="border-[#242f3a]/30"
                    >
                      Annuler
                    </Button>
                    <Button
                      onClick={() => {
                        if (!factureForm.numero || !factureForm.fournisseur || !factureForm.date || factureForm.montant <= 0) {
                          toast.error("Veuillez remplir tous les champs obligatoires");
                          return;
                        }
                        if (editingFacture) {
                          updateFacture(editingFacture.id, {
                            ...factureForm,
                            projet: projet.nom,
                            projetId: id || "",
                          });
                        } else {
                          addFacture({
                            id: crypto.randomUUID(),
                            ...factureForm,
                            projet: projet.nom,
                            projetId: id || "",
                          });
                        }
                        setIsFactureDialogOpen(false);
                        setEditingFacture(null);
                      }}
                      className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white"
                    >
                      {editingFacture ? "Enregistrer" : "Ajouter"}
                    </Button>
                  </div>
                </div>
          </DialogContent>
        </Dialog>

        {/* Dialog Modifier Timeline */}
        <Dialog open={isTimelineEditDialogOpen} onOpenChange={setIsTimelineEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingEtape ? "Modifier l'étape" : "Modifier la timeline"}</DialogTitle>
              <DialogDescription>
                {editingEtape ? "Modifiez les informations de l'étape" : "Modifiez les dates et statuts des étapes"}
              </DialogDescription>
            </DialogHeader>
            {editingEtape ? (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="datePrevue">Date prévue *</Label>
                    <Input
                      id="datePrevue"
                      type="date"
                      value={editingEtape.datePrevue}
                      onChange={(e) => {
                        setEditingEtape({ ...editingEtape, datePrevue: e.target.value });
                      }}
                      className="bg-white border-[#242f3a]/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateReelle">Date réelle</Label>
                    <Input
                      id="dateReelle"
                      type="date"
                      value={editingEtape.dateReelle || ""}
                      onChange={(e) => {
                        setEditingEtape({ ...editingEtape, dateReelle: e.target.value || undefined });
                      }}
                      className="bg-white border-[#242f3a]/30"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="statut">Statut *</Label>
                    <Select
                      value={editingEtape.statut}
                      onValueChange={(value) => {
                        setEditingEtape({ ...editingEtape, statut: value as EtapeTimeline["statut"] });
                      }}
                    >
                      <SelectTrigger className="bg-white border-[#242f3a]/30">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="planifiée">Planifiée</SelectItem>
                        <SelectItem value="en_cours">En cours</SelectItem>
                        <SelectItem value="terminée">Terminée</SelectItem>
                        <SelectItem value="en_retard">En retard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pourcentage">Pourcentage (%)</Label>
                    <Input
                      id="pourcentage"
                      type="number"
                      min="0"
                      max="100"
                      value={editingEtape.pourcentage || 0}
                      onChange={(e) => {
                        setEditingEtape({ ...editingEtape, pourcentage: parseInt(e.target.value) || 0 });
                      }}
                      className="bg-white border-[#242f3a]/30"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsTimelineEditDialogOpen(false);
                      setEditingEtape(null);
                    }}
                    className="border-[#242f3a]/30"
                  >
                    Annuler
                  </Button>
                  <Button
                    onClick={() => {
                      if (editingEtape && id) {
                        updateEtape(id, editingEtape.id, editingEtape);
                        setIsTimelineEditDialogOpen(false);
                        setEditingEtape(null);
                      }
                    }}
                    className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white"
                  >
                    Enregistrer
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 py-4">
                {getTimelineByProjet(id || "").map((etape) => {
                  const getEtapeLabel = (nom: EtapeTimeline["nom"]) => {
                    const labels: Record<EtapeTimeline["nom"], string> = {
                      démarrage: "Démarrage",
                      gros_œuvre: "Gros œuvre",
                      second_œuvre: "Second œuvre",
                      finitions: "Finitions",
                      livraison: "Livraison",
                    };
                    return labels[nom];
                  };
                  
                  return (
                    <div key={etape.id} className="border border-[#242f3a]/20 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">{getEtapeLabel(etape.nom)}</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Date prévue</Label>
                          <Input
                            type="date"
                            value={etape.datePrevue}
                            onChange={(e) => {
                              if (id) updateEtape(id, etape.id, { datePrevue: e.target.value });
                            }}
                            className="bg-white border-[#242f3a]/30"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Date réelle</Label>
                          <Input
                            type="date"
                            value={etape.dateReelle || ""}
                            onChange={(e) => {
                              if (id) updateEtape(id, etape.id, { dateReelle: e.target.value || undefined });
                            }}
                            className="bg-white border-[#242f3a]/30"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Statut</Label>
                          <Select
                            value={etape.statut}
                            onValueChange={(value) => {
                              if (id) updateEtape(id, etape.id, { statut: value as EtapeTimeline["statut"] });
                            }}
                          >
                            <SelectTrigger className="bg-white border-[#242f3a]/30">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="planifiée">Planifiée</SelectItem>
                              <SelectItem value="en_cours">En cours</SelectItem>
                              <SelectItem value="terminée">Terminée</SelectItem>
                              <SelectItem value="en_retard">En retard</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Pourcentage (%)</Label>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={etape.pourcentage || 0}
                            onChange={(e) => {
                              if (id) updateEtape(id, etape.id, { pourcentage: parseInt(e.target.value) || 0 });
                            }}
                            className="bg-white border-[#242f3a]/30"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsTimelineEditDialogOpen(false)}
                    className="border-[#242f3a]/30"
                  >
                    Fermer
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Dialog Modifier Projet */}
        <Dialog open={isProjetEditDialogOpen} onOpenChange={setIsProjetEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Modifier le projet</DialogTitle>
              <DialogDescription>
                Modifiez les informations du projet
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="nom">Nom du projet *</Label>
                    <Input
                      id="nom"
                      value={projetForm.nom}
                      onChange={(e) => setProjetForm({ ...projetForm, nom: e.target.value })}
                      className="bg-white border-[#242f3a]/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="adresse">Adresse</Label>
                    <Textarea
                      id="adresse"
                      value={projetForm.adresse}
                      onChange={(e) => setProjetForm({ ...projetForm, adresse: e.target.value })}
                      className="bg-white border-[#242f3a]/30"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="dateDebut">Date de début</Label>
                      <Input
                        id="dateDebut"
                        type="date"
                        value={projetForm.dateDebut}
                        onChange={(e) => setProjetForm({ ...projetForm, dateDebut: e.target.value })}
                        className="bg-white border-[#242f3a]/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dateFinPrevue">Date de fin prévue</Label>
                      <Input
                        id="dateFinPrevue"
                        type="date"
                        value={projetForm.dateFinPrevue}
                        onChange={(e) => setProjetForm({ ...projetForm, dateFinPrevue: e.target.value })}
                        className="bg-white border-[#242f3a]/30"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="statut">Statut</Label>
                      <Select
                        value={projetForm.statut}
                        onValueChange={(value) => setProjetForm({ ...projetForm, statut: value as any })}
                      >
                        <SelectTrigger className="bg-white border-[#242f3a]/30">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="planifié">Planifié</SelectItem>
                          <SelectItem value="en_cours">En cours</SelectItem>
                          <SelectItem value="en_retard">En retard</SelectItem>
                          <SelectItem value="en_pause">En pause</SelectItem>
                          <SelectItem value="terminé">Terminé</SelectItem>
                          <SelectItem value="archivé">Archivé</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="budget">Budget (€)</Label>
                      <Input
                        id="budget"
                        type="number"
                        value={projetForm.budget}
                        onChange={(e) => setProjetForm({ ...projetForm, budget: parseFloat(e.target.value) || 0 })}
                        className="bg-white border-[#242f3a]/30"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="responsable">Responsable *</Label>
                    <Input
                      id="responsable"
                      value={projetForm.responsable}
                      onChange={(e) => setProjetForm({ ...projetForm, responsable: e.target.value })}
                      className="bg-white border-[#242f3a]/30"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setIsProjetEditDialogOpen(false)}
                      className="border-[#242f3a]/30"
                    >
                      Annuler
                    </Button>
                    <Button
                      onClick={() => {
                        if (!projetForm.nom || !projetForm.responsable) {
                          toast.error("Veuillez remplir tous les champs obligatoires");
                          return;
                        }
                        if (id) {
                          updateProjet(id, projetForm);
                          setIsProjetEditDialogOpen(false);
                        }
                      }}
                      className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white"
                    >
                      Enregistrer
                    </Button>
                  </div>
                </div>
          </DialogContent>
        </Dialog>

        {/* Dialog Ajouter Document */}
        <Dialog open={isDocumentDialogOpen} onOpenChange={setIsDocumentDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Ajouter un document</DialogTitle>
              <DialogDescription>
                Téléchargez un document pour ce projet (devis, plan, photo, etc.)
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="document-type">Type de document</Label>
                <Select defaultValue="photo">
                  <SelectTrigger className="bg-white border-[#242f3a]/30">
                    <SelectValue placeholder="Sélectionner un type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="photo">Photo</SelectItem>
                    <SelectItem value="devis">Devis</SelectItem>
                    <SelectItem value="plan">Plan</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="document-file">Fichier</Label>
                <Input
                  id="document-file"
                  type="file"
                  accept="image/*,.pdf"
                  className="bg-white border-[#242f3a]/30"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      const file = e.target.files[0];
                      const fileUrl = URL.createObjectURL(file);
                      // Simuler l'ajout d'une photo à une visite ou document
                      toast.success("Document ajouté avec succès");
                      setIsDocumentDialogOpen(false);
                    }
                  }}
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsDocumentDialogOpen(false)}
                  className="border-[#242f3a]/30"
                >
                  Annuler
                </Button>
                <Button
                  className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white"
                  onClick={() => {
                    toast.info("Utilisez le sélecteur de fichier pour ajouter un document");
                  }}
                >
                  Ajouter
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default FicheProjet;

