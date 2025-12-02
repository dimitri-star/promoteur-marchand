import { useState, useMemo, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DashboardLayout } from "@/components/DashboardLayout";
import { BlurFade } from "@/components/ui/blur-fade";
import {
  Plus,
  Upload,
  FileText,
  Building2,
  Calendar,
  Euro,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  ArrowLeft,
  Mail,
  Download,
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale/fr";
import { toast } from "sonner";
import { useFactures } from "@/contexts/FacturesContext";
import { useProjets } from "@/contexts/ProjetsContext";
import { parseISO, addDays, differenceInDays, isBefore, isAfter } from "date-fns";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface Facture {
  id: string;
  numero: string;
  projet: string;
  projetId?: string;
  chantier?: string;
  fournisseur: string;
  date: string;
  montant: number;
  statut: "à_valider" | "à_payer" | "payée" | "en_retard";
  echeance?: string;
  pdfUrl?: string;
  historique?: Array<{
    date: string;
    action: string;
    auteur: string;
  }>;
}

// Fonction pour simuler l'OCR et extraire les données d'une facture
const simulateOCR = (file: File): Promise<Partial<Facture>> => {
  return new Promise((resolve) => {
    // Simulation d'OCR - extraction automatique
    setTimeout(() => {
      const fileName = file.name.toLowerCase();
      const extractedData: Partial<Facture> = {
        numero: `FAC-${new Date().getFullYear()}-${Math.floor(Math.random() * 999) + 1}`,
        montant: Math.floor(Math.random() * 50000) + 1000,
        date: new Date().toISOString().split("T")[0],
        echeance: addDays(new Date(), 30).toISOString().split("T")[0],
        fournisseur: "",
        projet: "",
      };

      // Simulation de détection de fournisseur dans le nom du fichier
      if (fileName.includes("plomberie") || fileName.includes("plombier")) {
        extractedData.fournisseur = "Plomberie Expert";
      } else if (fileName.includes("electricite") || fileName.includes("electricien")) {
        extractedData.fournisseur = "Électricité Pro";
      } else if (fileName.includes("maçon") || fileName.includes("maconnerie")) {
        extractedData.fournisseur = "Maçonnerie Dupont";
      } else {
        extractedData.fournisseur = "Fournisseur Générique";
      }

      // Simulation de détection de projet dans le nom du fichier
      if (fileName.includes("residence") || fileName.includes("jardins")) {
        extractedData.projet = "Résidence Les Jardins";
      } else if (fileName.includes("tour") || fileName.includes("eiffel")) {
        extractedData.projet = "Tour Eiffel";
      }

      resolve(extractedData);
    }, 1500);
  });
};

// Fonction pour calculer le badge d'alerte selon l'échéance
const getEcheanceBadge = (echeance?: string) => {
  if (!echeance) return null;
  
  const today = new Date();
  const echeanceDate = parseISO(echeance);
  const diffDays = differenceInDays(echeanceDate, today);

  if (diffDays < 0) {
    return { label: "En retard", className: "bg-red-100 text-red-700 border-red-300" };
  } else if (diffDays <= 2) {
    return { label: "Urgent (J+2)", className: "bg-red-100 text-red-700 border-red-300" };
  } else if (diffDays <= 5) {
    return { label: "Attention (J+5)", className: "bg-orange-100 text-orange-700 border-orange-300" };
  }
  return null;
};

// Page Liste des factures
const FacturesListe = () => {
  const navigate = useNavigate();
  const { factures, addFacture, updateFacture } = useFactures();
  const [statutFilter, setStatutFilter] = useState<string>("all");
  const [projetFilter, setProjetFilter] = useState<string>("all");
  const [fournisseurFilter, setFournisseurFilter] = useState<string>("all");
  const [periodeFilter, setPeriodeFilter] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [mode, setMode] = useState<"choix" | "manuel" | "import">("choix");
  const [isProcessingOCR, setIsProcessingOCR] = useState(false);
  const [ocrResults, setOcrResults] = useState<Partial<Facture> | null>(null);
  const [formData, setFormData] = useState({
    numero: "",
    projet: "",
    projetId: "",
    fournisseur: "",
    date: new Date().toISOString().split("T")[0],
    montant: "",
    echeance: "",
    statut: "à_valider" as Facture["statut"],
  });
  const [fileInputRef, setFileInputRef] = useState<HTMLInputElement | null>(null);

  const { projets } = useProjets();

  // Extraire les valeurs uniques
  const projetsUniques = useMemo(() => {
    return Array.from(new Set(factures.map((f) => f.projet))).sort();
  }, [factures]);

  const fournisseursUniques = useMemo(() => {
    return Array.from(new Set(factures.map((f) => f.fournisseur))).sort();
  }, [factures]);

  // Filtrer les factures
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

    return filtered;
  }, [factures, statutFilter, projetFilter, fournisseurFilter, periodeFilter]);

  const handleValider = (facture: Facture) => {
    updateFacture(facture.id, {
      statut: "à_payer",
      historique: [
        ...(facture.historique || []),
        {
          date: new Date().toISOString(),
          action: "Facture validée",
          auteur: "Utilisateur",
        },
      ],
    });
    toast.success("Facture validée");
  };

  const handleMarquerPayee = (facture: Facture) => {
    updateFacture(facture.id, {
      statut: "payée",
      historique: [
        ...(facture.historique || []),
        {
          date: new Date().toISOString(),
          action: "Facture marquée comme payée",
          auteur: "Utilisateur",
        },
      ],
    });
    toast.success("Facture marquée comme payée");
  };

  const handleVoirDetail = (facture: Facture) => {
    navigate(`/factures/${facture.id}`);
  };

  const handleAjouterManuel = () => {
    // Générer un numéro de facture automatique
    const dernierNumero = factures
      .map((f) => {
        const match = f.numero.match(/FAC-(\d{4})-(\d+)/);
        return match ? parseInt(match[2]) : 0;
      })
      .reduce((max, num) => Math.max(max, num), 0);
    const nouveauNumero = `FAC-2024-${String(dernierNumero + 1).padStart(3, "0")}`;

    setFormData({
      ...formData,
      numero: nouveauNumero,
    });
    setMode("manuel");
  };

  const handleImportFichier = () => {
    setMode("import");
    // Déclencher le clic sur l'input file
    setTimeout(() => {
      fileInputRef?.click();
    }, 100);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessingOCR(true);
      toast.info("Analyse OCR en cours...");
      
      try {
        // Simuler l'OCR
        const extractedData = await simulateOCR(file);
        setOcrResults(extractedData);
        
        // Pré-remplir le formulaire avec les données extraites
        const projetTrouve = projets.find(p => p.nom === extractedData.projet);
        setFormData({
          numero: extractedData.numero || "",
          projet: extractedData.projet || "",
          projetId: projetTrouve?.id || "",
          fournisseur: extractedData.fournisseur || "",
          date: extractedData.date || new Date().toISOString().split("T")[0],
          montant: extractedData.montant?.toString() || "",
          echeance: extractedData.echeance || "",
          statut: "à_valider",
        });
        
        setMode("manuel");
        toast.success("Données extraites avec succès ! Vérifiez et complétez les informations.");
        
        // Si un projet est détecté, proposer le rattachement
        if (extractedData.projet && projetTrouve) {
          toast.info(`Projet "${extractedData.projet}" détecté. Rattachement automatique proposé.`);
        }
      } catch (error) {
        toast.error("Erreur lors de l'extraction OCR");
      } finally {
        setIsProcessingOCR(false);
      }
    }
  };

  const handleSubmitFacture = () => {
    if (!formData.numero || !formData.projet || !formData.fournisseur || !formData.montant) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    const nouvelleFacture: Facture = {
      id: crypto.randomUUID(),
      numero: formData.numero,
      projet: formData.projet,
      projetId: formData.projetId || projets.find((p) => p.nom === formData.projet)?.id || "",
      fournisseur: formData.fournisseur,
      date: formData.date,
      montant: parseFloat(formData.montant),
      statut: "à_valider", // Toujours "à valider" par défaut
      echeance: formData.echeance || undefined,
      historique: [
        {
          date: new Date().toISOString(),
          action: "Facture créée",
          auteur: "Utilisateur",
        },
      ],
    };

    addFacture(nouvelleFacture);
    toast.success("Facture ajoutée avec succès !");
    setIsDialogOpen(false);
    setMode("choix");
    setOcrResults(null);
    setFormData({
      numero: "",
      projet: "",
      projetId: "",
      fournisseur: "",
      date: new Date().toISOString().split("T")[0],
      montant: "",
      echeance: "",
      statut: "à_valider",
    });
  };

  const getStatutBadge = (statut: Facture["statut"]) => {
    const configs = {
      à_valider: { label: "À valider", className: "bg-blue-100 text-blue-700 border-blue-300" },
      à_payer: { label: "À payer", className: "bg-orange-100 text-orange-700 border-orange-300" },
      payée: { label: "Payée", className: "bg-green-100 text-green-700 border-green-300" },
      en_retard: { label: "En retard", className: "bg-red-100 text-red-700 border-red-300" },
    };
    const config = configs[statut];
    return <Badge className={`${config.className} text-xs`}>{config.label}</Badge>;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-gray-900">
        {/* Header */}
        <BlurFade inView>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
                  Factures
              </h1>
              <p className="text-gray-600">Gérez toutes vos factures</p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
            <Button
                  className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
            >
              <Plus className="mr-2 h-4 w-4" />
                  Ajouter / Importer des factures
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Ajouter / Importer des factures</DialogTitle>
                  <DialogDescription>
                    {mode === "choix"
                      ? "Ajoutez une nouvelle facture manuellement ou importez un fichier PDF"
                      : mode === "manuel"
                      ? "Remplissez les informations de la facture"
                      : "Sélectionnez un fichier PDF à importer"}
                  </DialogDescription>
                </DialogHeader>

                {mode === "choix" && (
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Méthode</label>
                      <div className="grid grid-cols-2 gap-4">
                        <Button
                          variant="outline"
                          className="h-24 flex flex-col items-center justify-center border-[#242f3a]/30 hover:bg-[#242f3a]/5"
                          onClick={handleAjouterManuel}
                        >
                          <Plus className="h-6 w-6 mb-2 text-[#bca627]" />
                          <span>Ajouter manuellement</span>
                        </Button>
                        <Button
                          variant="outline"
                          className="h-24 flex flex-col items-center justify-center border-[#242f3a]/30 hover:bg-[#242f3a]/5"
                          onClick={handleImportFichier}
                        >
                          <Upload className="h-6 w-6 mb-2 text-[#bca627]" />
                          <span>Importer un fichier</span>
            </Button>
          </div>
                    </div>
                  </div>
                )}

                {mode === "import" && (
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="file-upload">Sélectionner un fichier PDF</Label>
                      <input
                        ref={(el) => setFileInputRef(el)}
                        type="file"
                        id="file-upload"
                        accept=".pdf"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <div className="border-2 border-dashed border-[#242f3a]/30 rounded-lg p-8 text-center">
                        <Upload className="h-12 w-12 mx-auto mb-3 text-[#bca627]" />
                        <p className="text-sm text-gray-600 mb-2">
                          Cliquez pour sélectionner un fichier PDF
                        </p>
                        <Button
                          variant="outline"
                          onClick={() => fileInputRef?.click()}
                          className="border-[#242f3a]/30"
                        >
                          Parcourir
                        </Button>
                  </div>
                </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setMode("choix");
                          setFormData({
                            numero: "",
                            projet: "",
                            fournisseur: "",
                            date: new Date().toISOString().split("T")[0],
                            montant: "",
                            echeance: "",
                            statut: "à_valider",
                          });
                        }}
                      >
                        Annuler
                      </Button>
                  </div>
                </div>
                )}

                {mode === "manuel" && (
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="numero">Numéro de facture *</Label>
                        <Input
                          id="numero"
                          value={formData.numero}
                          onChange={(e) =>
                            setFormData({ ...formData, numero: e.target.value })
                          }
                          placeholder="FAC-2024-001"
                          className="bg-white border-[#242f3a]/30"
                        />
                  </div>
                      <div className="space-y-2">
                        <Label htmlFor="date">Date *</Label>
                        <Input
                          id="date"
                          type="date"
                          value={formData.date}
                          onChange={(e) =>
                            setFormData({ ...formData, date: e.target.value })
                          }
                          className="bg-white border-[#242f3a]/30"
                        />
                </div>
                  </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="projet">Projet *</Label>
                        <Select
                          value={formData.projet}
                          onValueChange={(value) =>
                            setFormData({ ...formData, projet: value })
                          }
                        >
                          <SelectTrigger className="bg-white border-[#242f3a]/30">
                            <SelectValue placeholder="Sélectionner un projet" />
                          </SelectTrigger>
                          <SelectContent>
                            {projetsUniques.map((projet) => (
                              <SelectItem key={projet} value={projet}>
                                {projet}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                </div>
                      <div className="space-y-2">
                        <Label htmlFor="fournisseur">Fournisseur *</Label>
                        <Input
                          id="fournisseur"
                          value={formData.fournisseur}
                          onChange={(e) =>
                            setFormData({ ...formData, fournisseur: e.target.value })
                          }
                          placeholder="Nom du fournisseur"
                          className="bg-white border-[#242f3a]/30"
                        />
          </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="montant">Montant (€) *</Label>
                  <Input
                          id="montant"
                          type="number"
                          step="0.01"
                          value={formData.montant}
                          onChange={(e) =>
                            setFormData({ ...formData, montant: e.target.value })
                          }
                          placeholder="0.00"
                          className="bg-white border-[#242f3a]/30"
                  />
                </div>
                      <div className="space-y-2">
                        <Label htmlFor="echeance">Échéance</Label>
                        <Input
                          id="echeance"
                          type="date"
                          value={formData.echeance}
                          onChange={(e) =>
                            setFormData({ ...formData, echeance: e.target.value })
                          }
                          className="bg-white border-[#242f3a]/30"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="statut">Statut</Label>
                      <Select
                        value={formData.statut}
                        onValueChange={(value) =>
                          setFormData({
                            ...formData,
                            statut: value as Facture["statut"],
                          })
                        }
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

                    <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                        onClick={() => {
                          setMode("choix");
                          setFormData({
                            numero: "",
                            projet: "",
                            fournisseur: "",
                            date: new Date().toISOString().split("T")[0],
                            montant: "",
                            echeance: "",
                            statut: "à_valider",
                          });
                        }}
                      >
                        Annuler
                      </Button>
                      <Button
                        className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                        onClick={handleSubmitFacture}
                      >
                        Ajouter la facture
                </Button>
              </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </BlurFade>

        {/* Filtres */}
        <BlurFade inView delay={0.1}>
          <Card className="border border-[#242f3a]/20 bg-white">
              <CardHeader>
              <CardTitle className="text-gray-900">Filtres</CardTitle>
              </CardHeader>
              <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Par projet</label>
                  <Select value={projetFilter} onValueChange={setProjetFilter}>
                    <SelectTrigger className="bg-white border-[#242f3a]/30">
                      <SelectValue placeholder="Tous les projets" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les projets</SelectItem>
                      {projetsUniques.map((projet) => (
                        <SelectItem key={projet} value={projet}>
                          {projet}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Par fournisseur</label>
                  <Select value={fournisseurFilter} onValueChange={setFournisseurFilter}>
                    <SelectTrigger className="bg-white border-[#242f3a]/30">
                      <SelectValue placeholder="Tous les fournisseurs" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les fournisseurs</SelectItem>
                      {fournisseursUniques.map((fournisseur) => (
                        <SelectItem key={fournisseur} value={fournisseur}>
                          {fournisseur}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Par statut</label>
                  <Select value={statutFilter} onValueChange={setStatutFilter}>
                    <SelectTrigger className="bg-white border-[#242f3a]/30">
                      <SelectValue placeholder="Tous les statuts" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les statuts</SelectItem>
                      <SelectItem value="à_valider">À valider</SelectItem>
                      <SelectItem value="à_payer">À payer</SelectItem>
                      <SelectItem value="payée">Payée</SelectItem>
                      <SelectItem value="en_retard">Retard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Par période</label>
                  <Select value={periodeFilter} onValueChange={setPeriodeFilter}>
                    <SelectTrigger className="bg-white border-[#242f3a]/30">
                      <SelectValue placeholder="Toutes les périodes" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les périodes</SelectItem>
                      <SelectItem value="mois">Ce mois</SelectItem>
                      <SelectItem value="trimestre">Ce trimestre</SelectItem>
                      <SelectItem value="annee">Cette année</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              </CardContent>
            </Card>
          </BlurFade>

        {/* Tableau des factures */}
        <BlurFade inView delay={0.2}>
          <Card className="border border-[#242f3a]/20 bg-white">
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
                        <TableHead className="font-semibold text-gray-900">Numéro</TableHead>
                        <TableHead className="font-semibold text-gray-900">Fournisseur</TableHead>
                        <TableHead className="font-semibold text-gray-900">Projet</TableHead>
                        <TableHead className="font-semibold text-gray-900">Montant</TableHead>
                        <TableHead className="font-semibold text-gray-900">Échéance</TableHead>
                        <TableHead className="font-semibold text-gray-900">Statut</TableHead>
                        <TableHead className="text-right font-semibold text-gray-900">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredFactures.map((facture) => (
                        <TableRow
                            key={facture.id}
                          className="border-[#242f3a]/20 hover:bg-[#242f3a]/5 cursor-pointer"
                          onClick={() => handleVoirDetail(facture)}
                        >
                          <TableCell className="font-medium text-gray-900">
                            {facture.numero}
                          </TableCell>
                          <TableCell className="text-gray-700">{facture.fournisseur}</TableCell>
                          <TableCell className="text-gray-700">{facture.projet}</TableCell>
                          <TableCell className="font-semibold text-gray-900">
                            {facture.montant.toLocaleString()} €
                          </TableCell>
                          <TableCell className="text-gray-700">
                            <div className="flex flex-col gap-1">
                              {facture.echeance ? (
                                <span>
                                  {format(parseISO(facture.echeance), "d MMM yyyy", { locale: fr })}
                                  </span>
                                ) : (
                                <span className="text-gray-400">-</span>
                              )}
                              {(() => {
                                const badge = getEcheanceBadge(facture.echeance);
                                if (badge) {
                                  return (
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger>
                                          <Badge className={`${badge.className} text-xs w-fit`}>
                                            {badge.label}
                                          </Badge>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          <p>Échéance: {facture.echeance && format(parseISO(facture.echeance), "d MMMM yyyy", { locale: fr })}</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  );
                                }
                                return null;
                              })()}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatutBadge(facture.statut)}
                              {/* Badge automatique "en retard" si échéance dépassée */}
                              {facture.echeance && isBefore(parseISO(facture.echeance), new Date()) && facture.statut !== "payée" && (
                                <Badge className="bg-red-100 text-red-700 border-red-300 text-xs">
                                  Retard
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-2">
                              {facture.statut === "à_valider" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleValider(facture);
                                  }}
                                  className="border-green-300 text-green-700 hover:bg-green-50 hover:text-green-700"
                                >
                                  <CheckCircle2 className="mr-1 h-3 w-3" />
                                  Valider
                                </Button>
                              )}
                              {facture.statut === "à_payer" && (
                                  <Button
                                    size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMarquerPayee(facture);
                                  }}
                                  className="border-blue-300 text-blue-700 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  <CheckCircle2 className="mr-1 h-3 w-3" />
                                  Marquer comme payée
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleVoirDetail(facture);
                                }}
                                className="h-8 w-8 p-0"
                              >
                                <FileText className="h-4 w-4" />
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
      </div>
    </DashboardLayout>
  );
};

// Page détail d'une facture
const FactureDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { factures, updateFacture } = useFactures();
  const [fileInputRef, setFileInputRef] = useState<HTMLInputElement | null>(null);
  const [isRelanceDialogOpen, setIsRelanceDialogOpen] = useState(false);
  const [relanceMailContent, setRelanceMailContent] = useState("");
  
  const facture = factures.find((f) => f.id === id);

  if (!facture) {
    return (
      <DashboardLayout>
        <div className="space-y-6 text-gray-900">
          <div className="text-center py-12">
            <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p className="text-gray-500">Facture introuvable</p>
            <Button
              variant="outline"
              onClick={() => navigate("/factures")}
              className="mt-4"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à la liste
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const handleValider = () => {
    if (!facture) return;
    updateFacture(facture.id, {
      statut: "à_payer",
      historique: [
        ...(facture.historique || []),
        {
          date: new Date().toISOString(),
          action: "Facture validée",
          auteur: "Utilisateur",
        },
      ],
    });
    toast.success("Facture validée");
  };

  const handlePayer = () => {
    if (!facture) return;
    updateFacture(facture.id, {
      statut: "payée",
      historique: [
        ...(facture.historique || []),
        {
          date: new Date().toISOString(),
          action: "Facture marquée comme payée",
          auteur: "Utilisateur",
        },
      ],
    });
    toast.success("Facture marquée comme payée");
  };

  const handleRelancer = () => {
    if (!facture) return;
    // Générer un message par défaut
    const messageParDefaut = `Bonjour,\n\nNous vous contactons concernant la facture ${facture.numero} d'un montant de ${facture.montant.toLocaleString()} €.\n\nCette facture est actuellement au statut "${facture.statut.replace("_", " ")}".\n\nPourriez-vous nous confirmer la réception et le traitement de cette facture ?\n\nCordialement,\nPRO&INVEST'IMMO`;
    setRelanceMailContent(messageParDefaut);
    setIsRelanceDialogOpen(true);
  };

  const handleEnvoyerRelance = () => {
    if (!facture) return;
    if (!relanceMailContent.trim()) {
      toast.error("Veuillez saisir un message");
      return;
    }
    updateFacture(facture.id, {
      historique: [
        ...(facture.historique || []),
        {
          date: new Date().toISOString(),
          action: `Relance envoyée au fournisseur ${facture.fournisseur}`,
          auteur: "Utilisateur",
        },
      ],
    });
    toast.success("Relance envoyée au fournisseur");
    setIsRelanceDialogOpen(false);
    setRelanceMailContent("");
  };

  const handleDownload = () => {
    if (facture.pdfUrl) {
      // Simuler le téléchargement
      const link = document.createElement("a");
      link.href = facture.pdfUrl;
      link.download = `${facture.numero}.pdf`;
      link.click();
      toast.success("Téléchargement du PDF...");
    } else {
      toast.error("Aucun document disponible");
    }
  };

  const handleFileUpload = () => {
    fileInputRef?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && facture) {
      // Simuler l'upload
      const reader = new FileReader();
      reader.onload = () => {
        updateFacture(facture.id, {
          pdfUrl: reader.result as string,
          historique: [
            ...(facture.historique || []),
            {
              date: new Date().toISOString(),
              action: `Document PDF "${file.name}" uploadé`,
              auteur: "Utilisateur",
            },
          ],
        });
        toast.success("Document PDF uploadé avec succès !");
      };
      reader.readAsDataURL(file);
    }
  };

  const getStatutBadge = (statut: Facture["statut"]) => {
    const configs = {
      à_valider: { label: "À valider", className: "bg-blue-100 text-blue-700 border-blue-300" },
      à_payer: { label: "À payer", className: "bg-orange-100 text-orange-700 border-orange-300" },
      payée: { label: "Payée", className: "bg-green-100 text-green-700 border-green-300" },
      en_retard: { label: "En retard", className: "bg-red-100 text-red-700 border-red-300" },
    };
    const config = configs[statut];
    return <Badge className={`${config.className} text-xs`}>{config.label}</Badge>;
  };

  // Historique par défaut si non défini
  const historique = facture.historique || [
    {
      date: facture.date,
      action: "Facture créée",
      auteur: "Système",
    },
  ];

  // Mettre à jour facture après les modifications
  const currentFacture = factures.find((f) => f.id === id) || facture;

  return (
    <DashboardLayout>
      <div className="space-y-6 text-gray-900">
        {/* Header */}
        <BlurFade inView>
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/factures")}
              className="text-gray-700 hover:text-gray-900"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
          </div>
          <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
            {currentFacture.numero}
          </h1>
        </BlurFade>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Infos générales */}
          <BlurFade inView delay={0.1}>
            <Card className="border border-[#242f3a]/20 bg-white md:col-span-2">
              <CardHeader>
                <CardTitle className="text-gray-900">Informations générales</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Numéro</p>
                    <p className="font-semibold text-gray-900">{currentFacture.numero}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Date</p>
                    <p className="font-semibold text-gray-900">
                      {format(parseISO(currentFacture.date), "d MMMM yyyy", { locale: fr })}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Projet</p>
                    <p className="font-semibold text-gray-900">{currentFacture.projet}</p>
                </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Fournisseur</p>
                    <p className="font-semibold text-gray-900">{currentFacture.fournisseur}</p>
                  </div>
                      <div>
                    <p className="text-sm text-gray-600 mb-1">Montant</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {currentFacture.montant.toLocaleString()} €
                    </p>
                      </div>
                  {currentFacture.echeance && (
                      <div>
                      <p className="text-sm text-gray-600 mb-1">Échéance</p>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-900">
                          {format(parseISO(currentFacture.echeance), "d MMMM yyyy", { locale: fr })}
                        </p>
                        {(() => {
                          const badge = getEcheanceBadge(currentFacture.echeance);
                          if (badge) {
                            return (
                              <Badge className={`${badge.className} text-xs`}>
                                {badge.label}
                              </Badge>
                            );
                          }
                          return null;
                        })()}
                      </div>
                      </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </BlurFade>

          {/* Statut et Actions */}
          <BlurFade inView delay={0.2}>
            <Card className="border border-[#242f3a]/20 bg-white">
              <CardHeader>
                <CardTitle className="text-gray-900">Statut</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>{getStatutBadge(currentFacture.statut)}</div>
                <div className="space-y-2">
                  {currentFacture.statut === "à_valider" && (
                <Button
                      className="w-full bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                      onClick={handleValider}
                    >
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Valider
                </Button>
                  )}
                  {currentFacture.statut === "à_payer" && (
                <Button
                      className="w-full bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                      onClick={handlePayer}
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                      Payer
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    className="w-full border-[#242f3a]/30"
                    onClick={handleRelancer}
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Relancer fournisseur
                </Button>
              </div>
              </CardContent>
            </Card>
          </BlurFade>
            </div>

        {/* Document PDF */}
        <BlurFade inView delay={0.3}>
          <Card className="border border-[#242f3a]/20 bg-white">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-gray-900">Document PDF</CardTitle>
                {currentFacture.pdfUrl && (
                <Button
                  variant="outline"
                    size="sm"
                    className="border-[#242f3a]/30"
                    onClick={handleDownload}
                >
                    <Download className="mr-2 h-4 w-4" />
                    Télécharger
                </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <input
                ref={(el) => setFileInputRef(el)}
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              {currentFacture.pdfUrl ? (
                <div className="border border-[#242f3a]/20 rounded-lg p-4 bg-gray-50">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-[#bca627]" />
                  <div>
                      <p className="font-medium text-gray-900">{currentFacture.numero}.pdf</p>
                      <p className="text-sm text-gray-600">Document disponible</p>
                  </div>
                  </div>
                  </div>
              ) : (
                <div className="border border-[#242f3a]/20 rounded-lg p-8 bg-gray-50 text-center">
                  <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                  <p className="text-gray-500">Aucun document PDF disponible</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 border-[#242f3a]/30"
                    onClick={handleFileUpload}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Uploader un document
                  </Button>
                    </div>
                  )}
            </CardContent>
          </Card>
        </BlurFade>

        {/* Historique des actions */}
        <BlurFade inView delay={0.4}>
          <Card className="border border-[#242f3a]/20 bg-white">
            <CardHeader>
              <CardTitle className="text-gray-900">Historique des actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(currentFacture.historique || historique).map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-4 pb-4 border-b border-[#242f3a]/10 last:border-0"
                  >
                    <div className="flex-shrink-0 w-2 h-2 rounded-full bg-[#bca627] mt-2"></div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.action}</p>
                      <p className="text-sm text-gray-600">
                        {format(parseISO(item.date), "d MMMM yyyy à HH:mm", { locale: fr })} par{" "}
                        {item.auteur}
                    </p>
                  </div>
                </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </BlurFade>

        {/* Dialog Relancer fournisseur */}
        <Dialog open={isRelanceDialogOpen} onOpenChange={setIsRelanceDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Relancer le fournisseur</DialogTitle>
              <DialogDescription>
                Modifiez le message à envoyer au fournisseur concernant la facture {facture?.numero}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="relance-email">Destinataire</Label>
                <Input
                  id="relance-email"
                  value={facture?.fournisseur || ""}
                  disabled
                  className="bg-gray-50 border-[#242f3a]/30 text-gray-600"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="relance-message">Message *</Label>
                <Textarea
                  id="relance-message"
                  value={relanceMailContent}
                  onChange={(e) => setRelanceMailContent(e.target.value)}
                  placeholder="Saisissez votre message..."
                  className="bg-white border-[#242f3a]/30 min-h-[200px] text-gray-900"
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsRelanceDialogOpen(false);
                    setRelanceMailContent("");
                  }}
                  className="border-[#242f3a]/30"
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleEnvoyerRelance}
                  className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Envoyer la relance
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

// Composant principal avec routing
const Factures = () => {
  const { id } = useParams<{ id: string }>();

  if (id) {
    return <FactureDetail />;
  }

  return <FacturesListe />;
};

export default Factures;
