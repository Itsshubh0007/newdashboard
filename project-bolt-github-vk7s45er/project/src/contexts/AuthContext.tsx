import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, User as AppUser } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  userProfile: AppUser | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, userData: { full_name: string; role: string; phone?: string }) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<AppUser>) => Promise<void>;
  clearAuthState: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<AppUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Clear all auth state
  const clearAuthState = () => {
    console.log('Clearing auth state...');
    setUser(null);
    setUserProfile(null);
    setSession(null);
    setLoading(false);
  };

  useEffect(() => {
    let mounted = true;
    let authSubscription: any = null;

    const initializeAuth = async () => {
      try {
        console.log('Initializing auth...');
        setLoading(true);

        // Get initial session
        const { data: { session: initialSession }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('Session error:', sessionError);
          if (mounted) {
            clearAuthState();
          }
          return;
        }

        console.log('Initial session:', initialSession?.user?.email || 'No session');

        if (mounted) {
          setSession(initialSession);
          setUser(initialSession?.user ?? null);
          
          if (initialSession?.user) {
            await fetchUserProfile(initialSession.user.id);
          } else {
            setUserProfile(null);
            setLoading(false);
          }
        }

        // Set up auth state listener
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          async (event, newSession) => {
            console.log('Auth state changed:', event, newSession?.user?.email || 'No user');
            
            if (!mounted) return;

            try {
              // Handle different auth events
              switch (event) {
                case 'SIGNED_IN':
                  setSession(newSession);
                  setUser(newSession?.user ?? null);
                  if (newSession?.user) {
                    await fetchUserProfile(newSession.user.id);
                  }
                  break;
                
                case 'SIGNED_OUT':
                  console.log('User signed out, clearing state');
                  clearAuthState();
                  break;
                
                case 'TOKEN_REFRESHED':
                  setSession(newSession);
                  setUser(newSession?.user ?? null);
                  break;
                
                case 'USER_UPDATED':
                  setSession(newSession);
                  setUser(newSession?.user ?? null);
                  if (newSession?.user) {
                    await fetchUserProfile(newSession.user.id);
                  }
                  break;
                
                default:
                  // For any other event, update session and user
                  setSession(newSession);
                  setUser(newSession?.user ?? null);
                  if (newSession?.user) {
                    await fetchUserProfile(newSession.user.id);
                  } else {
                    setUserProfile(null);
                    setLoading(false);
                  }
              }
            } catch (error) {
              console.error('Error handling auth state change:', error);
              if (mounted) {
                clearAuthState();
              }
            }
          }
        );

        authSubscription = subscription;

      } catch (error) {
        console.error('Error initializing auth:', error);
        if (mounted) {
          clearAuthState();
        }
      }
    };

    initializeAuth();

    return () => {
      console.log('Cleaning up auth context...');
      mounted = false;
      if (authSubscription) {
        authSubscription.unsubscribe();
      }
    };
  }, []);

  const fetchUserProfile = async (userId: string) => {
    try {
      console.log('Fetching user profile for:', userId);
      
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching user profile:', error);
        if (error.code === 'PGRST116') {
          console.log('User profile not found - user may need to complete registration');
          setUserProfile(null);
        } else {
          throw error;
        }
      } else {
        console.log('User profile fetched successfully:', data?.email);
        setUserProfile(data);
      }
    } catch (error) {
      console.error('Error in fetchUserProfile:', error);
      setUserProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, userData: { full_name: string; role: string; phone?: string }) => {
    try {
      console.log('Starting sign up process for:', email);
      setLoading(true);
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: userData.full_name,
            role: userData.role,
            phone: userData.phone
          }
        }
      });

      if (error) {
        console.error('Sign up error:', error);
        throw error;
      }

      console.log('Sign up successful:', data.user?.email);

      // If user is immediately signed in (email confirmation disabled)
      if (data.user && data.session) {
        console.log('User auto-signed in, creating profile...');
        try {
          const { error: profileError } = await supabase
            .from('users')
            .insert({
              id: data.user.id,
              email: data.user.email!,
              full_name: userData.full_name,
              role: userData.role as any,
              phone: userData.phone,
              profile_completed: true
            });

          if (profileError) {
            console.error('Error creating user profile:', profileError);
            // Don't throw here, user is still signed up
          } else {
            console.log('User profile created successfully');
          }
        } catch (profileError) {
          console.error('Error creating profile:', profileError);
        }
      }

      return data;
    } catch (error) {
      console.error('SignUp error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      console.log('Starting sign in process for:', email);
      setLoading(true);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Sign in error:', error);
        throw error;
      }
      
      console.log('Sign in successful:', data.user?.email);
      return data;
    } catch (error) {
      console.error('SignIn error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      console.log('Starting sign out process...');
      setLoading(true);
      
      // Clear state immediately for better UX
      clearAuthState();
      
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Sign out error:', error);
        throw error;
      }
      
      console.log('Sign out successful');
    } catch (error) {
      console.error('SignOut error:', error);
      // Even if sign out fails, clear local state
      clearAuthState();
      throw error;
    }
  };

  const updateProfile = async (updates: Partial<AppUser>) => {
    if (!user) {
      throw new Error('No user logged in');
    }

    try {
      console.log('Updating user profile...');
      
      const { error } = await supabase
        .from('users')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', user.id);

      if (error) {
        console.error('Update profile error:', error);
        throw error;
      }

      console.log('Profile updated successfully');
      // Refresh user profile
      await fetchUserProfile(user.id);
    } catch (error) {
      console.error('UpdateProfile error:', error);
      throw error;
    }
  };

  const value = {
    user,
    userProfile,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    updateProfile,
    clearAuthState,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};