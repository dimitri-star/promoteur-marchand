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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
} from "lucide-react";
import { toast } from "sonner";

interface Projet {
  id: string;
  nom: string;
  ville: string;
  statut: "en_cours" | "planifié" | "terminé" | "en_pause" | "archivé";
  budget: number;
  depense: number;
  pourcentageRealise: number;
  responsable: string;
  type: "résidentiel" | "commercial" | "mixte";
  adresse?: string;
}

// Données initiales
const projetsInitiaux: Projet[] = [
  {
    id: "1",
    nom: "Résidence Les Jardins",
    ville: "Paris",
    statut: "en_cours",
    budget: 2500000,
    depense: 1875000,
    pourcentageRealise: 75,
    responsable: "Jean Dupont",
    type: "résidentiel",
    adresse: "15 Rue de la Paix, 75001 Paris",
  },
  {
    id: "2",
    nom: "Immeuble Le Panorama",
    ville: "Lyon",
    statut: "planifié",
    budget: 1800000,
    depense: 360000,
    pourcentageRealise: 20,
    responsable: "Marie Martin",
    type: "résidentiel",
    adresse: "42 Avenue des Champs, 69001 Lyon",
  },
  {
    id: "3",
    nom: "Centre Commercial Les Halles",
    ville: "Marseille",
    statut: "en_cours",
    budget: 5000000,
    depense: 3250000,
    pourcentageRealise: 65,
    responsable: "Pierre Bernard",
    type: "commercial",
    adresse: "8 Boulevard du Port, 13001 Marseille",
  },
  {
    id: "4",
    nom: "Résidence Le Parc",
    ville: "Paris",
    statut: "en_pause",
    budget: 1200000,
    depense: 480000,
    pourcentageRealise: 40,
    responsable: "Sophie Leroy",
    type: "résidentiel",
    adresse: "25 Avenue du Parc, 75016 Paris",
  },
  {
    id: "5",
    nom: "Complexe Mixte Les Terrasses",
    ville: "Toulouse",
    statut: "planifié",
    budget: 3200000,
    depense: 0,
    pourcentageRealise: 0,
    responsable: "Luc Moreau",
    type: "mixte",
    adresse: "12 Rue de la République, 31000 Toulouse",
  },
  {
    id: "6",
    nom: "Résidence Les Oliviers",
    ville: "Nice",
    statut: "terminé",
    budget: 950000,
    depense: 950000,
    pourcentageRealise: 100,
    responsable: "Anne Petit",
    type: "résidentiel",
    adresse: "30 Promenade des Anglais, 06000 Nice",
  },
  {
    id: "7",
    nom: "Bureaux Le Business Center",
    ville: "Paris",
    statut: "en_cours",
    budget: 4200000,
    depense: 2520000,
    pourcentageRealise: 60,
    responsable: "Jean Dupont",
    type: "commercial",
    adresse: "50 Avenue des Champs-Élysées, 75008 Paris",
  },
  {
    id: "8",
    nom: "Résidence Les Pins",
    ville: "Bordeaux",
    statut: "planifié",
    budget: 1500000,
    depense: 150000,
    pourcentageRealise: 10,
    responsable: "Claude Dubois",
    type: "résidentiel",
    adresse: "18 Quai des Chartrons, 33000 Bordeaux",
  },
];

const Projets = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [statutFilter, setStatutFilter] = useState<string>("all");
  const [villeFilter, setVilleFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [responsableFilter, setResponsableFilter] = useState<string>("all");
  const [projets, setProjets] = useState<Projet[]>(projetsInitiaux);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Projet | null;
    direction: "asc" | "desc";
  }>({ key: null, direction: "asc" });

  // Extraire les valeurs uniques pour les filtres
  const villes = useMemo(() => {
    return Array.from(new Set(projets.map((p) => p.ville))).sort();
  }, [projets]);

  const responsables = useMemo(() => {
    return Array.from(new Set(projets.map((p) => p.responsable))).sort();
  }, [projets]);

  // Filtrer et trier les projets
  const filteredProjets = useMemo(() => {
    let filtered = projets.filter((projet) => {
      // Filtre de recherche
      const matchesSearch =
        searchQuery === "" ||
        projet.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        projet.ville.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (projet.adresse &&
          projet.adresse.toLowerCase().includes(searchQuery.toLowerCase()));

      // Filtres
      const matchesStatut = statutFilter === "all" || projet.statut === statutFilter;
      const matchesVille = villeFilter === "all" || projet.ville === villeFilter;
      const matchesType = typeFilter === "all" || projet.type === typeFilter;
      const matchesResponsable =
        responsableFilter === "all" || projet.responsable === responsableFilter;

      return (
        matchesSearch &&
        matchesStatut &&
        matchesVille &&
        matchesType &&
        matchesResponsable
      );
    });

    // Tri
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key!];
        const bValue = b[sortConfig.key!];

        if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [projets, searchQuery, statutFilter, villeFilter, typeFilter, responsableFilter, sortConfig]);

  const handleSort = (key: keyof Projet) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handleVoirDetail = (projet: Projet) => {
    navigate(`/projets/${projet.id}`);
  };

  const handleDupliquer = (projet: Projet) => {
    const nouveauProjet: Projet = {
      ...projet,
      id: crypto.randomUUID(),
      nom: `${projet.nom} (Copie)`,
      statut: "planifié",
      depense: 0,
      pourcentageRealise: 0,
    };
    setProjets((prev) => [...prev, nouveauProjet]);
    toast.success(`Projet "${projet.nom}" dupliqué`);
  };

  const handleArchiver = (projet: Projet) => {
    setProjets((prev) =>
      prev.map((p) =>
        p.id === projet.id ? { ...p, statut: "archivé" as const } : p
      )
    );
    toast.success(`Projet "${projet.nom}" archivé`);
  };

  const handleCreerProjet = () => {
    toast.info("Création d'un nouveau projet...");
    // TODO: Ouvrir un formulaire de création
    console.log("Créer un projet");
  };

  const getStatutBadge = (statut: Projet["statut"]) => {
    const configs = {
      en_cours: {
        label: "En cours",
        className: "bg-green-100 text-green-700 border-green-300",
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
      <Badge className={`${config.className} text-xs`}>{config.label}</Badge>
    );
  };

  const getProgressColor = (pourcentage: number) => {
    if (pourcentage >= 75) return "bg-green-500";
    if (pourcentage >= 50) return "bg-blue-500";
    if (pourcentage >= 25) return "bg-yellow-500";
    return "bg-red-500";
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

        {/* Filtres et recherche */}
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
                    <SelectItem value="planifié">Planifié</SelectItem>
                    <SelectItem value="terminé">Terminé</SelectItem>
                    <SelectItem value="en_pause">En pause</SelectItem>
                    <SelectItem value="archivé">Archivé</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={villeFilter} onValueChange={setVilleFilter}>
                  <SelectTrigger className="w-full sm:w-[160px] bg-white border-[#242f3a]/30 text-gray-900">
                    <SelectValue placeholder="Ville" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les villes</SelectItem>
                    {villes.map((ville) => (
                      <SelectItem key={ville} value={ville}>
                        {ville}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full sm:w-[160px] bg-white border-[#242f3a]/30 text-gray-900">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les types</SelectItem>
                    <SelectItem value="résidentiel">Résidentiel</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="mixte">Mixte</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={responsableFilter}
                  onValueChange={setResponsableFilter}
                >
                  <SelectTrigger className="w-full sm:w-[160px] bg-white border-[#242f3a]/30 text-gray-900">
                    <SelectValue placeholder="Responsable" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les responsables</SelectItem>
                    {responsables.map((responsable) => (
                      <SelectItem key={responsable} value={responsable}>
                        {responsable}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Tags de filtres actifs */}
              {(statutFilter !== "all" ||
                villeFilter !== "all" ||
                typeFilter !== "all" ||
                responsableFilter !== "all") && (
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
                  {villeFilter !== "all" && (
                    <Badge
                      variant="outline"
                      className="bg-[#242f3a]/10 text-[#242f3a] border-[#242f3a]/30 cursor-pointer hover:bg-[#242f3a]/20"
                      onClick={() => setVilleFilter("all")}
                    >
                      Ville: {villeFilter}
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
                  {responsableFilter !== "all" && (
                    <Badge
                      variant="outline"
                      className="bg-[#242f3a]/10 text-[#242f3a] border-[#242f3a]/30 cursor-pointer hover:bg-[#242f3a]/20"
                      onClick={() => setResponsableFilter("all")}
                    >
                      Responsable: {responsableFilter}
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
                        <TableHead
                          className="cursor-pointer hover:bg-[#242f3a]/5"
                          onClick={() => handleSort("nom")}
                        >
                          <div className="flex items-center gap-2">
                            Nom
                            <ArrowUpDown className="h-4 w-4 text-gray-400" />
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-[#242f3a]/5"
                          onClick={() => handleSort("ville")}
                        >
                          <div className="flex items-center gap-2">
                            Ville
                            <ArrowUpDown className="h-4 w-4 text-gray-400" />
                          </div>
                        </TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-[#242f3a]/5"
                          onClick={() => handleSort("budget")}
                        >
                          <div className="flex items-center gap-2">
                            Budget
                            <ArrowUpDown className="h-4 w-4 text-gray-400" />
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-[#242f3a]/5"
                          onClick={() => handleSort("depense")}
                        >
                          <div className="flex items-center gap-2">
                            Dépensé
                            <ArrowUpDown className="h-4 w-4 text-gray-400" />
                          </div>
                        </TableHead>
                        <TableHead>% réalisé</TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-[#242f3a]/5"
                          onClick={() => handleSort("responsable")}
                        >
                          <div className="flex items-center gap-2">
                            Responsable
                            <ArrowUpDown className="h-4 w-4 text-gray-400" />
                          </div>
                        </TableHead>
                        <TableHead className="text-right">Actions</TableHead>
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
                            {projet.ville}
                          </TableCell>
                          <TableCell>{getStatutBadge(projet.statut)}</TableCell>
                          <TableCell className="font-medium text-gray-900">
                            {projet.budget.toLocaleString()} €
                          </TableCell>
                          <TableCell className="text-gray-700">
                            {projet.depense.toLocaleString()} €
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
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
                            {projet.responsable}
                          </TableCell>
                          <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleVoirDetail(projet);
                                  }}
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  Voir le détail
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDupliquer(projet);
                                  }}
                                >
                                  <Copy className="mr-2 h-4 w-4" />
                                  Dupliquer
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleArchiver(projet);
                                  }}
                                  className="text-red-600"
                                >
                                  <Archive className="mr-2 h-4 w-4" />
                                  Archiver
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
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
      </div>
    </DashboardLayout>
  );
};

export default Projets;

