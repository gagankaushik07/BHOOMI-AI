import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, User, Bell, Globe, Palette, LogOut, Save, Loader2, CheckCircle2 } from 'lucide-react';
import { auth, signOut, db, doc, onSnapshot, updateUserPreferences, updateUserProfile } from '../firebase';
import { motion } from 'motion/react';
import { UserPreferences } from '../types';
import i18n from '../i18n/config';

const GUEST_PREFS_KEY = 'bhoomi_guest_preferences';

const languageOptions = [
  ['en', 'English'],
  ['as', 'অসমীয়া (Assamese)'],
  ['bn', 'বাংলা (Bengali)'],
  ['brx', 'बड़ो (Bodo)'],
  ['doi', 'डोगरी (Dogri)'],
  ['gu', 'ગુજરાતી (Gujarati)'],
  ['hi', 'हिन्दी (Hindi)'],
  ['kn', 'ಕನ್ನಡ (Kannada)'],
  ['ks', 'कॉशुर (Kashmiri)'],
  ['kok', 'कोंकणी (Konkani)'],
  ['mai', 'मैथिली (Maithili)'],
  ['ml', 'മലയാളം (Malayalam)'],
  ['mni', 'মৈতৈলোন্ (Manipuri)'],
  ['mr', 'मराठी (Marathi)'],
  ['ne', 'नेपाली (Nepali)'],
  ['or', 'ଓଡ଼ିଆ (Odia)'],
  ['pa', 'ਪੰਜਾਬੀ (Punjabi)'],
  ['sa', 'संस्कृतम् (Sanskrit)'],
  ['sat', 'ᱥᱟᱱᱛᱟᱲᱤ (Santali)'],
  ['sd', 'سنڌي (Sindhi)'],
  ['ta', 'தமிழ் (Tamil)'],
  ['te', 'తెలుగు (Telugu)'],
  ['ur', 'اردو (Urdu)'],
] as const;

const normalizeLanguage = (value: string) => {
  const legacyNames: Record<string, string> = {
    English: 'en',
    Hindi: 'hi',
    Punjabi: 'pa',
    Marathi: 'mr',
    Telugu: 'te',
  };
  return legacyNames[value] || value;
};

export const Settings: React.FC<{ user: any }> = ({ user }) => {
  const [prefs, setPrefs] = useState<UserPreferences>({
    theme: 'organic',
    language: 'en',
    notifications: true,
    displayName: auth.currentUser?.displayName || ''
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) {
      const storedPrefs = window.localStorage.getItem(GUEST_PREFS_KEY);
      if (storedPrefs) {
        const parsed = JSON.parse(storedPrefs) as UserPreferences;
        const nextPrefs = { ...prefs, ...parsed, language: normalizeLanguage(parsed.language || 'en') };
        setPrefs(nextPrefs);
        void i18n.changeLanguage(nextPrefs.language);
        document.documentElement.classList.remove('dark', 'light', 'organic');
        document.documentElement.classList.add(parsed.theme || 'organic');
      }
      return;
    }

    const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        if (data.preferences) {
          setPrefs(prev => ({ 
            ...prev, 
            ...data.preferences, 
            language: normalizeLanguage(data.preferences.language || 'en'),
            displayName: prev.displayName === (user?.displayName || '') ? (data.displayName || prev.displayName) : prev.displayName 
          }));
        }
      }
    });

    return () => unsubscribe();
  }, [user]);

  const handleLanguageChange = (language: string) => {
    setPrefs(prev => ({ ...prev, language }));
    void i18n.changeLanguage(language);
  };

  const handleThemeChange = (t: 'organic' | 'light' | 'dark') => {
    setPrefs({ ...prefs, theme: t });
    // Apply theme immediately for preview
    document.documentElement.classList.remove('dark', 'light', 'organic');
    document.documentElement.classList.add(t);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      if (!auth.currentUser) {
        window.localStorage.setItem(
          GUEST_PREFS_KEY,
          JSON.stringify({
            theme: prefs.theme,
            language: prefs.language,
            notifications: prefs.notifications,
            displayName: prefs.displayName,
          }),
        );
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        return;
      }

      // Update preferences
      await updateUserPreferences(auth.currentUser.uid, {
        theme: prefs.theme,
        language: prefs.language,
        notifications: prefs.notifications
      });
      
      // Update profile information
      await updateUserProfile(auth.currentUser.uid, {
        displayName: prefs.displayName
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-left space-y-2">
        <h2 className="text-4xl font-bold font-serif uppercase tracking-tight">App Settings</h2>
        <p className="text-earth-500">
          Customize your BHOOMI experience and manage your account preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <section className="card-organic space-y-6">
            <div className="flex items-center gap-3 border-b border-earth-100 pb-4">
              <User className="text-earth-600" />
              <h3 className="font-bold uppercase tracking-widest text-sm">Profile Information</h3>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-earth-400">Display Name</label>
                <input 
                  type="text" 
                  value={prefs.displayName}
                  onChange={(e) => setPrefs({ ...prefs, displayName: e.target.value })}
                  className="w-full p-4 rounded-2xl border border-earth-100 bg-earth-50 text-earth-800 focus:outline-none focus:ring-2 focus:ring-earth-600"
                  placeholder="Enter your name"
                />
                <p className="text-[10px] text-earth-400 italic">This name will be visible across the BHOOMI platform</p>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-earth-400">Email Address</label>
                <input 
                  type="email" 
                  value={auth.currentUser?.email || 'Guest mode'} 
                  readOnly
                  className="w-full p-4 rounded-2xl border border-earth-100 bg-earth-50 text-earth-800 focus:outline-none opacity-70"
                />
              </div>
            </div>
          </section>

          <section className="card-organic space-y-6">
            <div className="flex items-center gap-3 border-b border-earth-100 pb-4">
              <Palette className="text-earth-600" />
              <h3 className="font-bold uppercase tracking-widest text-sm">Appearance</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(['organic', 'light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => handleThemeChange(t)}
                  className={`p-4 rounded-2xl border-2 transition-all text-center uppercase tracking-widest text-xs font-bold ${
                    prefs.theme === t 
                      ? 'border-earth-600 bg-earth-50 text-earth-600' 
                      : 'border-earth-100 text-earth-400 hover:border-earth-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </section>

          <section className="card-organic space-y-6">
            <div className="flex items-center gap-3 border-b border-earth-100 pb-4">
              <Globe className="text-earth-600" />
              <h3 className="font-bold uppercase tracking-widest text-sm">Localization</h3>
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-earth-400">Preferred Language</label>
              <select 
                value={prefs.language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="w-full p-4 rounded-2xl border border-earth-100 bg-earth-50 text-earth-800 focus:outline-none focus:ring-2 focus:ring-earth-600"
              >
                {languageOptions.map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
            </div>
          </section>

          <div className="flex gap-4">
            <button 
              onClick={handleSave}
              disabled={loading}
              className="flex-1 btn-organic flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : (saved ? <CheckCircle2 size={20} /> : <Save size={20} />)}
              {saved ? 'PREFERENCES SAVED' : 'SAVE CHANGES'}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <section className="card-organic space-y-6">
            <div className="flex items-center gap-3 border-b border-earth-100 pb-4">
              <Bell className="text-earth-600" />
              <h3 className="font-bold uppercase tracking-widest text-sm">Notifications</h3>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-earth-700">Push Notifications</span>
              <button 
                onClick={() => setPrefs({ ...prefs, notifications: !prefs.notifications })}
                className={`w-12 h-6 rounded-full transition-colors relative ${prefs.notifications ? 'bg-earth-600' : 'bg-earth-200'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${prefs.notifications ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
          </section>

          <section className="card-organic border-red-100 bg-red-50/30">
            <div className="flex items-center gap-3 border-b border-red-100 pb-4 mb-6">
              <LogOut className="text-red-600" />
              <h3 className="font-bold uppercase tracking-widest text-sm text-red-600">
                {auth.currentUser ? 'Account Actions' : 'Guest Session'}
              </h3>
            </div>
            {auth.currentUser ? (
              <button 
                onClick={handleSignOut}
                className="w-full p-4 rounded-2xl bg-red-600 text-white font-bold uppercase tracking-widest text-xs hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
              >
                Sign Out from BHOOMI
              </button>
            ) : (
              <p className="text-sm text-earth-600 leading-relaxed">
                Guest mode stores preferences only on this device. Sign in with Google when you want cloud sync and saved history across sessions.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
