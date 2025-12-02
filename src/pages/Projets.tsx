import { useState, useMemo } from "react";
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
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DashboardLayout } from "@/components/DashboardLayout";
import { BlurFade } from "@/components/ui/blur-fade";
import {
  Plus,
  Search,
  Building2,
  Eye,
  Copy,
  Archive,
  MoreVertical,
  ArrowUpDown,
  X,
  Edit,
  Save,
  Users,
  FileText,
  Euro,
} from "lucide-react";
import { toast } from "sonner";
import { type Projet } from "@/data/projets";
import { useProjets } from "@/contexts/ProjetsContext";
import { useFactures } from "@/contexts/FacturesContext";
import { getFournisseursByProjet as getFournisseursByProjetFactures } from "@/data/factures";
import { getFournisseursByProjet } from "@/data/fournisseurs";
import { getEtapeActuelle, isEtapeEnRetard } from "@/data/timeline";

const Projets = () => {
  const navigate = useNavigate();
  const { projets, updateProjet, addProjet } = useProjets();
  const { factures } = useFactures();
  const [searchQuery, setSearchQuery] = useState("");
  const [statutFilter, setStatutFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  
  // États pour le dialog de création/édition
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProjet, setEditingProjet] = useState<Projet | null>(null);
  const [formData, setFormData] = useState({
    nom: "",
    ville: "",
    statut: "planifié" as Projet["statut"],
    budget: 0,
    depense: 0,
    responsable: "",
    type: "Maison" as Projet["type"],
    adresse: "",
  });
  
  // États pour les fournisseurs
  const [fournisseurs, setFournisseurs] = useState<Record<string, string[]>>({});

  // Calculer les statistiques pour chaque projet
  const projetsAvecStats = useMemo(() => {
    return projets.map((projet) => {
      const facturesProjet = factures.filter((f) => f.projetId === projet.id);
      const fournisseursProjet = getFournisseursByProjet(projet.id);
      const fournisseursFactures = getFournisseursByProjetFactures(projet.id, factures);
      const tousFournisseurs = Array.from(
        new Set([...fournisseursProjet.map((f) => f.nom), ...fournisseursFactures])
      );

      // Calculer le statut "en retard" selon les étapes du chantier
      const etapeActuelle = getEtapeActuelle(projet.id);
      const estEnRetard = etapeActuelle ? isEtapeEnRetard(etapeActuelle) : false;
      // Si le projet n'est pas déjà marqué comme "en_retard" mais qu'une étape est en retard, on le marque
      const statutFinal = estEnRetard && projet.statut !== "terminé" && projet.statut !== "archivé" 
        ? "en_retard" 
        : projet.statut;

      return {
        ...projet,
        statut: statutFinal, // Utiliser le statut calculé
        nombreFournisseurs: tousFournisseurs.length,
        nombreFactures: facturesProjet.length,
        totalFactures: facturesProjet.reduce((sum, f) => sum + f.montant, 0),
        facturesAPayer: facturesProjet
          .filter((f) => f.statut === "à_payer" || f.statut === "en_retard")
          .reduce((sum, f) => sum + f.montant, 0),
        facturesEnRetard: facturesProjet.filter((f) => f.statut === "en_retard").length,
        facturesAValider: facturesProjet.filter((f) => f.statut === "à_valider").length,
      };
    });
  }, [projets, factures]);

  // Filtrer les projets
  const filteredProjets = useMemo(() => {
    return projetsAvecStats.filter((projet) => {
      const matchesSearch =
        searchQuery === "" ||
        projet.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        projet.ville.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (projet.adresse &&
          projet.adresse.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatut = statutFilter === "all" || projet.statut === statutFilter;
      const matchesType = typeFilter === "all" || projet.type === typeFilter;

      return matchesSearch && matchesStatut && matchesType;
    });
  }, [projetsAvecStats, searchQuery, statutFilter, typeFilter]);

  const handleVoirDetail = (projet: Projet) => {
    navigate(`/projets/${projet.id}`);
  };

  const handleCreerProjet = () => {
    setEditingProjet(null);
    setFormData({
      nom: "",
      ville: "",
      statut: "planifié",
      budget: 0,
      depense: 0,
      responsable: "",
      type: "Maison",
      adresse: "",
    });
    setIsDialogOpen(true);
  };

  const handleEditProjet = (projet: Projet) => {
    setEditingProjet(projet);
    setFormData({
      nom: projet.nom,
      ville: projet.ville,
      statut: projet.statut,
      budget: projet.budget,
      depense: projet.depense,
      responsable: projet.responsable,
      type: projet.type,
      adresse: projet.adresse || "",
    });
    setIsDialogOpen(true);
  };

  const handleSaveProjet = () => {
    if (!formData.nom || !formData.ville || !formData.responsable) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    if (editingProjet) {
      updateProjet(editingProjet.id, formData);
      toast.success(`Projet "${formData.nom}" modifié avec succès`);
    } else {
      const nouveauProjet: Projet = {
        id: crypto.randomUUID(),
        ...formData,
        pourcentageRealise: formData.budget > 0 
          ? Math.round((formData.depense / formData.budget) * 100) 
          : 0,
      };
      addProjet(nouveauProjet);
      toast.success(`Projet "${formData.nom}" créé avec succès`);
    }
    setIsDialogOpen(false);
  };

  const handleChangeStatut = (projetId: string, nouveauStatut: Projet["statut"]) => {
    updateProjet(projetId, { statut: nouveauStatut });
    toast.success("Statut modifié avec succès");
  };

  const handleAddFournisseur = (projetId: string, fournisseur: string) => {
    if (!fournisseur.trim()) return;
    setFournisseurs((prev) => ({
      ...prev,
      [projetId]: [...(prev[projetId] || []), fournisseur.trim()],
    }));
    toast.success("Fournisseur ajouté");
  };

  const handleRemoveFournisseur = (projetId: string, index: number) => {
    setFournisseurs((prev) => ({
      ...prev,
      [projetId]: prev[projetId]?.filter((_, i) => i !== index) || [],
    }));
    toast.success("Fournisseur supprimé");
  };

  const getStatutSelect = (statut: Projet["statut"], projetId: string) => {
    const configs = {
      en_cours: {
        label: "En cours",
        className: "bg-green-100 text-green-700 border-green-300",
      },
      en_retard: {
        label: "En retard",
        className: "bg-red-100 text-red-700 border-red-300",
      },
      planifié: {
        label: "Planifié",
        className: "bg-blue-100 text-blue-700 border-blue-300",
      },
      terminé: {
        label: "Terminé",
        className: "bg-gray-100 text-gray-700 border-gray-300",
      },
      en_pause: {
        label: "En pause",
        className: "bg-orange-100 text-orange-700 border-orange-300",
      },
      archivé: {
        label: "Archivé",
        className: "bg-red-100 text-red-700 border-red-300",
      },
    };

    const config = configs[statut];
    return (
      <Select
        value={statut}
        onValueChange={(value) => {
          handleChangeStatut(projetId, value as Projet["statut"]);
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <SelectTrigger
          className={`${config.className} text-xs h-7 w-[120px] border-2 font-semibold hover:opacity-80 transition-opacity`}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent onClick={(e) => e.stopPropagation()}>
          <SelectItem value="en_cours">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              En cours
            </div>
          </SelectItem>
          <SelectItem value="en_retard">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              En retard
            </div>
          </SelectItem>
          <SelectItem value="planifié">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              Planifié
            </div>
          </SelectItem>
          <SelectItem value="terminé">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-gray-500"></div>
              Terminé
            </div>
          </SelectItem>
          <SelectItem value="en_pause">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-orange-500"></div>
              En pause
            </div>
          </SelectItem>
          <SelectItem value="archivé">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              Archivé
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
    );
  };

  const getProgressColor = (pourcentage: number) => {
    if (pourcentage >= 75) return "bg-green-500";
    if (pourcentage >= 50) return "bg-blue-500";
    if (pourcentage >= 25) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      Maison: "Maison",
      Immeuble: "Immeuble",
      Rénovation: "Rénovation",
      Commercial: "Commercial",
      Mixte: "Mixte",
      résidentiel: "Résidentiel",
      commercial: "Commercial",
      mixte: "Mixte",
    };
    return types[type] || type;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-gray-900">
        {/* Header */}
        <BlurFade inView>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
                Projets
              </h1>
              <p className="text-sm text-gray-600">
                Gérez tous vos projets immobiliers
              </p>
            </div>
            <Button
              onClick={handleCreerProjet}
              className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
            >
              <Plus className="mr-2 h-4 w-4" />
              Créer un projet
            </Button>
          </div>
        </BlurFade>

        {/* Filtres */}
        <BlurFade inView delay={0.1}>
          <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
            <CardContent className="p-4 space-y-4">
              {/* Barre de recherche */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par nom ou adresse..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white border-[#242f3a]/30 text-gray-900 placeholder:text-gray-400 focus:border-[#242f3a]"
                />
              </div>

              {/* Filtres */}
              <div className="flex flex-wrap gap-3">
                <Select value={statutFilter} onValueChange={setStatutFilter}>
                  <SelectTrigger className="w-full sm:w-[160px] bg-white border-[#242f3a]/30 text-gray-900">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="en_cours">En cours</SelectItem>
                    <SelectItem value="en_retard">En retard</SelectItem>
                    <SelectItem value="planifié">Planifié</SelectItem>
                    <SelectItem value="terminé">Terminé</SelectItem>
                    <SelectItem value="en_pause">En pause</SelectItem>
                    <SelectItem value="archivé">Archivé</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full sm:w-[160px] bg-white border-[#242f3a]/30 text-gray-900">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les types</SelectItem>
                    <SelectItem value="Maison">Maison</SelectItem>
                    <SelectItem value="Immeuble">Immeuble</SelectItem>
                    <SelectItem value="Rénovation">Rénovation</SelectItem>
                    <SelectItem value="Commercial">Commercial</SelectItem>
                    <SelectItem value="Mixte">Mixte</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Tags de filtres actifs */}
              {(statutFilter !== "all" || typeFilter !== "all") && (
                <div className="flex flex-wrap gap-2">
                  {statutFilter !== "all" && (
                    <Badge
                      variant="outline"
                      className="bg-[#242f3a]/10 text-[#242f3a] border-[#242f3a]/30 cursor-pointer hover:bg-[#242f3a]/20"
                      onClick={() => setStatutFilter("all")}
                    >
                      Statut: {statutFilter}
                      <X className="ml-1 h-3 w-3" />
                    </Badge>
                  )}
                  {typeFilter !== "all" && (
                    <Badge
                      variant="outline"
                      className="bg-[#242f3a]/10 text-[#242f3a] border-[#242f3a]/30 cursor-pointer hover:bg-[#242f3a]/20"
                      onClick={() => setTypeFilter("all")}
                    >
                      Type: {typeFilter}
                      <X className="ml-1 h-3 w-3" />
                    </Badge>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </BlurFade>

        {/* Tableau des projets */}
        <BlurFade inView delay={0.2}>
          <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
            <CardHeader>
              <CardTitle className="text-gray-900">
                Liste des projets ({filteredProjets.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredProjets.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Building2 className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                  <p>Aucun projet trouvé</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-[#242f3a]/20">
                        <TableHead className="font-semibold text-gray-900">Nom du projet</TableHead>
                        <TableHead className="font-semibold text-gray-900">Type</TableHead>
                        <TableHead className="font-semibold text-gray-900">Avancement (%)</TableHead>
                        <TableHead className="font-semibold text-gray-900">Nombre de fournisseurs</TableHead>
                        <TableHead className="font-semibold text-gray-900">Factures associées</TableHead>
                        <TableHead className="font-semibold text-gray-900">Budget / Dépenses</TableHead>
                        <TableHead className="font-semibold text-gray-900">Statut</TableHead>
                        <TableHead className="text-right font-semibold text-gray-900">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProjets.map((projet) => (
                        <TableRow
                          key={projet.id}
                          className="border-[#242f3a]/20 hover:bg-[#242f3a]/5 cursor-pointer"
                          onClick={() => handleVoirDetail(projet)}
                        >
                          <TableCell className="font-semibold text-gray-900">
                            {projet.nom}
                          </TableCell>
                          <TableCell className="text-gray-700">
                            <Badge variant="outline" className="bg-[#242f3a]/5 text-[#242f3a] border-[#242f3a]/30">
                              {getTypeLabel(projet.type)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden min-w-[60px]">
                                <div
                                  className={`h-full ${getProgressColor(
                                    projet.pourcentageRealise
                                  )}`}
                                  style={{
                                    width: `${projet.pourcentageRealise}%`,
                                  }}
                                />
                              </div>
                              <span className="text-sm font-medium text-gray-700 min-w-[3rem]">
                                {projet.pourcentageRealise}%
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-gray-700">
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4 text-[#bca627]" />
                              <span className="font-medium">{projet.nombreFournisseurs || 0}</span>
                            </div>
                          </TableCell>
                            <TableCell className="text-gray-700">
                              <div className="flex flex-col gap-1">
                                <span className="text-sm font-medium">{projet.nombreFactures || 0}</span>
                                {projet.facturesAValider > 0 && (
                                  <Badge className="bg-blue-100 text-blue-700 border-blue-300 text-xs w-fit">
                                    {projet.facturesAValider} à valider
                                  </Badge>
                                )}
                                {projet.facturesEnRetard > 0 && (
                                  <Badge className="bg-red-100 text-red-700 border-red-300 text-xs w-fit">
                                    {projet.facturesEnRetard} en retard
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-gray-700">
                              <div className="flex flex-col gap-1">
                                <div className="text-sm">
                                  <span className="font-semibold">{projet.budget.toLocaleString()} €</span>
                                  <span className="text-gray-500"> / {projet.depense.toLocaleString()} €</span>
                                </div>
                                <div className="text-xs text-gray-500">
                                  Reste: {(projet.budget - projet.depense).toLocaleString()} €
                                </div>
                              </div>
                            </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            {getStatutSelect(projet.statut, projet.id)}
                          </TableCell>
                          <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleVoirDetail(projet);
                                }}
                                className="h-8 w-8 p-0"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditProjet(projet);
                                }}
                                className="h-8 w-8 p-0"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </BlurFade>

        {/* Dialog de création/édition de projet */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProjet ? "Modifier le projet" : "Créer un nouveau projet"}
              </DialogTitle>
              <DialogDescription>
                {editingProjet
                  ? "Modifiez les informations du projet"
                  : "Remplissez les informations pour créer un nouveau projet"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nom">Nom du projet *</Label>
                  <Input
                    id="nom"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    placeholder="Résidence Les Jardins"
                    className="bg-white border-[#242f3a]/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ville">Ville *</Label>
                  <Input
                    id="ville"
                    value={formData.ville}
                    onChange={(e) => setFormData({ ...formData, ville: e.target.value })}
                    placeholder="Paris"
                    className="bg-white border-[#242f3a]/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="statut">Statut</Label>
                  <Select
                    value={formData.statut}
                    onValueChange={(value) =>
                      setFormData({ ...formData, statut: value as Projet["statut"] })
                    }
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
                  <Label htmlFor="type">Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) =>
                      setFormData({ ...formData, type: value as Projet["type"] })
                    }
                  >
                    <SelectTrigger className="bg-white border-[#242f3a]/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Maison">Maison</SelectItem>
                      <SelectItem value="Immeuble">Immeuble</SelectItem>
                      <SelectItem value="Rénovation">Rénovation</SelectItem>
                      <SelectItem value="Commercial">Commercial</SelectItem>
                      <SelectItem value="Mixte">Mixte</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="adresse">Adresse</Label>
                <Textarea
                  id="adresse"
                  value={formData.adresse}
                  onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                  placeholder="15 Rue de la Paix, 75001 Paris"
                  className="bg-white border-[#242f3a]/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="budget">Budget (€)</Label>
                  <Input
                    id="budget"
                    type="number"
                    value={formData.budget}
                    onChange={(e) =>
                      setFormData({ ...formData, budget: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="2500000"
                    className="bg-white border-[#242f3a]/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="depense">Dépensé (€)</Label>
                  <Input
                    id="depense"
                    type="number"
                    value={formData.depense}
                    onChange={(e) =>
                      setFormData({ ...formData, depense: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="1875000"
                    className="bg-white border-[#242f3a]/30"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="responsable">Responsable *</Label>
                <Input
                  id="responsable"
                  value={formData.responsable}
                  onChange={(e) => setFormData({ ...formData, responsable: e.target.value })}
                  placeholder="Jean Dupont"
                  className="bg-white border-[#242f3a]/30"
                />
              </div>

              {/* Gestion des fournisseurs */}
              {editingProjet && (
                <div className="space-y-2 border-t pt-4">
                  <Label>Fournisseurs</Label>
                  <div className="space-y-2">
                    {(fournisseurs[editingProjet.id] || []).map((fournisseur, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 p-2 bg-gray-50 rounded border border-[#242f3a]/20"
                      >
                        <span className="flex-1 text-sm">{fournisseur}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveFournisseur(editingProjet.id, index)}
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <Input
                        placeholder="Nom du fournisseur"
                        className="flex-1 bg-white border-[#242f3a]/30"
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && e.currentTarget.value) {
                            handleAddFournisseur(editingProjet.id, e.currentTarget.value);
                            e.currentTarget.value = "";
                          }
                        }}
                      />
                      <Button
                        type="button"
                        onClick={(e) => {
                          const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                          if (input?.value) {
                            handleAddFournisseur(editingProjet.id, input.value);
                            input.value = "";
                          }
                        }}
                        className="bg-[#242f3a] hover:bg-[#242f3a]/90 text-white"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                className="border-[#242f3a]/30"
              >
                Annuler
              </Button>
              <Button
                onClick={handleSaveProjet}
                className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white"
              >
                <Save className="mr-2 h-4 w-4" />
                {editingProjet ? "Enregistrer" : "Créer"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Projets;
