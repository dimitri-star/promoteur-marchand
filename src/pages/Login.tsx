import { useState, useEffect, type FC, type FormEvent } from "react";
import { Eye, EyeOff, Mail, Lock, UserPlus, User, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

import { ShimmerButton } from "@/components/ui/shimmer-button";
import { BlurFade } from "@/components/ui/blur-fade";
import { toast } from "sonner";

const LOGO_BASE64 = "data:image/png;base64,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";

function ElegantShape({
  className,
  delay = 0,
  width = 400,
  height = 100,
  rotate = 0,
  gradient = "from-[#242f3a]/[0.15]",
}: {
  className?: string;
  delay?: number;
  width?: number;
  height?: number;
  rotate?: number;
  gradient?: string;
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: -150,
        rotate: rotate - 15,
      }}
      animate={{
        opacity: 1,
        y: 0,
        rotate: rotate,
      }}
      transition={{
        duration: 2.4,
        delay,
        ease: [0.23, 0.86, 0.39, 0.96],
        opacity: { duration: 1.2 },
      }}
      className={`absolute ${className}`}
    >
      <motion.div
        animate={{
          y: [0, 15, 0],
        }}
        transition={{
          duration: 12,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
        style={{
          width,
          height,
        }}
        className="relative"
      >
        <div
          className={`absolute inset-0 rounded-full bg-gradient-to-r to-transparent ${gradient} backdrop-blur-[2px] border-2 border-[#242f3a]/[0.15] shadow-[0_8px_32px_0_rgba(36,47,58,0.1)] after:absolute after:inset-0 after:rounded-full after:bg-[radial-gradient(circle_at_50%_50%,rgba(36,47,58,0.2),transparent_70%)]`}
        />
      </motion.div>
    </motion.div>
  );
}

const Login: FC = () => {
  const navigate = useNavigate();
  const { signUp, signIn, user } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [displayFirstName, setDisplayFirstName] = useState<string>("");

  // Récupérer le prénom depuis localStorage - TOUJOURS
  useEffect(() => {
    const getFirstName = () => {
      // D'abord essayer depuis user
      if (user?.firstName) {
        setDisplayFirstName(user.firstName);
        return;
      }
      
      // Sinon depuis localStorage
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          if (parsedUser?.firstName) {
            setDisplayFirstName(parsedUser.firstName);
          }
        } catch (e) {
          // Ignorer
        }
      }
    };
    
    getFirstName();
    // Vérifier toutes les 200ms pour être sûr
    const interval = setInterval(getFirstName, 200);
    return () => clearInterval(interval);
  }, [user]);

  // Rediriger si déjà connecté
  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, loading, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (mode === "signup") {
        const { error, session } = await signUp(email, password, firstName);
        
        if (error) {
          setError(error.message || "Une erreur est survenue lors de l'inscription");
          toast.error("Erreur lors de l'inscription", {
            description: error.message,
          });
        } else if (session) {
          // Si une session est créée, rediriger vers le dashboard
          toast.success("Inscription réussie", {
            description: "Redirection en cours...",
          });
          navigate("/dashboard", { replace: true });
        } else {
          toast.success("Inscription réussie", {
            description: "Vous pouvez maintenant vous connecter.",
          });
          // Rediriger vers la page de connexion après l'inscription
          setMode("login");
          setEmail(email); // Garder l'email rempli
          setDisplayFirstName(firstName); // Stocker le prénom pour l'affichage
          setFirstName(""); // Vider le champ prénom
          setPassword(""); // Vider le mot de passe
        }
      } else {
        const { error } = await signIn(email, password);
        
        if (error) {
          setError(error.message || "Email ou mot de passe incorrect");
          toast.error("Erreur de connexion", {
            description: error.message,
          });
        } else {
          toast.success("Connexion réussie", {
            description: "Redirection en cours...",
          });
          navigate("/dashboard", { replace: true });
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Une erreur inattendue est survenue";
      setError(errorMessage);
      toast.error("Erreur", {
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white text-gray-900">
      {/* Fond en lien avec la landing - couleurs PRO&INVEST'IMMO */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#242f3a]/[0.05] via-transparent to-[#bca627]/[0.05] blur-3xl" />

      <div className="absolute inset-0 overflow-hidden">
        <ElegantShape
          delay={0.3}
          width={400}
          height={100}
          rotate={12}
          gradient="from-[#242f3a]/[0.15]"
          className="left-[-10%] md:left-[-5%] top-[15%] md:top-[20%]"
        />

        <ElegantShape
          delay={0.5}
          width={350}
          height={90}
          rotate={-15}
          gradient="from-[#bca627]/[0.15]"
          className="right-[-5%] md:right-[0%] bottom-[20%] md:bottom-[25%]"
        />

        <ElegantShape
          delay={0.4}
          width={250}
          height={70}
          rotate={-8}
          gradient="from-[#242f3a]/[0.15]"
          className="left-[5%] md:left-[10%] bottom-[5%] md:bottom-[10%]"
        />
      </div>

      <div className="relative z-10 w-full max-w-lg px-6">
        {/* Carte principale avec arrondi et grosse ombre - design bleu/blanc */}
        <div className="rounded-3xl border border-[#242f3a]/25 bg-white/95 backdrop-blur-2xl px-8 py-10 shadow-[0_40px_120px_rgba(36,47,58,0.15)]">
          <div className="mb-8 text-center">
            <BlurFade inView>
              <div className="mb-4 flex justify-center">
                <img
                  src={LOGO_BASE64}
                  alt="PRO&INVEST'IMMO"
                  className="h-20 w-auto rounded-lg border border-[#bca627]/40 bg-white object-contain shadow-[0_0_35px_rgba(188,166,39,0.3)] p-2"
                />
              </div>
            </BlurFade>
            <BlurFade inView delay={0.05}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#bca627]">
                Espace sécurisé
              </p>
            </BlurFade>
            <BlurFade inView delay={0.1}>
              <h1 className="mb-2 text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
                {mode === "signup" ? (
                  "Créer votre compte"
                ) : (
                  "Bienvenue Eric"
                )}
              </h1>
            </BlurFade>
            <BlurFade inView delay={0.15}>
              <p className="text-sm text-gray-600">
                {mode === "login"
                  ? "Connectez-vous pour accéder à votre cockpit de gestion."
                  : "Créez votre accès pour gérer vos devis et factures."}
              </p>
            </BlurFade>
          </div>

          {/* Message d'erreur */}
          {error && (
            <BlurFade inView>
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 flex items-center gap-2 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            </BlurFade>
          )}

          {/* Tabs connexion / inscription */}
          <div className="mb-8 inline-flex w-full rounded-full bg-[#242f3a]/5 p-1 text-xs font-medium text-gray-700">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                // Récupérer le prénom depuis localStorage si disponible
                const storedUser = localStorage.getItem('user');
                if (storedUser) {
                  const parsedUser = JSON.parse(storedUser);
                  if (parsedUser.firstName) {
                    setDisplayFirstName(parsedUser.firstName);
                  }
                }
              }}
              className={`flex-1 rounded-full px-4 py-2 transition ${
                mode === "login" ? "bg-[#242f3a] text-white shadow-md" : "hover:bg-[#242f3a]/10"
              }`}
            >
              Connexion
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
              }}
              className={`flex-1 rounded-full px-4 py-2 transition ${
                mode === "signup" ? "bg-[#242f3a] text-white shadow-md" : "hover:bg-[#242f3a]/10"
              }`}
            >
              Inscription
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {mode === "signup" && (
              <div className="space-y-1 text-left">
                <label htmlFor="firstName" className="text-xs font-medium text-gray-700">
                  Prénom
                </label>
                <div className="group relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#bca627]/70">
                    <User className="h-4 w-4" />
                  </span>
                  <input
                    id="firstName"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="h-11 w-full rounded-full border border-[#242f3a]/30 bg-white pl-10 pr-4 text-sm text-gray-900 outline-none ring-[#242f3a]/40 transition focus:border-[#242f3a] focus:ring-2 placeholder:text-gray-400"
                    placeholder="Votre prénom"
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1 text-left">
              <label htmlFor="email" className="text-xs font-medium text-gray-700">
                Adresse email
              </label>
              <div className="group relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#bca627]/70">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-full border border-[#242f3a]/30 bg-white pl-10 pr-4 text-sm text-gray-900 outline-none ring-[#242f3a]/40 transition focus:border-[#242f3a] focus:ring-2 placeholder:text-gray-400"
                  placeholder="prenom.nom@entreprise.fr"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-1 text-left">
              <label htmlFor="password" className="text-xs font-medium text-gray-700">
                Mot de passe
              </label>
              <div className="group relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#bca627]/70">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-full border border-[#242f3a]/30 bg-white pl-10 pr-10 text-sm text-gray-900 outline-none ring-[#242f3a]/40 transition focus:border-[#242f3a] focus:ring-2 placeholder:text-gray-400"
                  placeholder="Votre mot de passe"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#bca627]/70 hover:text-[#bca627]"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === "login" && (
              <div className="flex items-center justify-between pt-1 text-xs text-gray-600">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-3.5 w-3.5 rounded border border-[#242f3a]/30 bg-white text-[#242f3a] focus:ring-[#242f3a]"
                    disabled={loading}
                  />
                  <span>Se souvenir de moi</span>
                </label>
                <button type="button" className="text-[11px] font-medium text-[#bca627] hover:text-[#bca627]/80" disabled={loading}>
                  Mot de passe oublié ?
                </button>
              </div>
            )}

            <div className="pt-3">
              <ShimmerButton
                type="submit"
                shimmerColor="#f5f3e7"
                background="linear-gradient(135deg, rgba(36,47,58,1), rgba(188,166,39,1))"
                className="w-full justify-center text-sm font-semibold uppercase tracking-[0.18em] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={loading}
              >
                {loading
                  ? "Traitement en cours..."
                  : mode === "login"
                  ? "Se connecter"
                  : "Créer mon compte"}
              </ShimmerButton>
            </div>
          </form>

          <p className="mt-6 text-center text-[11px] text-gray-500">
            En continuant, vous acceptez nos{" "}
            <button type="button" className="underline underline-offset-2 hover:text-[#bca627] text-[#bca627]">
              conditions d&apos;utilisation
            </button>
            .
          </p>

          {mode === "login" && (
            <div className="mt-4 text-center text-xs text-gray-600">
              Vous n&apos;avez pas encore d&apos;accès ?{" "}
              <button
                type="button"
                className="inline-flex items-center gap-1 font-medium text-[#bca627] hover:text-[#bca627]/80"
                onClick={() => setMode("signup")}
                disabled={loading}
              >
                Créer un compte
                <UserPlus className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;


