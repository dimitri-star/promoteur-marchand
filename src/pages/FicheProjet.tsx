import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { format } from "date-fns";
import { fr } from "date-fns/locale/fr";
import { toast } from "sonner";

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
  const [activeTab, setActiveTab] = useState("overview");
  const [projet, setProjet] = useState(projetsData[id || "1"] || projetsData["1"]);

  // États pour les modals
  const [isVisiteDialogOpen, setIsVisiteDialogOpen] = useState(false);
  const [isTacheDialogOpen, setIsTacheDialogOpen] = useState(false);
  const [selectedChantier, setSelectedChantier] = useState<string>("");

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
    const nouvelleVisite: Visite = {
      id: crypto.randomUUID(),
      date: visiteForm.date,
      heure: visiteForm.heure,
      chantier: visiteForm.chantier,
      type: visiteForm.type,
      commentaire: visiteForm.commentaire,
      statut: "planifiée",
    };
    setProjet((prev: any) => ({
      ...prev,
      visites: [...prev.visites, nouvelleVisite],
    }));
    toast.success("Visite planifiée");
    setIsVisiteDialogOpen(false);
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
            <div>
              <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
                {projet.nom}
              </h1>
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <MapPin className="h-4 w-4" />
                <span>{projet.adresse}</span>
              </div>
              <div className="flex items-center gap-4">
                {getStatutBadge(projet.statut)}
                <span className="text-sm text-gray-600">
                  Responsable: <span className="font-medium">{projet.responsable}</span>
                </span>
              </div>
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
              <TabsTrigger value="chantiers" className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]">
                Chantiers & tâches
              </TabsTrigger>
              <TabsTrigger value="factures" className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]">
                Factures & documents
              </TabsTrigger>
              <TabsTrigger value="fournisseurs" className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]">
                Fournisseurs
              </TabsTrigger>
              <TabsTrigger value="visites" className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]">
                Visites & déplacements
              </TabsTrigger>
              <TabsTrigger value="journal" className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]">
                Journal
              </TabsTrigger>
            </TabsList>

            {/* Vue d'ensemble */}
            <TabsContent value="overview" className="space-y-6">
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

            {/* Factures & documents */}
            <TabsContent value="factures" className="space-y-6">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-gray-900">Factures</CardTitle>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-[#242f3a]/30"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Upload facture
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow className="border-[#242f3a]/20">
                        <TableHead>Numéro</TableHead>
                        <TableHead>Fournisseur</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Montant</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Échéance</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {projet.factures?.map((facture: FactureProjet) => (
                        <TableRow key={facture.id} className="border-[#242f3a]/20">
                          <TableCell className="font-medium">{facture.numero}</TableCell>
                          <TableCell>{facture.fournisseur}</TableCell>
                          <TableCell>
                            {format(new Date(facture.date), "d MMM yyyy", { locale: fr })}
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
                              ? format(new Date(facture.echeance), "d MMM yyyy", { locale: fr })
                              : "-"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Fournisseurs */}
            <TabsContent value="fournisseurs" className="space-y-6">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <CardTitle className="text-gray-900">Fournisseurs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {projet.fournisseurs?.map((fournisseur: Fournisseur) => (
                      <div
                        key={fournisseur.id}
                        className="border border-[#242f3a]/20 rounded-lg p-4"
                      >
                        <h3 className="font-semibold text-gray-900 mb-2">{fournisseur.nom}</h3>
                        <div className="space-y-1 text-sm text-gray-600">
                          <p>Contact: {fournisseur.contact}</p>
                          {fournisseur.email && <p>Email: {fournisseur.email}</p>}
                          {fournisseur.telephone && <p>Téléphone: {fournisseur.telephone}</p>}
                          <p>Types de travaux: {fournisseur.typesTravaux.join(", ")}</p>
                          <p>
                            {fournisseur.nbInterventions} intervention(s) |{" "}
                            {fournisseur.montantTotal.toLocaleString()} €
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Visites & déplacements */}
            <TabsContent value="visites" className="space-y-6">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-gray-900">Visites</CardTitle>
                    <Button
                      onClick={handlePlanifierVisite}
                      className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Planifier une visite
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {projet.visites?.map((visite: Visite) => (
                      <div
                        key={visite.id}
                        className="border border-[#242f3a]/20 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <Calendar className="h-4 w-4 text-[#bca627]" />
                              <span className="font-semibold text-gray-900">
                                {format(new Date(visite.date), "d MMM yyyy", { locale: fr })} à {visite.heure}
                              </span>
                              <Badge
                                className={`text-xs ${
                                  visite.statut === "passée"
                                    ? "bg-gray-100 text-gray-700"
                                    : "bg-blue-100 text-blue-700"
                                }`}
                              >
                                {visite.statut === "passée" ? "Passée" : "Planifiée"}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-700 mb-1">
                              <strong>Chantier:</strong> {visite.chantier}
                            </p>
                            <p className="text-sm text-gray-600 mb-1">
                              <strong>Type:</strong> {visite.type}
                            </p>
                            {visite.commentaire && (
                              <p className="text-sm text-gray-600 mt-2">{visite.commentaire}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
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
      </div>
    </DashboardLayout>
  );
};

export default FicheProjet;

