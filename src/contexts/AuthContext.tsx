import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  firstName?: string;
}

interface AuthContextType {
  user: User | null;
  session: { user: User } | null;
  loading: boolean;
  signUp: (email: string, password: string, firstName?: string) => Promise<{ error: Error | null; session: { user: User } | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<{ user: User } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Vérifier si un utilisateur est stocké localement
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setSession({ user: parsedUser });
    }
    setLoading(false);
  }, []);

  const signUp = async (email: string, password: string, firstName?: string) => {
    // Simulation d'inscription - à remplacer par votre propre logique
    const newUser: User = {
      id: crypto.randomUUID(),
      email,
      firstName: firstName || undefined,
    };
    
    localStorage.setItem('user', JSON.stringify(newUser));
    setUser(newUser);
    setSession({ user: newUser });

    return { error: null, session: { user: newUser } };
  };

  const signIn = async (email: string, password: string) => {
    // Simulation de connexion - récupérer l'utilisateur existant si disponible
    const storedUser = localStorage.getItem('user');
    let user: User;
    
    if (storedUser) {
      user = JSON.parse(storedUser);
      // Vérifier que l'email correspond
      if (user.email !== email) {
        // Si l'email ne correspond pas, créer un nouvel utilisateur
        user = {
          id: crypto.randomUUID(),
          email,
        };
      }
    } else {
      user = {
        id: crypto.randomUUID(),
        email,
      };
    }
    
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
    setSession({ user: user });

    return { error: null };
  };

  const signOut = async () => {
    localStorage.removeItem('user');
    setUser(null);
    setSession(null);
  };

  const value = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

