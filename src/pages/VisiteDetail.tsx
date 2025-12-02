import React, { useState, useMemo, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardLayout } from "@/components/DashboardLayout";
import { BlurFade } from "@/components/ui/blur-fade";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Building2,
  CheckCircle2,
  Camera,
  FileText,
  Edit,
  Save,
  Plus,
  X,
  Trash2,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale/fr";
import { toast } from "sonner";
import { type VisiteChantier, type ChecklistItem, type Photo } from "@/data/visites";
import { useProjets } from "@/contexts/ProjetsContext";
import { useVisites } from "@/contexts/VisitesContext";

const VisiteDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projets } = useProjets();
  const { visites, updateVisite } = useVisites();
  const [isEditing, setIsEditing] = useState(false);
  const [editedObjectif, setEditedObjectif] = useState("");
  const [editedCompteRendu, setEditedCompteRendu] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newChecklistItem, setNewChecklistItem] = useState("");

  const visite = useMemo(() => visites.find((v) => v.id === id), [visites, id]);
  const projet = useMemo(() => projets.find((p) => p.id === visite?.projetId), [projets, visite]);

  const [checklist, setChecklist] = useState<ChecklistItem[]>(visite?.checklist || []);
  const [photos, setPhotos] = useState<Photo[]>(visite?.photos || []);

  // Initialiser les états d'édition quand la visite change
  useEffect(() => {
    if (visite) {
      setEditedObjectif(visite.objectif || "");
      setEditedCompteRendu(visite.compteRendu || "");
      setChecklist(visite.checklist || []);
      setPhotos(visite.photos || []);
    }
  }, [visite]);

  if (!visite) {
    return (
      <DashboardLayout>
        <div className="space-y-6 text-gray-900">
          <div className="text-center py-12">
            <Building2 className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p className="text-gray-500">Visite introuvable</p>
            <Button
              variant="outline"
              onClick={() => navigate("/planning")}
              className="mt-4"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour au planning
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const getTypeBadge = (type: VisiteChantier["type"]) => {
    const configs = {
      inspection: { label: "Inspection", className: "bg-blue-100 text-blue-700 border-blue-300" },
      suivi: { label: "Suivi", className: "bg-[#bca627]/10 text-[#bca627] border-[#bca627]/30" },
      réception: { label: "Réception", className: "bg-green-100 text-green-700 border-green-300" },
    };
    const config = configs[type];
    return <Badge className={`${config.className} text-xs`}>{config.label}</Badge>;
  };

  const handleToggleChecklist = (itemId: string) => {
    const updatedChecklist = checklist.map((item) =>
      item.id === itemId
        ? {
            ...item,
            statut: item.statut === "fait" ? "à_faire" : "fait",
          }
        : item
    );
    setChecklist(updatedChecklist);
    
    // Sauvegarder immédiatement
    if (visite) {
      updateVisite(visite.id, { checklist: updatedChecklist });
    }
    toast.success("Checklist mise à jour");
  };

  const handleAddChecklistItem = () => {
    if (!newChecklistItem.trim()) {
      toast.error("Veuillez saisir un libellé pour l'item");
      return;
    }
    const nouveauItem: ChecklistItem = {
      id: crypto.randomUUID(),
      libelle: newChecklistItem.trim(),
      statut: "à_faire",
    };
    const updatedChecklist = [...checklist, nouveauItem];
    setChecklist(updatedChecklist);
    setNewChecklistItem("");
    
    // Sauvegarder immédiatement
    if (visite) {
      updateVisite(visite.id, { checklist: updatedChecklist });
    }
    toast.success("Item ajouté à la checklist");
  };

  const handleDeleteChecklistItem = (itemId: string) => {
    const updatedChecklist = checklist.filter((item) => item.id !== itemId);
    setChecklist(updatedChecklist);
    
    // Sauvegarder immédiatement
    if (visite) {
      updateVisite(visite.id, { checklist: updatedChecklist });
    }
    toast.success("Item supprimé de la checklist");
  };

  const handleUploadPhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0) return;
    const file = event.target.files[0];
    
    // Vérifier le type de fichier
    if (!file.type.startsWith("image/")) {
      toast.error("Veuillez sélectionner une image");
      return;
    }
    
    const nouvellePhoto: Photo = {
      id: crypto.randomUUID(),
      url: URL.createObjectURL(file),
      nom: file.name,
      date: new Date().toISOString().split("T")[0],
      description: "",
    };
    const updatedPhotos = [...photos, nouvellePhoto];
    setPhotos(updatedPhotos);
    
    // Sauvegarder immédiatement
    if (visite) {
      updateVisite(visite.id, { photos: updatedPhotos });
    }
    
    toast.success("Photo ajoutée avec succès");
    
    // Réinitialiser l'input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDeletePhoto = (photoId: string) => {
    const updatedPhotos = photos.filter((p) => p.id !== photoId);
    setPhotos(updatedPhotos);
    
    // Sauvegarder immédiatement
    if (visite) {
      updateVisite(visite.id, { photos: updatedPhotos });
    }
    
    toast.success("Photo supprimée");
  };

  const handleSave = () => {
    if (visite) {
      updateVisite(visite.id, {
        objectif: editedObjectif,
        compteRendu: editedCompteRendu,
        checklist,
        photos,
      });
    }
    setIsEditing(false);
    toast.success("Visite mise à jour");
  };

  const handleGenerateCompteRendu = () => {
    const itemsFait = checklist.filter((item) => item.statut === "fait").length;
    const itemsTotal = checklist.length;
    const compteRenduAuto = `VISITE CHANTIER - COMPTE-RENDU
${"=".repeat(50)}

Date: ${format(parseISO(visite.date), "d MMMM yyyy", { locale: fr })} à ${visite.heure}
Projet: ${visite.projet}
Chantier: ${visite.chantier}
Adresse: ${visite.adresse}
Type: ${visite.type}

OBJECTIF:
${editedObjectif || visite.objectif || "Non défini"}

CHECKLIST TERRAIN:
${itemsFait}/${itemsTotal} items complétés
${checklist.length > 0 ? checklist.map((item) => {
  const status = item.statut === "fait" ? "✓ Fait" : item.statut === "non_applicable" ? "N/A" : "○ À faire";
  return `- ${item.libelle}: ${status}`;
}).join("\n") : "Aucun item dans la checklist"}

PHOTOS:
${photos.length > 0 ? `${photos.length} photo(s) ajoutée(s)\n${photos.map((p) => `  - ${p.nom} (${format(parseISO(p.date), "d MMM yyyy", { locale: fr })})`).join("\n")}` : "Aucune photo ajoutée"}

${editedCompteRendu ? `\nCOMMENTAIRES:\n${editedCompteRendu}` : ""}

---
Généré automatiquement le ${format(new Date(), "d MMMM yyyy à HH:mm", { locale: fr })}
`;
    setEditedCompteRendu(compteRenduAuto);
    toast.success("Compte-rendu généré automatiquement");
  };

  const handleGeneratePDF = () => {
    if (!visite) return;
    
    const itemsFait = checklist.filter((item) => item.statut === "fait").length;
    const itemsTotal = checklist.length;
    const compteRendu = editedCompteRendu || visite.compteRendu || "Aucun compte-rendu";
    
    // Créer le contenu HTML pour le PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Compte-rendu - ${visite.titre}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #242f3a; border-bottom: 2px solid #bca627; padding-bottom: 10px; }
            .info { margin: 20px 0; }
            .checklist { margin: 20px 0; }
            .photos { margin: 20px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #242f3a; color: white; }
          </style>
        </head>
        <body>
          <h1>COMPTE-RENDU DE VISITE</h1>
          <div class="info">
            <p><strong>Date:</strong> ${format(parseISO(visite.date), "d MMMM yyyy", { locale: fr })} à ${visite.heure}</p>
            <p><strong>Projet:</strong> ${visite.projet}</p>
            <p><strong>Chantier:</strong> ${visite.chantier}</p>
            <p><strong>Adresse:</strong> ${visite.adresse}</p>
            <p><strong>Type:</strong> ${visite.type}</p>
          </div>
          <div>
            <h2>Objectif</h2>
            <p>${editedObjectif || visite.objectif || "Non défini"}</p>
          </div>
          <div class="checklist">
            <h2>Checklist terrain (${itemsFait}/${itemsTotal})</h2>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                ${checklist.map((item) => `
                  <tr>
                    <td>${item.libelle}</td>
                    <td>${item.statut === "fait" ? "✓ Fait" : item.statut === "non_applicable" ? "N/A" : "À faire"}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
          <div class="photos">
            <h2>Photos (${photos.length})</h2>
            ${photos.length > 0 ? photos.map((p) => `<p>- ${p.nom} (${format(parseISO(p.date), "d MMM yyyy", { locale: fr })})</p>`).join("") : "<p>Aucune photo</p>"}
          </div>
          <div>
            <h2>Compte-rendu</h2>
            <pre style="white-space: pre-wrap; background: #f5f5f5; padding: 15px; border-radius: 5px;">${compteRendu}</pre>
          </div>
        </body>
      </html>
    `;
    
    // Ouvrir une nouvelle fenêtre pour imprimer/PDF
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.onload = () => {
        printWindow.print();
      };
      toast.success("Génération du PDF en cours...");
    } else {
      toast.error("Impossible d'ouvrir la fenêtre d'impression");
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
              onClick={() => navigate("/planning")}
              className="text-gray-700 hover:text-gray-900"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
                {visite.titre}
              </h1>
              <div className="flex items-center gap-4 mt-2">
                {getTypeBadge(visite.type)}
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4" />
                  {format(parseISO(visite.date), "EEEE d MMMM yyyy", { locale: fr })}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="h-4 w-4" />
                  {visite.heure}
                  {visite.duree && ` (${visite.duree} min)`}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                    className="border-[#242f3a]/30"
                  >
                    Annuler
                  </Button>
                  <Button
                    className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                    onClick={handleSave}
                  >
                    <Save className="mr-2 h-4 w-4" />
                    Enregistrer
                  </Button>
                </>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(true)}
                  className="border-[#242f3a]/30"
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Modifier
                </Button>
              )}
            </div>
          </div>
        </BlurFade>

        {/* Informations principales */}
        <BlurFade inView delay={0.1}>
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border border-[#242f3a]/20 bg-white">
              <CardHeader>
                <CardTitle className="text-gray-900">Informations générales</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Projet</p>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-[#bca627]" />
                    <p className="font-semibold text-gray-900">{visite.projet}</p>
                    {projet && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/projets/${projet.id}`)}
                        className="text-[#bca627] hover:text-[#bca627]/80"
                      >
                        Voir le projet
                      </Button>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Chantier</p>
                  <p className="font-semibold text-gray-900">{visite.chantier}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Adresse</p>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#bca627]" />
                    <p className="text-gray-900">{visite.adresse}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-[#242f3a]/20 bg-white">
              <CardHeader>
                <CardTitle className="text-gray-900">Objectif de la visite</CardTitle>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <Textarea
                    value={editedObjectif}
                    onChange={(e) => setEditedObjectif(e.target.value)}
                    placeholder="Définir l'objectif de la visite..."
                    className="bg-white border-[#242f3a]/30 min-h-[100px]"
                  />
                ) : (
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {visite.objectif || editedObjectif || "Aucun objectif défini"}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </BlurFade>

        {/* Tabs */}
        <BlurFade inView delay={0.2}>
          <Tabs defaultValue="checklist" className="w-full">
            <TabsList className="bg-white border-[#242f3a]/20">
              <TabsTrigger
                value="checklist"
                className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]"
              >
                Checklist terrain
              </TabsTrigger>
              <TabsTrigger
                value="photos"
                className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]"
              >
                Photos ({photos.length})
              </TabsTrigger>
              <TabsTrigger
                value="compte-rendu"
                className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]"
              >
                Compte-rendu
              </TabsTrigger>
            </TabsList>

            {/* Checklist */}
            <TabsContent value="checklist" className="space-y-6 mt-4">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-gray-900">Checklist terrain</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  {checklist.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <p>Aucun item dans la checklist</p>
                      <p className="text-sm mt-2">Ajoutez des items comme "Avancement OK", "Photos prises", "Matériaux livrés", "Anomalies", etc.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 mb-4">
                      {checklist.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 p-3 border border-[#242f3a]/20 rounded-lg hover:bg-[#242f3a]/5 transition-colors"
                        >
                          <Checkbox
                            checked={item.statut === "fait"}
                            onCheckedChange={() => handleToggleChecklist(item.id)}
                            className="data-[state=checked]:bg-[#bca627] data-[state=checked]:border-[#bca627]"
                          />
                          <div className="flex-1">
                            <p
                              className={`${
                                item.statut === "fait"
                                  ? "line-through text-gray-500"
                                  : "text-gray-900 font-medium"
                              }`}
                            >
                              {item.libelle}
                            </p>
                          </div>
                          {item.statut === "fait" && (
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteChecklistItem(item.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Formulaire pour ajouter un item */}
                  <div className="flex gap-2 border-t border-[#242f3a]/20 pt-4">
                    <Input
                      value={newChecklistItem}
                      onChange={(e) => setNewChecklistItem(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddChecklistItem();
                        }
                      }}
                      placeholder="Ajouter un item à la checklist..."
                      className="flex-1 border-[#242f3a]/30"
                    />
                    <Button
                      onClick={handleAddChecklistItem}
                      className="bg-gradient-to-r from-[#242f3a] to-[#bca627] text-white"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Photos */}
            <TabsContent value="photos" className="space-y-6 mt-4">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-gray-900">Photos</CardTitle>
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        multiple
                        onChange={handleUploadPhoto}
                        className="hidden"
                        ref={fileInputRef}
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        className="border-[#242f3a]/30"
                      >
                        <Camera className="mr-2 h-4 w-4" />
                        Ajouter une photo
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {photos.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Camera className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                      <p>Aucune photo ajoutée</p>
                      <Button
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-4 border-[#242f3a]/30"
                      >
                        <Camera className="mr-2 h-4 w-4" />
                        Ajouter une photo
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {photos.map((photo) => (
                        <div key={photo.id} className="relative group">
                          <div className="relative aspect-square">
                            <img
                              src={photo.url}
                              alt={photo.nom}
                              className="w-full h-full object-cover rounded-lg border border-[#242f3a]/20"
                            />
                            <Button
                              variant="destructive"
                              size="sm"
                              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0"
                              onClick={() => handleDeletePhoto(photo.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="mt-2">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {photo.nom}
                            </p>
                            <p className="text-xs text-gray-500">
                              {format(parseISO(photo.date), "d MMM yyyy", { locale: fr })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Compte-rendu */}
            <TabsContent value="compte-rendu" className="space-y-6 mt-4">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-gray-900">Compte-rendu</CardTitle>
                    <div className="flex gap-2">
                      {isEditing && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleGenerateCompteRendu}
                          className="border-[#242f3a]/30"
                        >
                          <FileText className="mr-2 h-4 w-4" />
                          Générer automatiquement
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleGeneratePDF}
                        className="border-[#242f3a]/30"
                      >
                        <FileText className="mr-2 h-4 w-4" />
                        Générer PDF
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      value={editedCompteRendu}
                      onChange={(e) => setEditedCompteRendu(e.target.value)}
                      placeholder="Rédiger le compte-rendu de la visite..."
                      className="bg-white border-[#242f3a]/30 min-h-[300px] font-mono text-sm"
                    />
                  ) : (
                    <div className="prose max-w-none">
                      <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded-lg border border-[#242f3a]/20">
                        {visite.compteRendu || editedCompteRendu || "Aucun compte-rendu rédigé"}
                      </pre>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </BlurFade>
      </div>
    </DashboardLayout>
  );
};

export default VisiteDetail;

