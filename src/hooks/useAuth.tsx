import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';
import { auth, db } from '@/firebase';
import { onAuthStateChanged, User as FirebaseUser, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

// Check if Firebase is available
const isFirebaseAvailable = () => {
  return auth !== null && db !== null;
};

interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: 'user' | 'admin' | 'recycler' | 'supervisor';
  address: string | null;
}

interface AuthContextType {
  user: FirebaseUser | null;
  session: null;
  profile: Profile | null;
  signUp: (email: string, password: string, fullName: string, role: 'user' | 'admin' | 'recycler' | 'supervisor') => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<{ error: any }>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  profile: null,
  signUp: async () => ({ error: null }),
  signIn: async () => ({ error: null }),
  signOut: async () => ({ error: null }),
  loading: true,
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [session, setSession] = useState<null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchProfile = async (userId: string) => {
    if (!isFirebaseAvailable()) {
      console.warn('Firebase not available for profile fetch');
      return null;
    }
    try {
      const ref = doc(db!, 'profiles', userId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data() as Profile;
        console.log('✅ Profile fetched successfully:', data);
        return data;
      } else {
        console.warn('⚠️ Profile document does not exist for user:', userId);
        console.log('💡 Tip: Profile will be created when you sign up');
        return null;
      }
    } catch (error: any) {
      console.error('❌ Error fetching profile:', error);
      console.error('Error details:', {
        code: error.code,
        message: error.message,
        userId
      });
      return null;
    }
  };

  useEffect(() => {
    // Don't block initial render - set loading to false immediately
    setLoading(false);
    
    // Check Firebase asynchronously
    const checkAuth = async () => {
      // Wait a bit for Firebase to initialize
      await new Promise(resolve => setTimeout(resolve, 200));
      
      if (!isFirebaseAvailable()) {
        console.warn('⚠️ Firebase not available. Authentication features disabled.');
        return;
      }

      const unsubscribe = onAuthStateChanged(auth!, async (fbUser) => {
        setUser(fbUser);
        if (fbUser) {
          const p = await fetchProfile(fbUser.uid);
          setProfile(p);
        } else {
          setProfile(null);
        }
      });

      return () => unsubscribe();
    };

    checkAuth();
  }, []);

  const signUp = async (email: string, password: string, fullName: string, role: 'user' | 'admin' | 'recycler' | 'supervisor') => {
    if (!isFirebaseAvailable()) {
      const error = new Error('Firebase is not configured. Please check your .env file.');
      toast({
        title: "Signup Failed",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth!, email, password);
      if (fullName) {
        await updateProfile(cred.user, { displayName: fullName });
      }
      await setDoc(doc(db!, 'profiles', cred.user.uid), {
        id: cred.user.uid,
        user_id: cred.user.uid,
        full_name: fullName,
        email: email,
        phone: null,
        role: role,
        address: null,
        created_at: new Date().toISOString()
      }, { merge: true });

      toast({
        title: "Account Created",
        description: "Your account has been created successfully.",
      });

      return { error: null };
    } catch (error: any) {
      toast({
        title: "Signup Failed",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }
  };

  const signIn = async (email: string, password: string) => {
    if (!isFirebaseAvailable()) {
      const error = new Error('Firebase is not configured. Please check your .env file.');
      toast({
        title: "Sign In Failed",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }
    try {
      await signInWithEmailAndPassword(auth!, email, password);
      return { error: null };
    } catch (error: any) {
      toast({
        title: "Sign In Failed",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }
  };

  const signOut = async () => {
    if (!isFirebaseAvailable()) {
      return { error: null };
    }
    try {
      await firebaseSignOut(auth!);
      return { error: null };
    } catch (error: any) {
      toast({
        title: "Sign Out Failed",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }
  };

  const value = {
    user,
    session,
    profile,
    signUp,
    signIn,
    signOut,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};