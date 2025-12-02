import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  Settings,
  Users,
  List,
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  X,
  CheckCircle2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";

// Interfaces
interface Utilisateur {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: "admin" | "responsable_programme" | "administratif" | "technique";
  actif: boolean;
}

interface ParametreListe {
  id: string;
  libelle: string;
  ordre?: number;
  actif: boolean;
}

// Données initiales
const utilisateursInitiaux: Utilisateur[] = [
  {
    id: "1",
    nom: "Dupont",
    prenom: "Jean",
    email: "jean.dupont@proinvestimmo.fr",
    role: "admin",
    actif: true,
  },
  {
    id: "2",
    nom: "Martin",
    prenom: "Marie",
    email: "marie.martin@proinvestimmo.fr",
    role: "responsable_programme",
    actif: true,
  },
  {
    id: "3",
    nom: "Bernard",
    prenom: "Pierre",
    email: "pierre.bernard@proinvestimmo.fr",
    role: "administratif",
    actif: true,
  },
  {
    id: "4",
    nom: "Leroy",
    prenom: "Sophie",
    email: "sophie.leroy@proinvestimmo.fr",
    role: "technique",
    actif: false,
  },
];

const statutsProjetInitiaux: ParametreListe[] = [
  { id: "1", libelle: "Brouillon", ordre: 1, actif: true },
  { id: "2", libelle: "En étude", ordre: 2, actif: true },
  { id: "3", libelle: "En travaux", ordre: 3, actif: true },
  { id: "4", libelle: "En commercialisation", ordre: 4, actif: true },
  { id: "5", libelle: "Terminé", ordre: 5, actif: true },
];

const statutsChantierInitiaux: ParametreListe[] = [
  { id: "1", libelle: "Planifié", ordre: 1, actif: true },
  { id: "2", libelle: "En cours", ordre: 2, actif: true },
  { id: "3", libelle: "En pause", ordre: 3, actif: true },
  { id: "4", libelle: "Terminé", ordre: 4, actif: true },
  { id: "5", libelle: "Archivé", ordre: 5, actif: true },
];

const categoriesDepensesInitiaux: ParametreListe[] = [
  { id: "1", libelle: "Gros œuvre", ordre: 1, actif: true },
  { id: "2", libelle: "Second œuvre", ordre: 2, actif: true },
  { id: "3", libelle: "Honoraires", ordre: 3, actif: true },
  { id: "4", libelle: "Équipements", ordre: 4, actif: true },
  { id: "5", libelle: "Autres", ordre: 5, actif: true },
];

const typesVisitesInitiaux: ParametreListe[] = [
  { id: "1", libelle: "Réunion fournisseur", ordre: 1, actif: true },
  { id: "2", libelle: "Contrôle chantier", ordre: 2, actif: true },
  { id: "3", libelle: "Remise de clés", ordre: 3, actif: true },
  { id: "4", libelle: "Inspection", ordre: 4, actif: true },
  { id: "5", libelle: "Suivi", ordre: 5, actif: true },
  { id: "6", libelle: "Réception", ordre: 6, actif: true },
];

const Parametres = () => {
  const [activeTab, setActiveTab] = useState("utilisateurs");
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>(utilisateursInitiaux);
  const [statutsProjet, setStatutsProjet] = useState<ParametreListe[]>(statutsProjetInitiaux);
  const [statutsChantier, setStatutsChantier] = useState<ParametreListe[]>(statutsChantierInitiaux);
  const [categoriesDepenses, setCategoriesDepenses] = useState<ParametreListe[]>(categoriesDepensesInitiaux);
  const [typesVisites, setTypesVisites] = useState<ParametreListe[]>(typesVisitesInitiaux);

  // États pour les dialogs
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Utilisateur | null>(null);
  const [editingParametre, setEditingParametre] = useState<{ type: string; item: ParametreListe | null }>({ type: "", item: null });

  // Formulaires
  const [userForm, setUserForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    role: "administratif" as Utilisateur["role"],
  });

  const [parametreForm, setParametreForm] = useState({
    libelle: "",
    ordre: 0,
  });

  const getRoleLabel = (role: Utilisateur["role"]) => {
    const labels = {
      admin: "Administrateur",
      responsable_programme: "Responsable de programme",
      administratif: "Administratif",
      technique: "Technique",
    };
    return labels[role];
  };

  const getRoleBadge = (role: Utilisateur["role"]) => {
    const configs = {
      admin: { className: "bg-red-100 text-red-700 border-red-300" },
      responsable_programme: { className: "bg-blue-100 text-blue-700 border-blue-300" },
      administratif: { className: "bg-green-100 text-green-700 border-green-300" },
      technique: { className: "bg-orange-100 text-orange-700 border-orange-300" },
    };
    const config = configs[role];
    return <Badge className={`${config.className} text-xs`}>{getRoleLabel(role)}</Badge>;
  };

  const handleAjouterUtilisateur = () => {
    setUserForm({ nom: "", prenom: "", email: "", role: "administratif" });
    setSelectedUser(null);
    setIsUserDialogOpen(true);
  };

  const handleModifierUtilisateur = (user: Utilisateur) => {
    setUserForm({
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      role: user.role,
    });
    setSelectedUser(user);
    setIsUserDialogOpen(true);
  };

  const handleSauvegarderUtilisateur = () => {
    if (!userForm.nom || !userForm.prenom || !userForm.email) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }

    if (selectedUser) {
      setUtilisateurs((prev) =>
        prev.map((u) =>
          u.id === selectedUser.id
            ? { ...u, nom: userForm.nom, prenom: userForm.prenom, email: userForm.email, role: userForm.role }
            : u
        )
      );
      toast.success("Utilisateur modifié");
    } else {
      const nouvelUtilisateur: Utilisateur = {
        id: crypto.randomUUID(),
        nom: userForm.nom,
        prenom: userForm.prenom,
        email: userForm.email,
        role: userForm.role,
        actif: true,
      };
      setUtilisateurs((prev) => [...prev, nouvelUtilisateur]);
      toast.success("Utilisateur ajouté");
    }
    setIsUserDialogOpen(false);
  };

  const handleDesactiverUtilisateur = (user: Utilisateur) => {
    setUtilisateurs((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, actif: !u.actif } : u))
    );
    toast.success(`Utilisateur ${user.actif ? "désactivé" : "réactivé"}`);
  };

  const handleAjouterParametre = (type: string) => {
    setParametreForm({ libelle: "", ordre: 0 });
    setEditingParametre({ type, item: null });
    setIsEditDialogOpen(true);
  };

  const handleModifierParametre = (type: string, item: ParametreListe) => {
    setParametreForm({ libelle: item.libelle, ordre: item.ordre || 0 });
    setEditingParametre({ type, item });
    setIsEditDialogOpen(true);
  };

  const handleSauvegarderParametre = () => {
    if (!parametreForm.libelle) {
      toast.error("Veuillez remplir le libellé");
      return;
    }

    const { type, item } = editingParametre;
    if (!type) return;

    const updateList = (list: ParametreListe[], setter: (list: ParametreListe[]) => void) => {
      if (item) {
        setter(list.map((i) => (i.id === item.id ? { ...i, libelle: parametreForm.libelle, ordre: parametreForm.ordre } : i)));
        toast.success("Paramètre modifié");
      } else {
        const nouveau: ParametreListe = {
          id: crypto.randomUUID(),
          libelle: parametreForm.libelle,
          ordre: parametreForm.ordre || list.length + 1,
          actif: true,
        };
        setter([...list, nouveau]);
        toast.success("Paramètre ajouté");
      }
    };

    switch (type) {
      case "statutsProjet":
        updateList(statutsProjet, setStatutsProjet);
        break;
      case "statutsChantier":
        updateList(statutsChantier, setStatutsChantier);
        break;
      case "categoriesDepenses":
        updateList(categoriesDepenses, setCategoriesDepenses);
        break;
      case "typesVisites":
        updateList(typesVisites, setTypesVisites);
        break;
    }

    setIsEditDialogOpen(false);
  };

  const handleToggleActifParametre = (type: string, item: ParametreListe) => {
    const updateList = (list: ParametreListe[], setter: (list: ParametreListe[]) => void) => {
      setter(list.map((i) => (i.id === item.id ? { ...i, actif: !i.actif } : i)));
    };

    switch (type) {
      case "statutsProjet":
        updateList(statutsProjet, setStatutsProjet);
        break;
      case "statutsChantier":
        updateList(statutsChantier, setStatutsChantier);
        break;
      case "categoriesDepenses":
        updateList(categoriesDepenses, setCategoriesDepenses);
        break;
      case "typesVisites":
        updateList(typesVisites, setTypesVisites);
        break;
    }
    toast.success(`Paramètre ${item.actif ? "désactivé" : "réactivé"}`);
  };

  const renderParametreList = (
    items: ParametreListe[],
    type: string,
    title: string
  ) => {
    return (
      <Card className="border border-[#242f3a]/20 bg-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-gray-900">{title}</CardTitle>
            <Button
              size="sm"
              onClick={() => handleAjouterParametre(type)}
              className="bg-[#242f3a] hover:bg-[#242f3a]/90 text-white"
            >
              <Plus className="mr-2 h-4 w-4" />
              Ajouter
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-[#242f3a]/20">
                <TableHead>Ordre</TableHead>
                <TableHead>Libellé</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items
                .sort((a, b) => (a.ordre || 0) - (b.ordre || 0))
                .map((item) => (
                  <TableRow key={item.id} className="border-[#242f3a]/20">
                    <TableCell>{item.ordre || "-"}</TableCell>
                    <TableCell className="font-medium">{item.libelle}</TableCell>
                    <TableCell>
                      <Badge
                        className={`text-xs ${
                          item.actif
                            ? "bg-green-100 text-green-700 border-green-300"
                            : "bg-gray-100 text-gray-700 border-gray-300"
                        }`}
                      >
                        {item.actif ? "Actif" : "Inactif"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleModifierParametre(type, item)}
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleToggleActifParametre(type, item)}
                          >
                            {item.actif ? (
                              <>
                                <X className="mr-2 h-4 w-4" />
                                Désactiver
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Activer
                              </>
                            )}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-gray-900">
        {/* Header */}
        <BlurFade inView>
          <div>
            <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
              Paramètres
            </h1>
            <p className="text-sm text-gray-600">
              Gérez les utilisateurs et paramétrez les listes de l'application
            </p>
          </div>
        </BlurFade>

        {/* Tabs */}
        <BlurFade inView delay={0.1}>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="bg-white border-[#242f3a]/20">
              <TabsTrigger
                value="utilisateurs"
                className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]"
              >
                <Users className="mr-2 h-4 w-4" />
                Utilisateurs & Rôles
              </TabsTrigger>
              <TabsTrigger
                value="parametres"
                className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]"
              >
                <List className="mr-2 h-4 w-4" />
                Listes & Statuts
              </TabsTrigger>
            </TabsList>

            {/* Onglet Utilisateurs */}
            <TabsContent value="utilisateurs" className="space-y-6">
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-gray-900">Gestion des utilisateurs</CardTitle>
                      <CardDescription className="text-gray-600">
                        Ajoutez, modifiez ou désactivez des utilisateurs et leurs rôles
                      </CardDescription>
                    </div>
                    <Button
                      onClick={handleAjouterUtilisateur}
                      className="bg-gradient-to-r from-[#242f3a] to-[#bca627] hover:from-[#242f3a] hover:to-[#bca627]/90 text-white border-0"
                    >
                      <UserPlus className="mr-2 h-4 w-4" />
                      Ajouter un utilisateur
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow className="border-[#242f3a]/20">
                        <TableHead>Nom</TableHead>
                        <TableHead>Prénom</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Rôle</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {utilisateurs.map((user) => (
                        <TableRow
                          key={user.id}
                          className={`border-[#242f3a]/20 ${!user.actif ? "opacity-50" : ""}`}
                        >
                          <TableCell className="font-medium">{user.nom}</TableCell>
                          <TableCell>{user.prenom}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{getRoleBadge(user.role)}</TableCell>
                          <TableCell>
                            <Badge
                              className={`text-xs ${
                                user.actif
                                  ? "bg-green-100 text-green-700 border-green-300"
                                  : "bg-gray-100 text-gray-700 border-gray-300"
                              }`}
                            >
                              {user.actif ? "Actif" : "Inactif"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => handleModifierUtilisateur(user)}
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Modifier
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDesactiverUtilisateur(user)}
                                >
                                  {user.actif ? (
                                    <>
                                      <X className="mr-2 h-4 w-4" />
                                      Désactiver
                                    </>
                                  ) : (
                                    <>
                                      <CheckCircle2 className="mr-2 h-4 w-4" />
                                      Réactiver
                                    </>
                                  )}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Onglet Paramètres */}
            <TabsContent value="parametres" className="space-y-6">
              {renderParametreList(statutsProjet, "statutsProjet", "Statuts de projet")}
              {renderParametreList(statutsChantier, "statutsChantier", "Statuts de chantier")}
              {renderParametreList(categoriesDepenses, "categoriesDepenses", "Catégories de dépenses")}
              {renderParametreList(typesVisites, "typesVisites", "Types de visites")}
            </TabsContent>
          </Tabs>
        </BlurFade>

        {/* Dialog Utilisateur */}
        <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedUser ? "Modifier l'utilisateur" : "Ajouter un utilisateur"}
              </DialogTitle>
              <DialogDescription>
                {selectedUser
                  ? "Modifiez les informations de l'utilisateur"
                  : "Ajoutez un nouvel utilisateur à l'application"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Nom</label>
                <Input
                  value={userForm.nom}
                  onChange={(e) => setUserForm({ ...userForm, nom: e.target.value })}
                  className="border-[#242f3a]/30"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Prénom</label>
                <Input
                  value={userForm.prenom}
                  onChange={(e) => setUserForm({ ...userForm, prenom: e.target.value })}
                  className="border-[#242f3a]/30"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Email</label>
                <Input
                  type="email"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="border-[#242f3a]/30"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Rôle</label>
                <Select
                  value={userForm.role}
                  onValueChange={(value: Utilisateur["role"]) =>
                    setUserForm({ ...userForm, role: value })
                  }
                >
                  <SelectTrigger className="border-[#242f3a]/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrateur</SelectItem>
                    <SelectItem value="responsable_programme">Responsable de programme</SelectItem>
                    <SelectItem value="administratif">Administratif</SelectItem>
                    <SelectItem value="technique">Technique</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsUserDialogOpen(false)}
                  className="border-[#242f3a]/30"
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleSauvegarderUtilisateur}
                  className="bg-gradient-to-r from-[#242f3a] to-[#bca627] text-white"
                >
                  {selectedUser ? "Modifier" : "Ajouter"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Dialog Paramètre */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingParametre.item ? "Modifier le paramètre" : "Ajouter un paramètre"}
              </DialogTitle>
              <DialogDescription>
                {editingParametre.item
                  ? "Modifiez les informations du paramètre"
                  : "Ajoutez un nouveau paramètre à la liste"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Libellé</label>
                <Input
                  value={parametreForm.libelle}
                  onChange={(e) => setParametreForm({ ...parametreForm, libelle: e.target.value })}
                  className="border-[#242f3a]/30"
                  placeholder="Ex: En cours, Terminé, etc."
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Ordre</label>
                <Input
                  type="number"
                  value={parametreForm.ordre}
                  onChange={(e) =>
                    setParametreForm({ ...parametreForm, ordre: parseInt(e.target.value) || 0 })
                  }
                  className="border-[#242f3a]/30"
                  placeholder="Ordre d'affichage"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                  className="border-[#242f3a]/30"
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleSauvegarderParametre}
                  className="bg-gradient-to-r from-[#242f3a] to-[#bca627] text-white"
                >
                  {editingParametre.item ? "Modifier" : "Ajouter"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Parametres;

