import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { DiseaseDetection } from './components/DiseaseDetection';
import { CropAdvisory } from './components/CropAdvisory';
import { FertilizerAdvisory } from './components/FertilizerAdvisory';
import { ChatAssistant } from './components/ChatAssistant';
import { AboutPage } from './components/AboutPage';
import { Settings } from './components/Settings';
import { Auth, LoginOverlay } from './components/Auth';
import { auth, db, doc, onSnapshot } from './firebase';
import { AppTab, UserPreferences } from './types';
import { motion, AnimatePresence } from 'motion/react';

const GUEST_MODE_KEY = 'bhoomi_guest_mode';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('disease');
  const [user, setUser] = useState(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [prefs, setPrefs] = useState<UserPreferences | null>(null);
  const [guestMode, setGuestMode] = useState(() => {
    return window.localStorage.getItem(GUEST_MODE_KEY) === 'true';
  });

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        window.localStorage.removeItem(GUEST_MODE_KEY);
        setGuestMode(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      document.documentElement.classList.remove('dark', 'light', 'organic');
      return;
    }

    const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        if (data.preferences) {
          setPrefs(data.preferences);
          const theme = data.preferences.theme || 'organic';
          document.documentElement.classList.remove('dark', 'light', 'organic');
          document.documentElement.classList.add(theme);
        }
      }
    });

    return () => unsubscribe();
  }, [user]);

  const renderContent = () => {
    switch (activeTab) {
      case 'disease':
        return <DiseaseDetection user={user} />;
      case 'crop':
        return <CropAdvisory user={user} />;
      case 'fertilizer':
        return <FertilizerAdvisory user={user} />;
      case 'chat':
        return <ChatAssistant user={user} />;
      case 'about':
        return <AboutPage />;
      case 'settings':
        return <Settings user={user} />;
      default:
        return <DiseaseDetection user={user} />;
    }
  };

  const handleContinueAsGuest = () => {
    window.localStorage.setItem(GUEST_MODE_KEY, 'true');
    setGuestMode(true);
  };

  const handleExitGuestMode = () => {
    window.localStorage.removeItem(GUEST_MODE_KEY);
    setGuestMode(false);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-earth-50">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-earth-200 border-t-earth-600 rounded-full animate-spin mx-auto" />
          <p className="text-earth-600 font-bold uppercase tracking-widest">Growing BHOOMI...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {!user && !guestMode && <LoginOverlay onContinueAsGuest={handleContinueAsGuest} />}
      <Layout
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        headerSlot={
          <Auth
            guestMode={guestMode}
            onContinueAsGuest={handleContinueAsGuest}
            onExitGuestMode={handleExitGuestMode}
          />
        }
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </Layout>
    </>
  );
}
