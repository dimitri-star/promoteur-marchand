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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { DashboardLayout } from "@/components/DashboardLayout";
import { BlurFade } from "@/components/ui/blur-fade";
import {
  Plus,
  Upload,
  FileText,
  Building2,
  Calendar,
  Euro,
  ArrowUpDown,
  Edit,
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale/fr";
import { toast } from "sonner";

interface Facture {
  id: string;
  numero: string;
  projet: string;
  chantier?: string;
  fournisseur: string;
  date: string;
  montant: number;
  statut: "à_valider" | "à_payer" | "payée" | "en_retard";
  echeance?: string;
  pdfUrl?: string;
}

// Données de démonstration
const facturesInitiales: Facture[] = [
  {
    id: "1",
    numero: "FAC-2024-001",
    projet: "Résidence Les Jardins",
    chantier: "Chantier A - Appartements",
    fournisseur: "BTP Construction",
    date: "2024-01-15",
    montant: 12500,
    statut: "à_valider",
    echeance: "2024-01-20",
  },
  {
    id: "2",
    numero: "FAC-2024-002",
    projet: "Résidence Les Jardins",
    chantier: "Chantier B - Parking",
    fournisseur: "Électricité Pro",
    date: "2024-01-18",
    montant: 8500,
    statut: "à_payer",
    echeance: "2024-01-22",
  },
  {
    id: "3",
    numero: "FAC-2024-003",
    projet: "Immeuble Le Panorama",
    chantier: "Chantier C - Façades",
    fournisseur: "Isolation Plus",
    date: "2024-01-20",
    montant: 18900,
    statut: "à_valider",
    echeance: "2024-01-25",
  },
  {
    id: "4",
    numero: "FAC-2024-004",
    projet: "Résidence Les Jardins",
    chantier: "Chantier A - Appartements",
    fournisseur: "Plomberie Express",
    date: "2024-01-10",
    montant: 5200,
    statut: "en_retard",
    echeance: "2024-01-15",
  },
  {
    id: "5",
    numero: "FAC-2024-005",
    projet: "Centre Commercial Les Halles",
    fournisseur: "BTP Construction",
    date: "2024-01-12",
    montant: 32000,
    statut: "payée",
    echeance: "2024-01-18",
  },
  {
    id: "6",
    numero: "FAC-2024-006",
    projet: "Résidence Le Parc",
    fournisseur: "Électricité Pro",
    date: "2024-01-22",
    montant: 12000,
    statut: "à_payer",
    echeance: "2024-01-28",
  },
  {
    id: "7",
    numero: "FAC-2024-007",
    projet: "Immeuble Le Panorama",
    fournisseur: "Isolation Plus",
    date: "2024-01-19",
    montant: 15000,
    statut: "à_valider",
  },
  {
    id: "8",
    numero: "FAC-2024-008",
    projet: "Résidence Les Jardins",
    fournisseur: "BTP Construction",
    date: "2024-01-08",
    montant: 28000,
    statut: "payée",
  },
];

const Factures = () => {
  const [factures, setFactures] = useState<Facture[]>(facturesInitiales);
  const [statutFilter, setStatutFilter] = useState<string>("all");
  const [projetFilter, setProjetFilter] = useState<string>("all");
  const [fournisseurFilter, setFournisseurFilter] = useState<string>("all");
  const [periodeFilter, setPeriodeFilter] = useState<string>("all");
  const [selectedFacture, setSelectedFacture] = useState<Facture | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Facture | null;
    direction: "asc" | "desc";
  }>({ key: null, direction: "asc" });

  // Extraire les valeurs uniques
  const projets = useMemo(() => {
    return Array.from(new Set(factures.map((f) => f.projet))).sort();
  }, [factures]);

  const fournisseurs = useMemo(() => {
    return Array.from(new Set(factures.map((f) => f.fournisseur))).sort();
  }, [factures]);

  // Filtrer et trier les factures
  const filteredFactures = useMemo(() => {
    let filtered = factures.filter((facture) => {
      const matchesStatut = statutFilter === "all" || facture.statut === statutFilter;
      const matchesProjet = projetFilter === "all" || facture.projet === projetFilter;
      const matchesFournisseur =
        fournisseurFilter === "all" || facture.fournisseur === fournisseurFilter;

      // Filtre période
      let matchesPeriode = true;
      if (periodeFilter !== "all") {
        const dateFacture = new Date(facture.date);
        const aujourdhui = new Date();
        const debutMois = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), 1);
        const finMois = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth() + 1, 0);

        switch (periodeFilter) {
          case "mois":
            matchesPeriode = dateFacture >= debutMois && dateFacture <= finMois;
            break;
          case "trimestre":
            const trimestre = Math.floor(aujourdhui.getMonth() / 3);
            const debutTrimestre = new Date(aujourdhui.getFullYear(), trimestre * 3, 1);
            const finTrimestre = new Date(aujourdhui.getFullYear(), (trimestre + 1) * 3, 0);
            matchesPeriode = dateFacture >= debutTrimestre && dateFacture <= finTrimestre;
            break;
          case "annee":
            matchesPeriode = dateFacture.getFullYear() === aujourdhui.getFullYear();
            break;
        }
      }

      return matchesStatut && matchesProjet && matchesFournisseur && matchesPeriode;
    });

    // Priorité visuelle : à valider et à payer en premier
    filtered.sort((a, b) => {
      const priorityOrder: Record<string, number> = {
        à_valider: 1,
        à_payer: 2,
        en_retard: 3,
        payée: 4,
      };
      return (priorityOrder[a.statut] || 5) - (priorityOrder[b.statut] || 5);
    });

    // Tri supplémentaire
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
  }, [factures, statutFilter, projetFilter, fournisseurFilter, periodeFilter, sortConfig]);

  const handleSort = (key: keyof Facture) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handleClickFacture = (facture: Facture) => {
    setSelectedFacture(facture);
    setIsSheetOpen(true);
  };

  const handleChangerStatut = (nouveauStatut: Facture["statut"]) => {
    if (!selectedFacture) return;
    setFactures((prev) =>
      prev.map((f) => (f.id === selectedFacture.id ? { ...f, statut: nouveauStatut } : f))
    );
    setSelectedFacture({ ...selectedFacture, statut: nouveauStatut });
    toast.success(`Statut changé en "${nouveauStatut.replace("_", " ")}"`);
  };

  const handleChangerProjet = (nouveauProjet: string) => {
    if (!selectedFacture) return;
    setFactures((prev) =>
      prev.map((f) => (f.id === selectedFacture.id ? { ...f, projet: nouveauProjet } : f))
    );
    setSelectedFacture({ ...selectedFacture, projet: nouveauProjet });
    toast.success(`Projet changé pour "${nouveauProjet}"`);
  };

  const getStatutBadge = (statut: Facture["statut"]) => {
    const configs = {
      à_valider: {
        label: "À valider",
        className: "bg-blue-100 text-blue-700 border-blue-300",
      },
      à_payer: {
        label: "À payer",
        className: "bg-orange-100 text-orange-700 border-orange-300",
      },
      payée: {
        label: "Payée",
        className: "bg-green-100 text-green-700 border-green-300",
      },
      en_retard: {
        label: "En retard",
        className: "bg-red-100 text-red-700 border-red-300",
      },
    };

    const config = configs[statut];
    return <Badge className={`${config.className} text-xs`}>{config.label}</Badge>;
  };

  const getRowClassName = (statut: Facture["statut"]) => {
    if (statut === "à_valider" || statut === "à_payer") {
      return "border-[#242f3a]/20 hover:bg-[#242f3a]/5 bg-orange-50/30 cursor-pointer";
    }
    if (statut === "en_retard") {
      return "border-[#242f3a]/20 hover:bg-[#242f3a]/5 bg-red-50/30 cursor-pointer";
    }
    return "border-[#242f3a]/20 hover:bg-[#242f3a]/5 cursor-pointer";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-gray-900">
        {/* Header */}
        <BlurFade inView>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
                Factures
              </h1>
              <p className="text-sm text-gray-600">
                Gérez toutes les factures de vos projets
              </p>
            </div>
            <Button
              className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
            >
              <Plus className="mr-2 h-4 w-4" />
              Ajouter / Importer des factures
            </Button>
          </div>
        </BlurFade>

        {/* Filtres */}
        <BlurFade inView delay={0.1}>
          <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-3">
                <Select value={statutFilter} onValueChange={setStatutFilter}>
                  <SelectTrigger className="w-full sm:w-[160px] bg-white border-[#242f3a]/30 text-gray-900">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="à_valider">À valider</SelectItem>
                    <SelectItem value="à_payer">À payer</SelectItem>
                    <SelectItem value="payée">Payée</SelectItem>
                    <SelectItem value="en_retard">En retard</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={projetFilter} onValueChange={setProjetFilter}>
                  <SelectTrigger className="w-full sm:w-[160px] bg-white border-[#242f3a]/30 text-gray-900">
                    <SelectValue placeholder="Projet" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les projets</SelectItem>
                    {projets.map((projet) => (
                      <SelectItem key={projet} value={projet}>
                        {projet}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={fournisseurFilter} onValueChange={setFournisseurFilter}>
                  <SelectTrigger className="w-full sm:w-[160px] bg-white border-[#242f3a]/30 text-gray-900">
                    <SelectValue placeholder="Fournisseur" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les fournisseurs</SelectItem>
                    {fournisseurs.map((fournisseur) => (
                      <SelectItem key={fournisseur} value={fournisseur}>
                        {fournisseur}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={periodeFilter} onValueChange={setPeriodeFilter}>
                  <SelectTrigger className="w-full sm:w-[160px] bg-white border-[#242f3a]/30 text-gray-900">
                    <SelectValue placeholder="Période" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les périodes</SelectItem>
                    <SelectItem value="mois">Ce mois</SelectItem>
                    <SelectItem value="trimestre">Ce trimestre</SelectItem>
                    <SelectItem value="annee">Cette année</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </BlurFade>

        {/* Tableau */}
        <BlurFade inView delay={0.2}>
          <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
            <CardHeader>
              <CardTitle className="text-gray-900">
                Liste des factures ({filteredFactures.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredFactures.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                  <p>Aucune facture trouvée</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-[#242f3a]/20">
                        <TableHead
                          className="cursor-pointer hover:bg-[#242f3a]/5"
                          onClick={() => handleSort("numero")}
                        >
                          <div className="flex items-center gap-2">
                            Numéro
                            <ArrowUpDown className="h-4 w-4 text-gray-400" />
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-[#242f3a]/5"
                          onClick={() => handleSort("projet")}
                        >
                          <div className="flex items-center gap-2">
                            Projet
                            <ArrowUpDown className="h-4 w-4 text-gray-400" />
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-[#242f3a]/5"
                          onClick={() => handleSort("fournisseur")}
                        >
                          <div className="flex items-center gap-2">
                            Fournisseur
                            <ArrowUpDown className="h-4 w-4 text-gray-400" />
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-[#242f3a]/5"
                          onClick={() => handleSort("date")}
                        >
                          <div className="flex items-center gap-2">
                            Date
                            <ArrowUpDown className="h-4 w-4 text-gray-400" />
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-[#242f3a]/5"
                          onClick={() => handleSort("montant")}
                        >
                          <div className="flex items-center gap-2">
                            Montant
                            <ArrowUpDown className="h-4 w-4 text-gray-400" />
                          </div>
                        </TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Échéance</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredFactures.map((facture) => (
                        <TableRow
                          key={facture.id}
                          className={getRowClassName(facture.statut)}
                          onClick={() => handleClickFacture(facture)}
                        >
                          <TableCell className="font-medium text-gray-900">
                            {facture.numero}
                          </TableCell>
                          <TableCell className="text-gray-700">{facture.projet}</TableCell>
                          <TableCell className="text-gray-700">{facture.fournisseur}</TableCell>
                          <TableCell className="text-gray-700">
                            {format(new Date(facture.date), "d MMM yyyy", { locale: fr })}
                          </TableCell>
                          <TableCell className="font-medium text-gray-900">
                            {facture.montant.toLocaleString()} €
                          </TableCell>
                          <TableCell>{getStatutBadge(facture.statut)}</TableCell>
                          <TableCell className="text-gray-700">
                            {facture.echeance
                              ? format(new Date(facture.echeance), "d MMM yyyy", { locale: fr })
                              : "-"}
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

        {/* Sheet Détail Facture */}
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto bg-white border-[#242f3a]/20 text-gray-900">
            {selectedFacture && (
              <>
                <SheetHeader>
                  <SheetTitle className="text-gray-900">Facture {selectedFacture.numero}</SheetTitle>
                  <SheetDescription className="text-gray-600">
                    Détails et actions sur la facture
                  </SheetDescription>
                </SheetHeader>

                <div className="space-y-6 mt-6">
                  {/* Aperçu PDF */}
                  <div className="border border-[#242f3a]/20 rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-gray-700">Aperçu PDF</p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-[#242f3a]/30"
                        onClick={() => toast.info("Ouverture du PDF...")}
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Ouvrir PDF
                      </Button>
                    </div>
                    <div className="h-64 bg-white border border-[#242f3a]/20 rounded flex items-center justify-center">
                      <div className="text-center text-gray-500">
                        <FileText className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                        <p className="text-sm">Aperçu PDF non disponible</p>
                        <p className="text-xs">Cliquez sur "Ouvrir PDF" pour voir le document</p>
                      </div>
                    </div>
                  </div>

                  {/* Infos clés */}
                  <Card className="border border-[#242f3a]/20">
                    <CardHeader>
                      <CardTitle className="text-gray-900 text-lg">Informations clés</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Projet</p>
                        <p className="text-sm font-medium text-gray-900">{selectedFacture.projet}</p>
                      </div>
                      {selectedFacture.chantier && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Chantier</p>
                          <p className="text-sm font-medium text-gray-900">
                            {selectedFacture.chantier}
                          </p>
                        </div>
                      )}
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Fournisseur</p>
                        <p className="text-sm font-medium text-gray-900">
                          {selectedFacture.fournisseur}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Montant</p>
                        <p className="text-lg font-bold text-gray-900">
                          {selectedFacture.montant.toLocaleString()} €
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Statut</p>
                        {getStatutBadge(selectedFacture.statut)}
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Date</p>
                        <p className="text-sm font-medium text-gray-900">
                          {format(new Date(selectedFacture.date), "d MMM yyyy", { locale: fr })}
                        </p>
                      </div>
                      {selectedFacture.echeance && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Échéance</p>
                          <p className="text-sm font-medium text-gray-900">
                            {format(new Date(selectedFacture.echeance), "d MMM yyyy", { locale: fr })}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Actions */}
                  <div className="space-y-3">
                    <Button
                      className="w-full bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Modifier
                    </Button>

                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700">Changer de projet</p>
                      <Select
                        value={selectedFacture.projet}
                        onValueChange={handleChangerProjet}
                      >
                        <SelectTrigger className="w-full border-[#242f3a]/30">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {projets.map((projet) => (
                            <SelectItem key={projet} value={projet}>
                              {projet}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700">Changer de statut</p>
                      <div className="grid grid-cols-2 gap-2">
                        {selectedFacture.statut !== "à_valider" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleChangerStatut("à_valider")}
                            className="border-[#242f3a]/30"
                          >
                            À valider
                          </Button>
                        )}
                        {selectedFacture.statut !== "à_payer" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleChangerStatut("à_payer")}
                            className="border-[#242f3a]/30"
                          >
                            À payer
                          </Button>
                        )}
                        {selectedFacture.statut !== "payée" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleChangerStatut("payée")}
                            className="border-[#242f3a]/30"
                          >
                            Payée
                          </Button>
                        )}
                        {selectedFacture.statut !== "en_retard" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleChangerStatut("en_retard")}
                            className="border-[#242f3a]/30"
                          >
                            En retard
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </DashboardLayout>
  );
};

export default Factures;
