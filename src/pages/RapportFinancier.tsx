import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  TrendingUp,
  DollarSign,
  Receipt,
  Building2,
  Calendar,
  Download,
  FileText,
  BarChart3,
  PieChart as PieChartIcon,
  Euro,
  ArrowUpDown,
  CheckCircle2,
  Clock,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import { format, startOfMonth, endOfMonth, subMonths, startOfYear, endOfYear } from "date-fns";
import { fr } from "date-fns/locale/fr";

interface FactureProjet {
  id: string;
  numero: string;
  date: string;
  projet: string;
  fournisseur: string;
  montant: number;
  statut: "à_valider" | "à_payer" | "payée" | "en_retard";
  categorie: "gros_œuvre" | "second_œuvre" | "honoraires" | "équipements" | "autres";
}

interface ProjetFinancier {
  id: string;
  nom: string;
  budget: number;
  depense: number;
  reste: number;
}

// Génération de données de démonstration avec dates récentes
const generateFacturesData = (): FactureProjet[] => {
  const aujourdhui = new Date();
  const factures: FactureProjet[] = [];
  
  // Factures du mois actuel
  const ceMois = format(aujourdhui, "yyyy-MM");
  
  factures.push(
    {
      id: "1",
      numero: "FAC-2024-001",
      date: `${ceMois}-15`,
      projet: "Résidence Les Jardins",
      fournisseur: "BTP Construction",
      montant: 125000,
      statut: "payée",
      categorie: "gros_œuvre",
    },
    {
      id: "2",
      numero: "FAC-2024-002",
      date: `${ceMois}-18`,
      projet: "Résidence Les Jardins",
      fournisseur: "Électricité Pro",
      montant: 85000,
      statut: "payée",
      categorie: "second_œuvre",
    },
    {
      id: "3",
      numero: "FAC-2024-003",
      date: `${ceMois}-20`,
      projet: "Immeuble Le Panorama",
      fournisseur: "Isolation Plus",
      montant: 189000,
      statut: "à_payer",
      categorie: "second_œuvre",
    },
    {
      id: "4",
      numero: "FAC-2024-004",
      date: `${ceMois}-22`,
      projet: "Centre Commercial Les Halles",
      fournisseur: "BTP Construction",
      montant: 320000,
      statut: "payée",
      categorie: "gros_œuvre",
    },
    {
      id: "5",
      numero: "FAC-2024-005",
      date: `${ceMois}-25`,
      projet: "Résidence Le Parc",
      fournisseur: "Électricité Pro",
      montant: 120000,
      statut: "à_payer",
      categorie: "second_œuvre",
    },
    {
      id: "6",
      numero: "FAC-2024-006",
      date: `${ceMois}-28`,
      projet: "Résidence Les Jardins",
      fournisseur: "Plomberie Express",
      montant: 52000,
      statut: "payée",
      categorie: "second_œuvre",
    }
  );

  // Factures des mois précédents
  for (let i = 1; i <= 5; i++) {
    const moisDate = subMonths(aujourdhui, i);
    const moisStr = format(moisDate, "yyyy-MM");
    
    factures.push(
      {
        id: `f-${i}-1`,
        numero: `FAC-${format(moisDate, "yyyy")}-${String(i * 10 + 1).padStart(3, "0")}`,
        date: `${moisStr}-10`,
        projet: "Résidence Les Jardins",
        fournisseur: "BTP Construction",
        montant: 150000 + i * 10000,
        statut: "payée",
        categorie: "gros_œuvre",
      },
      {
        id: `f-${i}-2`,
        numero: `FAC-${format(moisDate, "yyyy")}-${String(i * 10 + 2).padStart(3, "0")}`,
        date: `${moisStr}-20`,
        projet: "Immeuble Le Panorama",
        fournisseur: "Électricité Pro",
        montant: 80000 + i * 5000,
        statut: i <= 2 ? "payée" : "à_payer",
        categorie: "second_œuvre",
      },
      {
        id: `f-${i}-3`,
        numero: `FAC-${format(moisDate, "yyyy")}-${String(i * 10 + 3).padStart(3, "0")}`,
        date: `${moisStr}-25`,
        projet: "Centre Commercial Les Halles",
        fournisseur: "Isolation Plus",
        montant: 200000 + i * 15000,
        statut: "payée",
        categorie: "gros_œuvre",
      }
    );
  }

  return factures;
};

const facturesData = generateFacturesData();

// Calculer les dépenses réelles à partir des factures
const calculateProjetsData = (factures: FactureProjet[]): ProjetFinancier[] => {
  const projetsMap: Record<string, { budget: number; depense: number }> = {
    "Résidence Les Jardins": { budget: 2500000, depense: 0 },
    "Immeuble Le Panorama": { budget: 1800000, depense: 0 },
    "Centre Commercial Les Halles": { budget: 5000000, depense: 0 },
    "Résidence Le Parc": { budget: 1200000, depense: 0 },
  };

  factures.forEach((f) => {
    if (projetsMap[f.projet]) {
      projetsMap[f.projet].depense += f.montant;
    }
  });

  return Object.entries(projetsMap).map(([nom, data], index) => ({
    id: String(index + 1),
    nom,
    budget: data.budget,
    depense: data.depense,
    reste: data.budget - data.depense,
  }));
};

const RapportFinancier = () => {
  const [periodeFilter, setPeriodeFilter] = useState<string>("ce_mois");
  const [projetFilter, setProjetFilter] = useState<string>("all");
  const [categorieFilter, setCategorieFilter] = useState<string>("all");

  // Calculer les dates selon la période
  const dateRange = useMemo(() => {
    const aujourdhui = new Date();
    switch (periodeFilter) {
      case "ce_mois":
        return {
          debut: startOfMonth(aujourdhui),
          fin: endOfMonth(aujourdhui),
        };
      case "mois_precedent":
        const moisPrec = subMonths(aujourdhui, 1);
        return {
          debut: startOfMonth(moisPrec),
          fin: endOfMonth(moisPrec),
        };
      case "trimestre":
        const trimestre = Math.floor(aujourdhui.getMonth() / 3);
        return {
          debut: new Date(aujourdhui.getFullYear(), trimestre * 3, 1),
          fin: new Date(aujourdhui.getFullYear(), (trimestre + 1) * 3, 0),
        };
      case "annee":
        return {
          debut: startOfYear(aujourdhui),
          fin: endOfYear(aujourdhui),
        };
      default:
        return {
          debut: startOfMonth(aujourdhui),
          fin: endOfMonth(aujourdhui),
        };
    }
  }, [periodeFilter]);

  // Filtrer les factures
  const filteredFactures = useMemo(() => {
    return facturesData.filter((facture) => {
      const dateFacture = new Date(facture.date);
      const matchesPeriode = dateFacture >= dateRange.debut && dateFacture <= dateRange.fin;
      const matchesProjet = projetFilter === "all" || facture.projet === projetFilter;
      const matchesCategorie = categorieFilter === "all" || facture.categorie === categorieFilter;
      return matchesPeriode && matchesProjet && matchesCategorie;
    });
  }, [dateRange, projetFilter, categorieFilter]);

  // Calculs financiers
  const totalFactures = useMemo(() => {
    return filteredFactures.reduce((sum, f) => sum + f.montant, 0);
  }, [filteredFactures]);

  const facturesPayees = useMemo(() => {
    return filteredFactures.filter((f) => f.statut === "payée");
  }, [filteredFactures]);

  const totalPaye = useMemo(() => {
    return facturesPayees.reduce((sum, f) => sum + f.montant, 0);
  }, [facturesPayees]);

  const facturesAPayer = useMemo(() => {
    return filteredFactures.filter((f) => f.statut === "à_payer" || f.statut === "en_retard");
  }, [filteredFactures]);

  const totalAPayer = useMemo(() => {
    return facturesAPayer.reduce((sum, f) => sum + f.montant, 0);
  }, [facturesAPayer]);

  // Calculer les projets avec les données réelles
  const projetsData = useMemo(() => {
    return calculateProjetsData(facturesData);
  }, []);

  // Données pour les graphiques - utiliser toutes les factures pour l'historique
  const donneesParMois = useMemo(() => {
    const mois = [];
    for (let i = 5; i >= 0; i--) {
      const date = subMonths(new Date(), i);
      const facturesMois = facturesData.filter((f) => {
        const dateFacture = new Date(f.date);
        return (
          dateFacture.getMonth() === date.getMonth() &&
          dateFacture.getFullYear() === date.getFullYear()
        );
      });
      const paye = facturesMois
        .filter((f) => f.statut === "payée")
        .reduce((sum, f) => sum + f.montant, 0);
      const aPayer = facturesMois
        .filter((f) => f.statut === "à_payer" || f.statut === "en_retard")
        .reduce((sum, f) => sum + f.montant, 0);
      mois.push({
        mois: format(date, "MMM", { locale: fr }),
        paye,
        aPayer,
      });
    }
    return mois;
  }, []);

  const donneesParCategorie = useMemo(() => {
    const categories: Record<string, number> = {};
    filteredFactures.forEach((f) => {
      const cat = f.categorie.replace("_", " ");
      categories[cat] = (categories[cat] || 0) + f.montant;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [filteredFactures]);

  const donneesParProjet = useMemo(() => {
    return projetsData.map((p) => ({
      nom: p.nom,
      budget: p.budget,
      depense: p.depense,
      reste: p.reste,
      pourcentage: (p.depense / p.budget) * 100,
    }));
  }, [projetsData]);

  const COLORS = ["#242f3a", "#bca627", "#8b6914", "#5a4520", "#3d2e15"];

  const projets = useMemo(() => {
    return Array.from(new Set(facturesData.map((f) => f.projet))).sort();
  }, []);

  const getCategorieLabel = (categorie: string) => {
    const labels: Record<string, string> = {
      gros_œuvre: "Gros œuvre",
      second_œuvre: "Second œuvre",
      honoraires: "Honoraires",
      équipements: "Équipements",
      autres: "Autres",
    };
    return labels[categorie] || categorie;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-gray-900">
        {/* Header */}
        <BlurFade inView>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl text-gray-900">
                Rapport Financier
              </h1>
              <p className="text-sm text-gray-600">
                Analyse financière de vos projets immobiliers
              </p>
            </div>
            <Button
              variant="outline"
              className="border-[#242f3a]/30 hover:bg-[#242f3a]/5"
            >
              <Download className="mr-2 h-4 w-4" />
              Exporter le rapport
            </Button>
          </div>
        </BlurFade>

        {/* Filtres */}
        <BlurFade inView delay={0.1}>
          <Card className="card-3d border border-[#242f3a]/20 bg-white text-gray-900 backdrop-blur-xl group shadow-sm">
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-3">
                <Select value={periodeFilter} onValueChange={setPeriodeFilter}>
                  <SelectTrigger className="w-full sm:w-[180px] bg-white border-[#242f3a]/30 text-gray-900">
                    <SelectValue placeholder="Période" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ce_mois">Ce mois</SelectItem>
                    <SelectItem value="mois_precedent">Mois précédent</SelectItem>
                    <SelectItem value="trimestre">Ce trimestre</SelectItem>
                    <SelectItem value="annee">Cette année</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={projetFilter} onValueChange={setProjetFilter}>
                  <SelectTrigger className="w-full sm:w-[180px] bg-white border-[#242f3a]/30 text-gray-900">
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

                <Select value={categorieFilter} onValueChange={setCategorieFilter}>
                  <SelectTrigger className="w-full sm:w-[180px] bg-white border-[#242f3a]/30 text-gray-900">
                    <SelectValue placeholder="Catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les catégories</SelectItem>
                    <SelectItem value="gros_œuvre">Gros œuvre</SelectItem>
                    <SelectItem value="second_œuvre">Second œuvre</SelectItem>
                    <SelectItem value="honoraires">Honoraires</SelectItem>
                    <SelectItem value="équipements">Équipements</SelectItem>
                    <SelectItem value="autres">Autres</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </BlurFade>

        {/* KPIs */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <BlurFade inView delay={0.15}>
            <Card className="border border-[#242f3a]/20 bg-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total factures</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {totalFactures.toLocaleString()} €
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {filteredFactures.length} facture(s)
                    </p>
                  </div>
                  <div className="bg-[#bca627]/10 p-3 rounded-xl">
                    <Receipt className="h-6 w-6 text-[#bca627]" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </BlurFade>

          <BlurFade inView delay={0.2}>
            <Card className="border border-[#242f3a]/20 bg-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Factures payées</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {totalPaye.toLocaleString()} €
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {facturesPayees.length} facture(s)
                    </p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-xl">
                    <CheckCircle2 className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </BlurFade>

          <BlurFade inView delay={0.25}>
            <Card className="border border-[#242f3a]/20 bg-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">À payer</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {totalAPayer.toLocaleString()} €
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {facturesAPayer.length} facture(s)
                    </p>
                  </div>
                  <div className="bg-orange-100 p-3 rounded-xl">
                    <Clock className="h-6 w-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </BlurFade>

          <BlurFade inView delay={0.3}>
            <Card className="border border-[#242f3a]/20 bg-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Taux de paiement</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {totalFactures > 0
                        ? ((totalPaye / totalFactures) * 100).toFixed(1)
                        : 0}
                      %
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Sur la période</p>
                  </div>
                  <div className="bg-[#bca627]/10 p-3 rounded-xl">
                    <TrendingUp className="h-6 w-6 text-[#bca627]" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </BlurFade>
        </div>

        {/* Graphiques */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Évolution des dépenses */}
          <BlurFade inView delay={0.35}>
            <Card className="border border-[#242f3a]/20 bg-white">
              <CardHeader>
                <CardTitle className="text-gray-900">Évolution des dépenses</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={donneesParMois}>
                    <defs>
                      <linearGradient id="colorPaye" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#bca627" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#bca627" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorAPayer" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#242f3a" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#242f3a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="mois" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number) => `${value.toLocaleString()} €`}
                      contentStyle={{ backgroundColor: "white", border: "1px solid #e5e7eb" }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="paye"
                      stroke="#bca627"
                      fillOpacity={1}
                      fill="url(#colorPaye)"
                      name="Payées"
                    />
                    <Area
                      type="monotone"
                      dataKey="aPayer"
                      stroke="#242f3a"
                      fillOpacity={1}
                      fill="url(#colorAPayer)"
                      name="À payer"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </BlurFade>

          {/* Répartition par catégorie */}
          <BlurFade inView delay={0.4}>
            <Card className="border border-[#242f3a]/20 bg-white">
              <CardHeader>
                <CardTitle className="text-gray-900">Répartition par catégorie</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={donneesParCategorie}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {donneesParCategorie.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `${value.toLocaleString()} €`} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </BlurFade>
        </div>

        {/* Budget vs Dépensé par projet */}
        <BlurFade inView delay={0.45}>
          <Card className="border border-[#242f3a]/20 bg-white">
            <CardHeader>
              <CardTitle className="text-gray-900">Budget vs Dépensé par projet</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={donneesParProjet}>
                  <XAxis dataKey="nom" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip
                    formatter={(value: number) => `${value.toLocaleString()} €`}
                    contentStyle={{ backgroundColor: "white", border: "1px solid #e5e7eb" }}
                  />
                  <Legend />
                  <Bar dataKey="budget" fill="#242f3a" name="Budget" />
                  <Bar dataKey="depense" fill="#bca627" name="Dépensé" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </BlurFade>

        {/* Détail des factures */}
        <BlurFade inView delay={0.5}>
          <Card className="border border-[#242f3a]/20 bg-white">
            <CardHeader>
              <CardTitle className="text-gray-900">
                Détail des factures ({filteredFactures.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#242f3a]/20">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Numéro
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Date
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Projet
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Fournisseur
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Catégorie
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                        Montant
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Statut
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFactures.map((facture) => (
                      <tr
                        key={facture.id}
                        className="border-b border-[#242f3a]/10 hover:bg-[#242f3a]/5"
                      >
                        <td className="py-3 px-4 font-medium text-gray-900">
                          {facture.numero}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {format(new Date(facture.date), "d MMM yyyy", { locale: fr })}
                        </td>
                        <td className="py-3 px-4 text-gray-700">{facture.projet}</td>
                        <td className="py-3 px-4 text-gray-700">{facture.fournisseur}</td>
                        <td className="py-3 px-4 text-gray-700">
                          {getCategorieLabel(facture.categorie)}
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-gray-900">
                          {facture.montant.toLocaleString()} €
                        </td>
                        <td className="py-3 px-4">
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
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredFactures.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                    <p>Aucune facture trouvée</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </BlurFade>
      </div>
    </DashboardLayout>
  );
};

export default RapportFinancier;
