import { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardLayout } from "@/components/DashboardLayout";
import { BlurFade } from "@/components/ui/blur-fade";
import {
  Plus,
  ArrowLeft,
  Building2,
  FileText,
  Mail,
  Phone,
  Star,
  Eye,
  Edit,
  Upload,
  Download,
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale/fr";
import { toast } from "sonner";
import { fournisseursData, type Fournisseur } from "@/data/fournisseurs";
import { useFactures } from "@/contexts/FacturesContext";
import { useProjets } from "@/contexts/ProjetsContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { parseISO } from "date-fns";

// Types de travaux disponibles (défini en dehors du composant)
const typesTravauxDisponibles = [
  "Gros œuvre",
  "Maçonnerie",
  "Électricité",
  "Plomberie",
  "Isolation",
  "Menuiserie",
  "Peinture",
  "Carrelage",
  "Chauffage",
  "Climatisation",
];

// Page Liste des fournisseurs
const FournisseursListe = () => {
  const navigate = useNavigate();
  const [fournisseurs, setFournisseurs] = useState<Fournisseur[]>(fournisseursData);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    nom: "",
    contact: "",
    email: "",
    telephone: "",
    typesTravaux: [] as string[],
    scoreQualite: "",
  });
  const [nouveauTypeTravaux, setNouveauTypeTravaux] = useState("");
  
  // useProjets doit être appelé au niveau du composant (règle des hooks)
  const { projets } = useProjets();
  const { factures } = useFactures();

  // Calculer les statistiques pour chaque fournisseur
  const fournisseursAvecStats = useMemo(() => {
    if (!fournisseurs || fournisseurs.length === 0) return [];
    if (!projets) return fournisseurs.map((f) => ({ ...f, nombreProjets: 0, montantTotalFacture: 0, nombreFactures: 0 }));
    
    return fournisseurs.map((fournisseur) => {
      try {
        const facturesFournisseur = (factures || []).filter(
          (f) => f.fournisseur === fournisseur.nom
        );
        const projetsFournisseur = projets.filter((p) =>
          fournisseur.projetIds?.includes(p.id)
        );
        const montantTotal = facturesFournisseur.reduce(
          (sum, f) => sum + (f.montant || 0),
          0
        );

        return {
          ...fournisseur,
          nombreProjets: projetsFournisseur.length,
          montantTotalFacture: montantTotal,
          nombreFactures: facturesFournisseur.length,
        };
      } catch (error) {
        console.error("Erreur calcul stats fournisseur:", error);
        return {
          ...fournisseur,
          nombreProjets: 0,
          montantTotalFacture: 0,
          nombreFactures: 0,
        };
      }
    });
  }, [fournisseurs, projets, factures]);

  const handleVoirDetail = (fournisseur: Fournisseur) => {
    navigate(`/fournisseurs/${fournisseur.id}`);
  };

  const handleAjouterFournisseur = () => {
    try {
      if (!formData.nom || !formData.nom.trim()) {
        toast.error("Le nom du fournisseur est obligatoire");
        return;
      }

      const nouveauFournisseur: Fournisseur = {
        id: `four${Date.now()}`,
        nom: formData.nom.trim(),
        contact: formData.contact?.trim() || undefined,
        email: formData.email?.trim() || undefined,
        telephone: formData.telephone?.trim() || undefined,
        typesTravaux: formData.typesTravaux.length > 0 ? formData.typesTravaux : undefined,
        scoreQualite: formData.scoreQualite && formData.scoreQualite !== "none" ? parseFloat(formData.scoreQualite) : undefined,
        projetIds: [],
      };

      setFournisseurs((prev) => [...prev, nouveauFournisseur]);
      toast.success("Fournisseur ajouté avec succès !");
      setIsDialogOpen(false);
      setFormData({
        nom: "",
        contact: "",
        email: "",
        telephone: "",
        typesTravaux: [],
        scoreQualite: "",
      });
    } catch (error) {
      console.error("Erreur lors de l'ajout du fournisseur:", error);
      toast.error("Une erreur est survenue lors de l'ajout du fournisseur");
    }
  };

  const toggleTypeTravaux = (type: string) => {
    setFormData((prev) => ({
      ...prev,
      typesTravaux: prev.typesTravaux.includes(type)
        ? prev.typesTravaux.filter((t) => t !== type)
        : [...prev.typesTravaux, type],
    }));
  };

  const handleAjouterTypeTravaux = () => {
    if (nouveauTypeTravaux.trim() && !formData.typesTravaux.includes(nouveauTypeTravaux.trim())) {
      setFormData((prev) => ({
        ...prev,
        typesTravaux: [...prev.typesTravaux, nouveauTypeTravaux.trim()],
      }));
      setNouveauTypeTravaux("");
    }
  };

  const renderStars = (score?: number) => {
    if (!score) return <span className="text-gray-400 text-sm">Non noté</span>;
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= score
                ? "fill-[#bca627] text-[#bca627]"
                : "fill-gray-200 text-gray-200"
            }`}
          />
        ))}
        <span className="ml-1 text-sm text-gray-600">({score}/5)</span>
      </div>
    );
  };

  // Protection contre les erreurs de rendu
  if (!fournisseurs) {
    return (
      <DashboardLayout>
        <div className="space-y-6 text-gray-900 p-6">
          <p>Chargement...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 text-gray-900">
        {/* Header */}
        <BlurFade inView>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
                Fournisseurs
              </h1>
              <p className="text-gray-600">Gérez tous vos fournisseurs</p>
            </div>
            <Button
              className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
              onClick={() => {
                setIsDialogOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Ajouter un fournisseur
            </Button>
          </div>
        </BlurFade>

        {/* Sheet Ajouter fournisseur */}
        <Sheet 
          open={isDialogOpen} 
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
              // Réinitialiser le formulaire à la fermeture
              setFormData({
                nom: "",
                contact: "",
                email: "",
                telephone: "",
                typesTravaux: [],
                scoreQualite: "",
              });
              setNouveauTypeTravaux("");
            }
          }}
        >
          <SheetContent className="bg-white border-[#242f3a]/20 text-gray-900 w-full sm:max-w-2xl overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="text-gray-900">Ajouter un fournisseur</SheetTitle>
              <SheetDescription className="text-gray-700/70">
                Remplissez les informations pour ajouter un nouveau fournisseur
              </SheetDescription>
            </SheetHeader>
            <div className="space-y-4">
              {/* Nom */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Nom du fournisseur <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  placeholder="BTP Construction"
                  className="bg-white border-[#242f3a]/30 text-gray-900 placeholder:text-gray-400 focus:border-[#242f3a]"
                  required
                />
              </div>

              {/* Contact et Téléphone */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Contact
                  </label>
                  <Input
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    placeholder="Pierre Martin"
                    className="bg-white border-[#242f3a]/30 text-gray-900 placeholder:text-gray-400 focus:border-[#242f3a]"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Téléphone
                  </label>
                  <Input
                    value={formData.telephone}
                    onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                    placeholder="01 23 45 67 89"
                    className="bg-white border-[#242f3a]/30 text-gray-900 placeholder:text-gray-400 focus:border-[#242f3a]"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Email
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="contact@example.fr"
                  className="bg-white border-[#242f3a]/30 text-gray-900 placeholder:text-gray-400 focus:border-[#242f3a]"
                />
              </div>

              {/* Types de travaux */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Types de travaux
                </label>
                <div className="space-y-3">
                  {/* Types prédéfinis */}
                  <div className="flex flex-wrap gap-2">
                    {typesTravauxDisponibles.map((type) => (
                      <Badge
                        key={type}
                        variant="outline"
                        className={`cursor-pointer transition-colors ${
                          formData.typesTravaux.includes(type)
                            ? "bg-[#242f3a] text-white border-[#242f3a]"
                            : "bg-white text-gray-700 border-[#242f3a]/30 hover:bg-[#242f3a]/10"
                        }`}
                        onClick={() => toggleTypeTravaux(type)}
                      >
                        {type}
                      </Badge>
                    ))}
                  </div>
                  
                  {/* Ajouter un type personnalisé */}
                  <div className="flex gap-2">
                    <Input
                      value={nouveauTypeTravaux}
                      onChange={(e) => setNouveauTypeTravaux(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAjouterTypeTravaux();
                        }
                      }}
                      placeholder="Ajouter un type de travaux..."
                      className="bg-white border-[#242f3a]/30 text-gray-900 placeholder:text-gray-400 focus:border-[#242f3a] flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAjouterTypeTravaux}
                      className="border-[#242f3a]/30"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {/* Types personnalisés ajoutés */}
                  {formData.typesTravaux.filter((t) => !typesTravauxDisponibles.includes(t)).length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.typesTravaux
                        .filter((t) => !typesTravauxDisponibles.includes(t))
                        .map((type) => (
                          <Badge
                            key={type}
                            variant="outline"
                            className="bg-[#242f3a] text-white border-[#242f3a] cursor-pointer"
                            onClick={() => toggleTypeTravaux(type)}
                          >
                            {type}
                          </Badge>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Score qualité */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Score qualité (optionnel)
                </label>
                <Select
                  value={formData.scoreQualite || undefined}
                  onValueChange={(value) => setFormData({ ...formData, scoreQualite: value === "none" ? "" : value })}
                >
                  <SelectTrigger className="bg-white border-[#242f3a]/30 text-gray-900">
                    <SelectValue placeholder="Sélectionner un score" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-[#242f3a]/20 text-gray-900">
                    <SelectItem value="none">Non noté</SelectItem>
                    <SelectItem value="1">1 étoile</SelectItem>
                    <SelectItem value="2">2 étoiles</SelectItem>
                    <SelectItem value="3">3 étoiles</SelectItem>
                    <SelectItem value="4">4 étoiles</SelectItem>
                    <SelectItem value="5">5 étoiles</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Boutons */}
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false);
                    setFormData({
                      nom: "",
                      contact: "",
                      email: "",
                      telephone: "",
                      typesTravaux: [],
                      scoreQualite: "",
                    });
                    setNouveauTypeTravaux("");
                  }}
                  className="border-[#242f3a]/30"
                >
                  Annuler
                </Button>
                <Button
                  className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                  onClick={handleAjouterFournisseur}
                >
                  Ajouter le fournisseur
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {/* Tableau des fournisseurs */}
        <BlurFade inView delay={0.1}>
          <Card className="border border-[#242f3a]/20 bg-white">
            <CardHeader>
              <CardTitle className="text-gray-900">
                Liste des fournisseurs ({fournisseursAvecStats.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-[#242f3a]/20">
                      <TableHead className="font-semibold text-gray-900">Nom</TableHead>
                      <TableHead className="font-semibold text-gray-900">Type de travaux</TableHead>
                      <TableHead className="font-semibold text-gray-900">Projets associés</TableHead>
                      <TableHead className="font-semibold text-gray-900">Contact</TableHead>
                      <TableHead className="font-semibold text-gray-900">Total facturé</TableHead>
                      <TableHead className="text-right font-semibold text-gray-900">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fournisseursAvecStats.map((fournisseur) => (
                      <TableRow
                        key={fournisseur.id}
                        className="border-[#242f3a]/20 hover:bg-[#242f3a]/5 cursor-pointer"
                        onClick={() => handleVoirDetail(fournisseur)}
                      >
                        <TableCell className="font-semibold text-gray-900">
                          {fournisseur.nom}
                        </TableCell>
                        <TableCell className="text-gray-700">
                          <div className="flex flex-wrap gap-1">
                            {fournisseur.typesTravaux && fournisseur.typesTravaux.length > 0 ? (
                              fournisseur.typesTravaux.map((type, index) => (
                                <Badge
                                  key={index}
                                  variant="outline"
                                  className="bg-[#242f3a]/5 text-[#242f3a] border-[#242f3a]/30 text-xs"
                                >
                                  {type}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-gray-400 text-sm">-</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-700">
                          <div className="flex items-center gap-1">
                            <Building2 className="h-4 w-4 text-[#bca627]" />
                            <span className="font-medium">
                              {fournisseur.nombreProjets || 0} projet{fournisseur.nombreProjets !== 1 ? "s" : ""}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-700">
                          <div className="flex flex-col gap-1">
                            {fournisseur.contact && (
                              <span className="text-sm">{fournisseur.contact}</span>
                            )}
                            {fournisseur.email && (
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {fournisseur.email}
                              </span>
                            )}
                            {fournisseur.telephone && (
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {fournisseur.telephone}
                              </span>
                            )}
                            {!fournisseur.contact && !fournisseur.email && !fournisseur.telephone && (
                              <span className="text-gray-400 text-sm">-</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-gray-900">
                          {fournisseur.montantTotalFacture?.toLocaleString() || 0} €
                        </TableCell>
                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleVoirDetail(fournisseur);
                            }}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </BlurFade>
      </div>
    </DashboardLayout>
  );
};

// Page détail d'un fournisseur
const FournisseurDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [fournisseurs, setFournisseurs] = useState<Fournisseur[]>(fournisseursData);
  const [activeTab, setActiveTab] = useState("infos");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isNoteDialogOpen, setIsNoteDialogOpen] = useState(false);
  const [fileInputRef, setFileInputRef] = useState<HTMLInputElement | null>(null);
  const [noteForm, setNoteForm] = useState({
    contenu: "",
  });
  const { projets } = useProjets();
  const { factures } = useFactures();

  const fournisseur = fournisseurs.find((f) => f.id === id);

  if (!fournisseur) {
    return (
      <DashboardLayout>
        <div className="space-y-6 text-gray-900">
          <div className="text-center py-12">
            <Building2 className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p className="text-gray-500">Fournisseur introuvable</p>
            <Button
              variant="outline"
              onClick={() => navigate("/fournisseurs")}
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

  // Mettre à jour fournisseur après les modifications (doit être défini avant les calculs)
  const currentFournisseur = fournisseurs.find((f) => f.id === id) || fournisseur;
  
  // Calculer les statistiques
  const facturesFournisseur = useMemo(() => {
    return factures.filter((f) => f.fournisseur === currentFournisseur.nom);
  }, [factures, currentFournisseur.nom]);
  
  const projetsFournisseur = useMemo(() => {
    return projets.filter((p) => currentFournisseur.projetIds?.includes(p.id));
  }, [projets, currentFournisseur.projetIds]);
  
  const montantTotal = useMemo(() => {
    return facturesFournisseur.reduce((sum, f) => sum + f.montant, 0);
  }, [facturesFournisseur]);
  
  const facturesEnRetard = useMemo(() => {
    return facturesFournisseur.filter((f) => f.statut === "en_retard").length;
  }, [facturesFournisseur]);
  
  const facturesPayees = useMemo(() => {
    return facturesFournisseur.filter((f) => f.statut === "payée").length;
  }, [facturesFournisseur]);
  
  const montantFacturesPayees = useMemo(() => {
    return facturesFournisseur
      .filter((f) => f.statut === "payée")
      .reduce((sum, f) => sum + f.montant, 0);
  }, [facturesFournisseur]);

  const renderStars = (score?: number) => {
    if (!score) return <span className="text-gray-400 text-sm">Non noté</span>;
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 ${
              star <= score
                ? "fill-[#bca627] text-[#bca627]"
                : "fill-gray-200 text-gray-200"
            }`}
          />
        ))}
        <span className="ml-2 text-sm text-gray-600">({score}/5)</span>
      </div>
    );
  };

  const handleAjouterNote = () => {
    if (!noteForm.contenu.trim()) {
      toast.error("Veuillez saisir une note");
      return;
    }

    setFournisseurs((prev) =>
      prev.map((f) => {
        if (f.id === fournisseur.id) {
          return {
            ...f,
            notes: [
              ...(f.notes || []),
              {
                date: new Date().toISOString(),
                auteur: "Utilisateur",
                contenu: noteForm.contenu,
              },
            ],
          };
        }
        return f;
      })
    );
    toast.success("Note ajoutée avec succès !");
    setIsNoteDialogOpen(false);
    setNoteForm({ contenu: "" });
  };

  const handleFileUpload = () => {
    fileInputRef?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFournisseurs((prev) =>
        prev.map((f) => {
          if (f.id === fournisseur.id) {
            return {
              ...f,
              documents: [
                ...(f.documents || []),
                {
                  id: crypto.randomUUID(),
                  nom: file.name,
                  type: file.type,
                  date: new Date().toISOString(),
                  url: URL.createObjectURL(file),
                },
              ],
            };
          }
          return f;
        })
      );
      toast.success("Document uploadé avec succès !");
    }
  };

  const handleDownloadDocument = (doc: { url?: string; nom: string }) => {
    if (doc.url) {
      const link = document.createElement("a");
      link.href = doc.url;
      link.download = doc.nom;
      link.click();
      toast.success("Téléchargement du document...");
    } else {
      toast.error("Document non disponible");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-gray-900">
        {/* Header */}
        <BlurFade inView>
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/fournisseurs")}
              className="text-gray-700 hover:text-gray-900"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
                {currentFournisseur.nom}
              </h1>
              {currentFournisseur.scoreQualite && (
                <div className="mt-2">{renderStars(currentFournisseur.scoreQualite)}</div>
              )}
            </div>
            <Button
              variant="outline"
              className="border-[#242f3a]/30"
              onClick={() => setIsEditDialogOpen(true)}
            >
              <Edit className="mr-2 h-4 w-4" />
              Modifier
            </Button>
          </div>
        </BlurFade>

        {/* Tabs */}
        <BlurFade inView delay={0.1}>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="bg-white border-[#242f3a]/20">
              <TabsTrigger
                value="infos"
                className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]"
              >
                Infos & Contact
              </TabsTrigger>
              <TabsTrigger
                value="projets"
                className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]"
              >
                Projets associés
              </TabsTrigger>
              <TabsTrigger
                value="factures"
                className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]"
              >
                Factures associées
              </TabsTrigger>
              <TabsTrigger
                value="notes"
                className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]"
              >
                Notes & Documents
              </TabsTrigger>
            </TabsList>

            {/* SECTION A - Informations */}
            <TabsContent value="infos" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardHeader>
                    <CardTitle className="text-gray-900">Informations générales</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Raison sociale</p>
                      <p className="font-semibold text-gray-900">{currentFournisseur.nom}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Domaine d'activité</p>
                      <div className="flex flex-wrap gap-2">
                        {currentFournisseur.typesTravaux && currentFournisseur.typesTravaux.length > 0 ? (
                          currentFournisseur.typesTravaux.map((type, index) => (
                            <Badge
                              key={index}
                              variant="outline"
                              className="bg-[#242f3a]/5 text-[#242f3a] border-[#242f3a]/30"
                            >
                              {type}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-gray-400 text-sm">Non spécifié</span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardHeader>
                    <CardTitle className="text-gray-900">Personnes de contact</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {currentFournisseur.contact && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Contact principal</p>
                        <p className="font-semibold text-gray-900">{currentFournisseur.contact}</p>
                      </div>
                    )}
                    {currentFournisseur.email && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Email</p>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-[#bca627]" />
                          <a
                            href={`mailto:${currentFournisseur.email}`}
                            className="font-semibold text-gray-900 hover:text-[#bca627]"
                          >
                            {currentFournisseur.email}
                          </a>
                        </div>
                      </div>
                    )}
                    {currentFournisseur.telephone && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Téléphone</p>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-[#bca627]" />
                          <a
                            href={`tel:${currentFournisseur.telephone}`}
                            className="font-semibold text-gray-900 hover:text-[#bca627]"
                          >
                            {currentFournisseur.telephone}
                          </a>
                        </div>
                      </div>
                    )}
                    {!currentFournisseur.contact && !currentFournisseur.email && !currentFournisseur.telephone && (
                      <p className="text-gray-400 text-sm">Aucune information de contact</p>
                    )}
                  </CardContent>
                </Card>

                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardHeader>
                    <CardTitle className="text-gray-900">Statistiques</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Nombre de projets</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {projetsFournisseur.length}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Nombre de factures</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {facturesFournisseur.length}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Montant total facturé</p>
                      <p className="text-2xl font-bold text-[#bca627]">
                        {montantTotal.toLocaleString()} €
                      </p>
                    </div>
                    {currentFournisseur.scoreQualite && (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Score qualité</p>
                        {renderStars(currentFournisseur.scoreQualite)}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <CardTitle className="text-gray-900">Types de travaux</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {currentFournisseur.typesTravaux?.map((type, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="bg-[#242f3a]/5 text-[#242f3a] border-[#242f3a]/30"
                      >
                        {type}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* SECTION B - Projets associés */}
            <TabsContent value="projets" className="space-y-6">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <CardTitle className="text-gray-900">
                    Projets associés ({projetsFournisseur.length})
                  </CardTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    Tous les projets où ce fournisseur intervient
                  </p>
                </CardHeader>
                <CardContent>
                  {projetsFournisseur.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">
                      Aucun projet associé
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {projetsFournisseur.map((projet) => (
                        <div
                          key={projet.id}
                          className="border border-[#242f3a]/20 rounded-lg p-4 hover:bg-[#242f3a]/5 cursor-pointer"
                          onClick={() => navigate(`/projets/${projet.id}`)}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-semibold text-gray-900">{projet.nom}</h3>
                              <p className="text-sm text-gray-600">{projet.ville}</p>
                            </div>
                            <Badge
                              variant="outline"
                              className="bg-[#242f3a]/5 text-[#242f3a] border-[#242f3a]/30"
                            >
                              {projet.type}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* SECTION C - Factures associées */}
            <TabsContent value="factures" className="space-y-6">
              {/* Statistiques */}
              <div className="grid gap-4 md:grid-cols-3">
                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardContent className="p-6">
                    <p className="text-sm text-gray-600 mb-1">Total facturé</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {montantTotal.toLocaleString()} €
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {facturesFournisseur.length} facture{facturesFournisseur.length !== 1 ? "s" : ""}
                    </p>
                  </CardContent>
                </Card>
                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardContent className="p-6">
                    <p className="text-sm text-gray-600 mb-1">Factures en retard</p>
                    <p className="text-2xl font-bold text-red-600">
                      {facturesEnRetard}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {facturesFournisseur.filter(f => f.statut === "en_retard").reduce((sum, f) => sum + f.montant, 0).toLocaleString()} €
                    </p>
                  </CardContent>
                </Card>
                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardContent className="p-6">
                    <p className="text-sm text-gray-600 mb-1">Factures payées</p>
                    <p className="text-2xl font-bold text-green-600">
                      {facturesPayees}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {montantFacturesPayees.toLocaleString()} €
                    </p>
                  </CardContent>
                </Card>
              </div>
              
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <CardTitle className="text-gray-900">
                    Liste des factures ({facturesFournisseur.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {facturesFournisseur.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">
                      Aucune facture associée
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="border-[#242f3a]/20">
                            <TableHead className="font-semibold text-gray-900">Numéro</TableHead>
                            <TableHead className="font-semibold text-gray-900">Projet</TableHead>
                            <TableHead className="font-semibold text-gray-900">Date</TableHead>
                            <TableHead className="font-semibold text-gray-900">Montant</TableHead>
                            <TableHead className="font-semibold text-gray-900">Statut</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {facturesFournisseur.map((facture) => (
                            <TableRow
                              key={facture.id}
                              className="border-[#242f3a]/20 hover:bg-[#242f3a]/5 cursor-pointer"
                              onClick={() => navigate(`/factures/${facture.id}`)}
                            >
                              <TableCell className="font-medium text-gray-900">
                                {facture.numero}
                              </TableCell>
                              <TableCell className="text-gray-700">{facture.projet}</TableCell>
                              <TableCell className="text-gray-700">
                                {format(parseISO(facture.date), "d MMM yyyy", { locale: fr })}
                              </TableCell>
                              <TableCell className="font-semibold text-gray-900">
                                {facture.montant.toLocaleString()} €
                              </TableCell>
                              <TableCell>
                                <Badge
                                  className={`text-xs ${
                                    facture.statut === "payée"
                                      ? "bg-green-100 text-green-700 border-green-300"
                                      : facture.statut === "à_payer"
                                      ? "bg-orange-100 text-orange-700 border-orange-300"
                                      : facture.statut === "en_retard"
                                      ? "bg-red-100 text-red-700 border-red-300"
                                      : "bg-blue-100 text-blue-700 border-blue-300"
                                  }`}
                                >
                                  {facture.statut.replace("_", " ")}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notes & Documents */}
            <TabsContent value="notes" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-gray-900">Notes</CardTitle>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-[#242f3a]/30"
                        onClick={() => setIsNoteDialogOpen(true)}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Ajouter une note
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {currentFournisseur.notes && currentFournisseur.notes.length > 0 ? (
                      <div className="space-y-4">
                        {currentFournisseur.notes.map((note, index) => (
                          <div
                            key={index}
                            className="border border-[#242f3a]/20 rounded-lg p-4 bg-gray-50"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <p className="text-sm font-medium text-gray-900">
                                {note.auteur}
                              </p>
                              <p className="text-xs text-gray-500">
                                {format(new Date(note.date), "d MMM yyyy", { locale: fr })}
                              </p>
                            </div>
                            <p className="text-sm text-gray-700">{note.contenu}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-8">
                        Aucune note pour ce fournisseur
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-gray-900">Documents</CardTitle>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-[#242f3a]/30"
                        onClick={handleFileUpload}
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Uploader
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <input
                      ref={(el) => setFileInputRef(el)}
                      type="file"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    {currentFournisseur.documents && currentFournisseur.documents.length > 0 ? (
                      <div className="space-y-2">
                        {currentFournisseur.documents.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between border border-[#242f3a]/20 rounded-lg p-3 hover:bg-[#242f3a]/5"
                          >
                            <div className="flex items-center gap-3">
                              <FileText className="h-5 w-5 text-[#bca627]" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">{doc.nom}</p>
                                <p className="text-xs text-gray-500">
                                  {format(new Date(doc.date), "d MMM yyyy", { locale: fr })}
                                </p>
                              </div>
                            </div>
                            {doc.url && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDownloadDocument(doc)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-8">
                        Aucun document pour ce fournisseur
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </BlurFade>

        {/* Dialog Ajouter une note */}
        <Dialog open={isNoteDialogOpen} onOpenChange={setIsNoteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ajouter une note</DialogTitle>
              <DialogDescription>
                Ajoutez une note pour ce fournisseur
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="note-contenu">Contenu de la note *</Label>
                <Textarea
                  id="note-contenu"
                  value={noteForm.contenu}
                  onChange={(e) => setNoteForm({ contenu: e.target.value })}
                  placeholder="Saisissez votre note..."
                  className="bg-white border-[#242f3a]/30 min-h-[100px]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsNoteDialogOpen(false);
                    setNoteForm({ contenu: "" });
                  }}
                >
                  Annuler
                </Button>
                <Button
                  className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                  onClick={handleAjouterNote}
                >
                  Ajouter la note
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Dialog Modifier fournisseur */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Modifier le fournisseur</DialogTitle>
              <DialogDescription>
                Modifiez les informations du fournisseur
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-nom">Nom du fournisseur *</Label>
                <Input
                  id="edit-nom"
                  value={currentFournisseur.nom}
                  onChange={(e) => {
                    setFournisseurs((prev) =>
                      prev.map((f) =>
                        f.id === currentFournisseur.id ? { ...f, nom: e.target.value } : f
                      )
                    );
                  }}
                  className="bg-white border-[#242f3a]/30"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-contact">Contact</Label>
                  <Input
                    id="edit-contact"
                    value={currentFournisseur.contact || ""}
                    onChange={(e) => {
                      setFournisseurs((prev) =>
                        prev.map((f) =>
                          f.id === currentFournisseur.id
                            ? { ...f, contact: e.target.value || undefined }
                            : f
                        )
                      );
                    }}
                    className="bg-white border-[#242f3a]/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-telephone">Téléphone</Label>
                  <Input
                    id="edit-telephone"
                    value={currentFournisseur.telephone || ""}
                    onChange={(e) => {
                      setFournisseurs((prev) =>
                        prev.map((f) =>
                          f.id === currentFournisseur.id
                            ? { ...f, telephone: e.target.value || undefined }
                            : f
                        )
                      );
                    }}
                    className="bg-white border-[#242f3a]/30"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={currentFournisseur.email || ""}
                  onChange={(e) => {
                    setFournisseurs((prev) =>
                      prev.map((f) =>
                        f.id === currentFournisseur.id
                          ? { ...f, email: e.target.value || undefined }
                          : f
                      )
                    );
                  }}
                  className="bg-white border-[#242f3a]/30"
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                >
                  Annuler
                </Button>
                <Button
                  className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                  onClick={() => {
                    toast.success("Fournisseur modifié avec succès !");
                    setIsEditDialogOpen(false);
                  }}
                >
                  Enregistrer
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
const Fournisseurs = () => {
  const { id } = useParams<{ id: string }>();

  if (id) {
    return <FournisseurDetail />;
  }

  return <FournisseursListe />;
};

export default Fournisseurs;

