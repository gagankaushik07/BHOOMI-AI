import React, { useState } from 'react';
import { LogIn, LogOut, User as UserIcon, Loader2, Leaf } from 'lucide-react';
import { auth, googleProvider, signInWithPopup, signOut, createUserProfile } from '../firebase';
import { motion } from 'motion/react';

interface AuthProps {
  guestMode?: boolean;
  onContinueAsGuest?: () => void;
  onExitGuestMode?: () => void;
}

interface LoginOverlayProps {
  onContinueAsGuest?: () => void;
}

export const Auth: React.FC<AuthProps> = ({
  guestMode = false,
  onContinueAsGuest,
  onExitGuestMode,
}) => {
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(auth.currentUser);

  React.useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await createUserProfile(result.user);
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        console.log('Login popup closed by user');
      } else {
        console.error('Login error:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (user) {
    return (
      <div className="flex items-center gap-4">
        <div className="hidden md:flex flex-col items-end">
          <span className="text-sm font-bold text-earth-900">{user.displayName}</span>
          <span className="text-xs text-earth-500">{user.email}</span>
        </div>
        <img 
          src={user.photoURL || ''} 
          alt={user.displayName || ''} 
          className="w-10 h-10 rounded-full border-2 border-earth-200"
        />
        <button 
          onClick={handleLogout}
          className="p-2 text-earth-400 hover:text-red-500 transition-colors"
          title="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>
    );
  }

  if (guestMode) {
    return (
      <div className="flex items-center gap-3">
        <div className="hidden md:flex flex-col items-end">
          <span className="text-sm font-bold text-earth-900">Guest mode</span>
          <span className="text-xs text-earth-500">Sign in to save history and settings</span>
        </div>
        <button
          onClick={onExitGuestMode}
          className="px-4 py-2 rounded-full bg-earth-100 text-earth-700 font-bold uppercase tracking-widest text-xs hover:bg-earth-200 transition-colors"
        >
          Sign in
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {onContinueAsGuest ? (
        <button
          onClick={onContinueAsGuest}
          className="hidden md:inline-flex px-4 py-2 rounded-full bg-earth-100 text-earth-700 font-bold uppercase tracking-widest text-xs hover:bg-earth-200 transition-colors"
        >
          Guest mode
        </button>
      ) : null}
      <button
        onClick={handleLogin}
        disabled={loading}
        className="btn-organic flex items-center gap-2"
      >
        {loading ? (
          <Loader2 className="animate-spin" size={20} />
        ) : (
          <>
            <LogIn size={20} />
            Login with Google
          </>
        )}
      </button>
    </div>
  );
};

export const LoginOverlay: React.FC<LoginOverlayProps> = ({ onContinueAsGuest }) => {
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await createUserProfile(result.user);
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        console.log('Login popup closed by user');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError(`This domain (${window.location.hostname}) is not authorized in your Firebase Console. Please add it to Authentication > Settings > Authorized domains.`);
        console.error('Unauthorized domain:', window.location.hostname);
      } else if (err.message?.includes('identitytoolkit') && err.message?.includes('blocked')) {
        setError('The Identity Toolkit API is blocked or disabled in your Google Cloud project. Please enable it and check your API key restrictions.');
      } else if (err.code === 'auth/network-request-failed') {
        setError('Network request failed. This often happens if the Identity Toolkit API is disabled or if your API key is restricted.');
      } else {
        setError('An error occurred during login. Please try again.');
        console.error('Login error:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-earth-900/40 backdrop-blur-xl flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-[2.5rem] p-10 shadow-2xl text-center space-y-8"
      >
        <div className="inline-flex p-5 bg-earth-600 text-white rounded-3xl shadow-xl shadow-earth-200">
          <Leaf size={40} />
        </div>
        <div className="space-y-2">
          <h2 className="text-4xl font-bold text-earth-900">Welcome to BHOOMI</h2>
          <p className="text-earth-600">
            Your personal AI farming companion. Please login to access expert advice and track your plant health.
          </p>
        </div>
        
        <div className="space-y-4">
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm font-medium">
              {error}
              {error.includes('unauthorized-domain') && (
                <div className="mt-2 p-2 bg-white rounded-lg border border-red-200 font-mono text-xs break-all select-all">
                  {window.location.hostname}
                </div>
              )}
            </div>
          )}
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-4 bg-earth-600 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-earth-700 transition-all shadow-lg shadow-earth-200 active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={24} />
            ) : (
              <>
                <LogIn size={24} />
                Continue with Google
              </>
            )}
          </button>
          {onContinueAsGuest ? (
            <button
              onClick={onContinueAsGuest}
              className="w-full py-4 border border-earth-200 text-earth-700 rounded-2xl font-bold hover:bg-earth-50 transition-colors"
            >
              Continue in guest mode
            </button>
          ) : null}
          <p className="text-xs text-earth-400">
            By continuing, you agree to our terms and privacy policy.
          </p>
        </div>

        <div className="pt-6 border-t border-earth-100 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-earth-600 font-bold">Unlimited</div>
            <div className="text-[10px] text-earth-400 uppercase tracking-wider">Diagnosis</div>
          </div>
          <div className="text-center">
            <div className="text-earth-600 font-bold">Expert</div>
            <div className="text-[10px] text-earth-400 uppercase tracking-wider">Advisory</div>
          </div>
          <div className="text-center">
            <div className="text-earth-600 font-bold">Daily</div>
            <div className="text-[10px] text-earth-400 uppercase tracking-wider">AI Videos</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
