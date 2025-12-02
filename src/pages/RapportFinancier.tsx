import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Euro,
  CheckCircle2,
  Clock,
  Users,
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
} from "recharts";
import { format, startOfMonth, endOfMonth, subMonths, startOfYear, endOfYear, parseISO, addDays } from "date-fns";
import { fr } from "date-fns/locale/fr";
import { useProjets } from "@/contexts/ProjetsContext";
import { useFactures } from "@/contexts/FacturesContext";
import { fournisseursData } from "@/data/fournisseurs";
import { toast } from "sonner";

const RapportFinancier = () => {
  const { projets } = useProjets();
  const { factures } = useFactures();
  const [periodeFilter, setPeriodeFilter] = useState<string>("toutes");
  const [activeTab, setActiveTab] = useState<"projet" | "fournisseur" | "global">("projet");

  // Calculer les dates selon la période
  const dateRange = useMemo(() => {
    const aujourdhui = new Date();
    switch (periodeFilter) {
      case "toutes":
        // Pas de filtre, retourner une plage très large
        return {
          debut: new Date(2020, 0, 1),
          fin: new Date(2030, 11, 31),
        };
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
          debut: new Date(2020, 0, 1),
          fin: new Date(2030, 11, 31),
        };
    }
  }, [periodeFilter]);

  // Filtrer les factures par période
  const filteredFactures = useMemo(() => {
    return factures.filter((facture) => {
      const dateFacture = parseISO(facture.date);
      return dateFacture >= dateRange.debut && dateFacture <= dateRange.fin;
    });
  }, [factures, dateRange]);

  // Calculs globaux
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

  // ========== ONGLET 1 : PAR PROJET ==========
  // Donut dépenses par chantier
  const depensesParProjet = useMemo(() => {
    const depenses: Record<string, number> = {};
    filteredFactures.forEach((f) => {
      if (f.projetId) {
        const projet = projets.find((p) => p.id === f.projetId);
        const nomProjet = projet?.nom || f.projet || "Projet inconnu";
        depenses[nomProjet] = (depenses[nomProjet] || 0) + f.montant;
      }
    });
    return Object.entries(depenses).map(([name, value]) => ({ name, value }));
  }, [filteredFactures, projets]);

  // Budget vs Dépensé par projet (utiliser les dépenses réelles des projets)
  const budgetVsDepense = useMemo(() => {
    return projets.map((p) => {
      // Utiliser la dépense réelle du projet (calculée depuis les factures payées)
      return {
        nom: p.nom,
        budget: p.budget,
        depense: p.depense,
        reste: p.budget - p.depense,
      };
    });
  }, [projets]);

  // ========== ONGLET 2 : PAR FOURNISSEUR ==========
  // Barres fournisseurs
  const depensesParFournisseur = useMemo(() => {
    const depenses: Record<string, number> = {};
    filteredFactures.forEach((f) => {
      const fournisseur = f.fournisseur || "Fournisseur inconnu";
      depenses[fournisseur] = (depenses[fournisseur] || 0) + f.montant;
    });
    return Object.entries(depenses)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10); // Top 10
  }, [filteredFactures]);

  // Détail par fournisseur
  const detailFournisseurs = useMemo(() => {
    const detail: Record<string, { total: number; nbFactures: number; paye: number; aPayer: number }> = {};
    filteredFactures.forEach((f) => {
      const fournisseur = f.fournisseur || "Fournisseur inconnu";
      if (!detail[fournisseur]) {
        detail[fournisseur] = { total: 0, nbFactures: 0, paye: 0, aPayer: 0 };
      }
      detail[fournisseur].total += f.montant;
      detail[fournisseur].nbFactures += 1;
      if (f.statut === "payée") {
        detail[fournisseur].paye += f.montant;
      } else if (f.statut === "à_payer" || f.statut === "en_retard") {
        detail[fournisseur].aPayer += f.montant;
      }
    });
    return Object.entries(detail)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.total - a.total);
  }, [filteredFactures]);

  // ========== ONGLET 3 : GLOBAL ==========
  // Courbe cashflow (évolution mensuelle) - utiliser toutes les factures
  const cashflowData = useMemo(() => {
    // Regrouper toutes les factures par mois
    const facturesParMois: Record<string, { paye: number; aPayer: number }> = {};
    
    factures.forEach((f) => {
      const dateFacture = parseISO(f.date);
      const moisCle = format(dateFacture, "yyyy-MM");
      
      if (!facturesParMois[moisCle]) {
        facturesParMois[moisCle] = { paye: 0, aPayer: 0 };
      }
      
      if (f.statut === "payée") {
        facturesParMois[moisCle].paye += f.montant;
      } else if (f.statut === "à_payer" || f.statut === "en_retard") {
        facturesParMois[moisCle].aPayer += f.montant;
      }
    });
    
    // Convertir en tableau et trier par date
    const mois = Object.entries(facturesParMois)
      .map(([moisCle, data]) => {
        const date = parseISO(`${moisCle}-01`);
        return {
          mois: format(date, "MMM yyyy", { locale: fr }),
          moisCle,
          paye: data.paye,
          aPayer: data.aPayer,
          solde: data.paye - data.aPayer,
        };
      })
      .sort((a, b) => a.moisCle.localeCompare(b.moisCle))
      .slice(-12); // Garder les 12 derniers mois
    
    return mois;
  }, [factures]);

  // Répartition par catégorie
  const repartitionCategorie = useMemo(() => {
    const categories: Record<string, number> = {};
    filteredFactures.forEach((f) => {
      // Utiliser le chantier comme catégorie si disponible, sinon "Autres"
      const categorie = f.chantier || "Autres";
      categories[categorie] = (categories[categorie] || 0) + f.montant;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [filteredFactures]);

  const COLORS = ["#242f3a", "#bca627", "#8b6914", "#5a4520", "#3d2e15", "#6b7280", "#9ca3af"];

  const handleExport = () => {
    // Simulation d'export
    toast.success("Rapport exporté avec succès");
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
                Suivez votre cashflow et vos dépenses par projet, fournisseur ou globalement
              </p>
            </div>
            <div className="flex gap-3">
              <Select value={periodeFilter} onValueChange={setPeriodeFilter}>
                <SelectTrigger className="w-[180px] bg-white border-[#242f3a]/30 text-gray-900">
                  <SelectValue placeholder="Période" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="toutes">Toutes les périodes</SelectItem>
                  <SelectItem value="ce_mois">Ce mois</SelectItem>
                  <SelectItem value="mois_precedent">Mois précédent</SelectItem>
                  <SelectItem value="trimestre">Ce trimestre</SelectItem>
                  <SelectItem value="annee">Cette année</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                onClick={handleExport}
                className="border-[#242f3a]/30 hover:bg-[#242f3a]/5"
              >
                <Download className="mr-2 h-4 w-4" />
                Exporter le rapport
              </Button>
            </div>
          </div>
        </BlurFade>

        {/* KPIs */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <BlurFade inView delay={0.1}>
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

          <BlurFade inView delay={0.15}>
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

          <BlurFade inView delay={0.2}>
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

          <BlurFade inView delay={0.25}>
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

        {/* Onglets */}
        <BlurFade inView delay={0.3}>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="w-full">
            <TabsList className="bg-white border-[#242f3a]/20">
              <TabsTrigger
                value="projet"
                className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]"
              >
                <Building2 className="mr-2 h-4 w-4" />
                Par projet
              </TabsTrigger>
              <TabsTrigger
                value="fournisseur"
                className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]"
              >
                <Users className="mr-2 h-4 w-4" />
                Par fournisseur
              </TabsTrigger>
              <TabsTrigger
                value="global"
                className="data-[state=active]:bg-[#242f3a]/10 data-[state=active]:text-[#242f3a]"
              >
                <TrendingUp className="mr-2 h-4 w-4" />
                Global
              </TabsTrigger>
            </TabsList>

            {/* ONGLET 1 : PAR PROJET */}
            <TabsContent value="projet" className="space-y-6 mt-6">
              <div className="grid gap-6 md:grid-cols-2">
                {/* Donut dépenses par chantier */}
                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardHeader>
                    <CardTitle className="text-gray-900">Dépenses par projet</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="w-full" style={{ height: "300px" }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={depensesParProjet}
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
                            {depensesParProjet.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value: number) => `${value.toLocaleString()} €`} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Budget vs Dépensé */}
                <Card className="border border-[#242f3a]/20 bg-white">
                  <CardHeader>
                    <CardTitle className="text-gray-900">Budget vs Dépensé</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="w-full" style={{ height: "300px" }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={budgetVsDepense} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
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
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Tableau détaillé par projet */}
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <CardTitle className="text-gray-900">Détail par projet</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-[#242f3a]/20">
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Projet</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Budget</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Dépensé</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Reste</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">%</th>
                        </tr>
                      </thead>
                      <tbody>
                        {budgetVsDepense.map((projet) => {
                          const pourcentage = (projet.depense / projet.budget) * 100;
                          return (
                            <tr
                              key={projet.nom}
                              className="border-b border-[#242f3a]/10 hover:bg-[#242f3a]/5"
                            >
                              <td className="py-3 px-4 font-medium text-gray-900">{projet.nom}</td>
                              <td className="py-3 px-4 text-right text-gray-700">
                                {projet.budget.toLocaleString()} €
                              </td>
                              <td className="py-3 px-4 text-right font-medium text-gray-900">
                                {projet.depense.toLocaleString()} €
                              </td>
                              <td className="py-3 px-4 text-right text-gray-700">
                                {projet.reste.toLocaleString()} €
                              </td>
                              <td className="py-3 px-4 text-right">
                                <Badge
                                  className={
                                    pourcentage > 90
                                      ? "bg-red-100 text-red-700 border-red-300"
                                      : pourcentage > 75
                                      ? "bg-orange-100 text-orange-700 border-orange-300"
                                      : "bg-green-100 text-green-700 border-green-300"
                                  }
                                >
                                  {pourcentage.toFixed(1)}%
                                </Badge>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ONGLET 2 : PAR FOURNISSEUR */}
            <TabsContent value="fournisseur" className="space-y-6 mt-6">
              {/* Barres fournisseurs */}
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <CardTitle className="text-gray-900">Dépenses par fournisseur</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="w-full" style={{ height: "400px" }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={depensesParFournisseur} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={150} />
                        <Tooltip
                          formatter={(value: number) => `${value.toLocaleString()} €`}
                          contentStyle={{ backgroundColor: "white", border: "1px solid #e5e7eb" }}
                        />
                        <Bar dataKey="value" fill="#bca627" name="Montant" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Tableau détaillé par fournisseur */}
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <CardTitle className="text-gray-900">Détail par fournisseur</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-[#242f3a]/20">
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Fournisseur</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Total</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Payé</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">À payer</th>
                          <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Nb factures</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detailFournisseurs.map((fournisseur) => (
                          <tr
                            key={fournisseur.name}
                            className="border-b border-[#242f3a]/10 hover:bg-[#242f3a]/5"
                          >
                            <td className="py-3 px-4 font-medium text-gray-900">{fournisseur.name}</td>
                            <td className="py-3 px-4 text-right font-medium text-gray-900">
                              {fournisseur.total.toLocaleString()} €
                            </td>
                            <td className="py-3 px-4 text-right text-green-600">
                              {fournisseur.paye.toLocaleString()} €
                            </td>
                            <td className="py-3 px-4 text-right text-orange-600">
                              {fournisseur.aPayer.toLocaleString()} €
                            </td>
                            <td className="py-3 px-4 text-center text-gray-700">
                              {fournisseur.nbFactures}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ONGLET 3 : GLOBAL */}
            <TabsContent value="global" className="space-y-6 mt-6">
              {/* Courbe cashflow */}
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <CardTitle className="text-gray-900">Courbe cashflow</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="w-full" style={{ height: "400px" }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={cashflowData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                        <XAxis dataKey="mois" />
                        <YAxis />
                        <Tooltip
                          formatter={(value: number) => `${value.toLocaleString()} €`}
                          contentStyle={{ backgroundColor: "white", border: "1px solid #e5e7eb" }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="paye"
                          stroke="#bca627"
                          strokeWidth={2}
                          name="Payé"
                          dot={{ fill: "#bca627", r: 4 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="aPayer"
                          stroke="#242f3a"
                          strokeWidth={2}
                          name="À payer"
                          dot={{ fill: "#242f3a", r: 4 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="solde"
                          stroke="#10b981"
                          strokeWidth={2}
                          name="Solde"
                          dot={{ fill: "#10b981", r: 4 }}
                          strokeDasharray="5 5"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Répartition par catégorie */}
              <Card className="border border-[#242f3a]/20 bg-white">
                <CardHeader>
                  <CardTitle className="text-gray-900">Répartition par catégorie</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="w-full" style={{ height: "300px" }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={repartitionCategorie}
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
                          {repartitionCategorie.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => `${value.toLocaleString()} €`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </BlurFade>
      </div>
    </DashboardLayout>
  );
};

export default RapportFinancier;
