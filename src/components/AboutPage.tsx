import React, { useState } from 'react';
import { Leaf, ShieldCheck, Users, Globe, Award, Heart, Smartphone, Download, X, Share2, Copy, QrCode } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ShareButton } from './ShareButton';
import { QRCodeSVG } from 'qrcode.react';

export const AboutPage: React.FC = () => {
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  
  // Detect if we are in the Dev environment
  const isDev = window.location.hostname.includes('ais-dev-') || window.location.hostname.includes('localhost');
  const sharedUrl = import.meta.env.VITE_SHARED_APP_URL || '';
  
  // If we are in dev and sharedUrl is missing, we are likely showing the dev URL which is BAD for sharing
  const isShowingDevUrl = isDev && !sharedUrl;
  const displayUrl = sharedUrl || window.location.origin;

  const [healthStatus, setHealthStatus] = useState<'checking' | 'ok' | 'error'>('checking');

  React.useEffect(() => {
    fetch('/api/health')
      .then(res => res.ok ? setHealthStatus('ok') : setHealthStatus('error'))
      .catch(() => setHealthStatus('error'));
  }, []);

  return (
    <div className="space-y-16 py-8">
      {/* Dev Environment Warning */}
      {isDev && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`border p-6 rounded-[32px] flex items-start gap-6 shadow-xl ${
            isShowingDevUrl ? 'bg-red-50 border-red-200 text-red-900' : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <div className={`p-3 rounded-2xl ${isShowingDevUrl ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
            <ShieldCheck size={24} />
          </div>
          <div className="space-y-2">
            <p className="font-bold text-lg">
              {isShowingDevUrl ? '🚨 PUBLIC LINK NOT ACTIVE' : '⚠️ SHARING WARNING'}
            </p>
            <div className="text-sm leading-relaxed space-y-3">
              {isShowingDevUrl ? (
                <>
                  <p>
                    You haven't activated the <strong>Public Link</strong> yet. The link currently shown below is your <strong>Private Dev URL</strong>, which will show "Page Not Found" for your friends.
                  </p>
                  <div className="bg-white/50 p-4 rounded-2xl border border-red-100 space-y-2">
                    <p className="font-bold">How to fix this:</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Click the <strong>"Share"</strong> button in the top-right corner of AI Studio.</li>
                      <li>Once shared, the <strong>Public Link</strong> will appear below automatically.</li>
                      <li>Send that link to your friends!</li>
                    </ol>
                  </div>
                </>
              ) : (
                <p>
                  You are currently in the <strong>Development Editor</strong>. Please ensure you share the <strong>Public Link</strong> shown below, not the URL from your browser's address bar.
                </p>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Install Guide Modal */}
      <AnimatePresence>
        {showInstallGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] p-8 max-w-md w-full shadow-2xl relative"
            >
              <button 
                onClick={() => setShowInstallGuide(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-earth-50 text-earth-400"
              >
                <X size={20} />
              </button>
              
              <div className="space-y-6">
                <div className="bg-earth-100 w-16 h-16 rounded-3xl flex items-center justify-center text-earth-600 mx-auto">
                  <Smartphone size={32} />
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-bold font-serif text-earth-900">Install BHOOMI AI</h3>
                  <p className="text-earth-500 mt-2">Follow these steps to add BHOOMI to your home screen.</p>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-4 items-start">
                    <div className="bg-earth-600 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-1">1</div>
                    <p className="text-sm text-earth-700">Open this link in <strong>Safari</strong> (iOS) or <strong>Chrome</strong> (Android).</p>
                  </div>
                  <div className="flex gap-4 items-start">
                    <div className="bg-earth-600 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-1">2</div>
                    <p className="text-sm text-earth-700">Tap the <strong>Share</strong> button (iOS) or <strong>Menu</strong> dots (Android).</p>
                  </div>
                  <div className="flex gap-4 items-start">
                    <div className="bg-earth-600 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-1">3</div>
                    <p className="text-sm text-earth-700">Select <strong>"Add to Home Screen"</strong> from the options.</p>
                  </div>
                </div>

                <button 
                  onClick={() => setShowInstallGuide(false)}
                  className="w-full btn-organic"
                >
                  GOT IT
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="text-center max-w-3xl mx-auto space-y-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-block bg-earth-600 p-4 rounded-3xl mb-4"
        >
          <Leaf className="text-white w-10 h-10" />
        </motion.div>
        <h2 className="text-5xl font-bold font-serif text-earth-900">About BHOOMI AI</h2>
        <p className="text-xl text-earth-600 font-serif italic">
          "Nurturing the earth, empowering the farmer."
        </p>
        <p className="text-earth-500 leading-relaxed text-lg">
          BHOOMI is an AI-powered agricultural ecosystem designed to bridge the gap between traditional farming wisdom and modern technological precision. Our mission is to ensure global food security by providing every farmer with a world-class agricultural expert in their pocket.
        </p>
      </div>

      {/* New Get the App Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="rounded-[32px] shadow-sm bg-earth-50 border border-earth-200 p-8 md:p-12">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="bg-earth-600 p-4 rounded-3xl text-white shadow-lg relative">
              <Share2 size={32} />
              <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-earth-50 ${
                healthStatus === 'ok' ? 'bg-green-500' : healthStatus === 'error' ? 'bg-red-500' : 'bg-amber-500 animate-pulse'
              }`} />
            </div>
            <div className="space-y-1">
              <span className={`text-[10px] font-bold uppercase tracking-widest ${
                healthStatus === 'ok' ? 'text-green-600' : healthStatus === 'error' ? 'text-red-600' : 'text-amber-600'
              }`}>
                {healthStatus === 'ok' ? 'System Online' : healthStatus === 'error' ? 'System Offline' : 'Checking Status...'}
              </span>
              <h3 className="text-3xl font-bold font-serif text-earth-900">Share BHOOMI AI</h3>
            </div>
            <p className="text-earth-600 leading-relaxed">
              {isShowingDevUrl 
                ? "Your public link is not ready yet. Click 'Share' in the top-right corner of AI Studio to get your public link."
                : "Help other farmers in your community! Share the link or let them scan the QR code to run BHOOMI AI directly on their mobile."}
            </p>
            
            {!isShowingDevUrl ? (
              <>
                <div className="bg-white p-4 rounded-3xl border-4 border-earth-100 flex justify-center shadow-inner my-4">
                  <QRCodeSVG 
                    value={displayUrl} 
                    size={160}
                    fgColor="#1a1a1a"
                    level="H"
                    includeMargin={true}
                  />
                </div>

                <div className="w-full space-y-3">
                  <ShareButton 
                    className="btn-organic w-full py-4 flex items-center justify-center gap-3 text-lg" 
                    iconSize={24}
                    url={displayUrl}
                  />
                  <div className="flex items-center gap-2 bg-white p-3 rounded-2xl border border-earth-200">
                    <input 
                      readOnly 
                      value={displayUrl} 
                      className="flex-1 bg-transparent text-xs text-earth-500 outline-none"
                    />
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(displayUrl);
                        alert("Link copied to clipboard!");
                      }}
                      className="p-2 hover:bg-earth-50 rounded-lg text-earth-600 transition-colors"
                      title="Copy Link"
                    >
                      <Copy size={16} />
                    </button>
                  </div>
                  <p className="text-[10px] text-earth-400 uppercase font-bold tracking-widest">Works in any modern browser</p>
                </div>
              </>
            ) : (
              <div className="w-full p-8 bg-white rounded-[32px] border-2 border-dashed border-red-200 text-center space-y-4">
                <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center text-red-500 mx-auto">
                  <Share2 size={32} />
                </div>
                <p className="text-red-900 font-bold">Public Link Inactive</p>
                <p className="text-xs text-red-600">Click the "Share" button in AI Studio to activate your public URL.</p>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-[32px] shadow-sm bg-earth-50 border border-earth-200 p-8 md:p-12">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="bg-earth-600 p-4 rounded-3xl text-white shadow-lg">
              <Smartphone size={32} />
            </div>
            <h3 className="text-3xl font-bold font-serif text-earth-900">Install BHOOMI AI</h3>
            <p className="text-earth-600 leading-relaxed">
              Add BHOOMI to your home screen for a full-screen experience and faster access in the field.
            </p>
            <button 
              onClick={() => setShowInstallGuide(true)}
              className="btn-organic w-full py-4 flex items-center justify-center gap-3 text-lg"
            >
              <Download size={24} /> INSTALL GUIDE
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Experience Section */}
      <div className="rounded-[32px] shadow-sm bg-earth-50 border border-earth-200 p-8 md:p-12">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-earth-200 text-earth-700 text-xs font-bold uppercase tracking-wider">
              <Smartphone size={14} /> Mobile Experience
            </div>
            <h3 className="text-3xl font-bold font-serif text-earth-900">Get BHOOMI on your Phone</h3>
            <p className="text-earth-600 leading-relaxed">
              BHOOMI is a web-based application that runs in any modern browser (Chrome, Safari, Firefox, Edge). You can also install it as a Progressive Web App (PWA) for a better experience.
            </p>
            
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="bg-earth-600 text-white w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold">1</div>
                <div>
                  <p className="font-bold text-earth-900">Open in Browser</p>
                  <p className="text-sm text-earth-500">Open the shared link in Safari (iOS) or Chrome (Android).</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="bg-earth-600 text-white w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold">2</div>
                <div>
                  <p className="font-bold text-earth-900">Add to Home Screen</p>
                  <p className="text-sm text-earth-500">Tap the "Share" icon (iOS) or "Menu" dots (Android) and select <strong>"Add to Home Screen"</strong>.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="bg-earth-600 text-white w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold">3</div>
                <div>
                  <p className="font-bold text-earth-900">Launch BHOOMI</p>
                  <p className="text-sm text-earth-500">Find the BHOOMI icon on your home screen and start using it like a native app!</p>
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-4 pt-4">
              <button 
                onClick={() => setShowInstallGuide(true)}
                className="btn-organic flex items-center gap-2 px-6 py-3"
              >
                <Download size={18} /> INSTALL APP
              </button>
              <ShareButton 
                className="bg-white border border-earth-200 text-earth-600 px-6 py-3 rounded-2xl font-bold text-sm hover:bg-earth-50 transition-colors flex flex-row items-center gap-2" 
                iconSize={18}
                url={displayUrl}
              />
            </div>
          </div>
          <div className="w-full md:w-64 flex-shrink-0">
            <div className="aspect-[9/16] bg-earth-900 rounded-[2.5rem] border-[8px] border-earth-800 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-earth-800 rounded-b-2xl z-20" />
              <div className="absolute inset-0 bg-earth-100 flex flex-col items-center justify-center p-6 text-center space-y-4">
                <div className="bg-earth-600 p-3 rounded-2xl shadow-lg">
                  <Leaf className="text-white w-8 h-8" />
                </div>
                <p className="font-serif font-bold text-earth-900">BHOOMI</p>
                <div className="w-full h-1 bg-earth-200 rounded-full" />
                <div className="w-2/3 h-1 bg-earth-200 rounded-full" />
                <div className="mt-4 p-2 bg-white rounded-xl shadow-sm border border-earth-200 flex items-center gap-2">
                  <Download size={16} className="text-earth-600" />
                  <span className="text-[10px] font-bold text-earth-400 uppercase">Ready to Install</span>
                </div>
                <button 
                  onClick={() => setShowInstallGuide(true)}
                  className="mt-4 btn-organic text-xs py-2 px-4 flex items-center gap-2"
                >
                  <Download size={14} /> DOWNLOAD NOW
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="card-organic space-y-4 hover:shadow-lg transition-shadow">
          <div className="bg-earth-100 w-12 h-12 rounded-2xl flex items-center justify-center text-earth-600">
            <ShieldCheck size={24} />
          </div>
          <h3 className="text-xl font-bold font-serif">Reliable Data</h3>
          <p className="text-sm text-earth-500 leading-relaxed">
            Our AI models are trained on vast datasets of plant pathology and agronomy to provide accurate, science-backed recommendations.
          </p>
        </div>
        <div className="card-organic space-y-4 hover:shadow-lg transition-shadow">
          <div className="bg-earth-100 w-12 h-12 rounded-2xl flex items-center justify-center text-earth-600">
            <Globe size={24} />
          </div>
          <h3 className="text-xl font-bold font-serif">Global Reach</h3>
          <p className="text-sm text-earth-500 leading-relaxed">
            Designed to work across different climates and soil types globally, supporting diverse agricultural practices.
          </p>
        </div>
        <div className="card-organic space-y-4 hover:shadow-lg transition-shadow">
          <div className="bg-earth-100 w-12 h-12 rounded-2xl flex items-center justify-center text-earth-600">
            <Users size={24} />
          </div>
          <h3 className="text-xl font-bold font-serif">Community First</h3>
          <p className="text-sm text-earth-500 leading-relaxed">
            We prioritize the needs of small-scale farmers, providing tools that were previously only accessible to large industrial farms.
          </p>
        </div>
      </div>

      <div className="rounded-[32px] shadow-sm bg-earth-900 text-white border-none p-12 overflow-hidden relative">
        <div className="relative z-10 max-w-2xl">
          <h3 className="text-3xl font-bold font-serif mb-6">Our Vision for 2030</h3>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="bg-white/10 p-2 rounded-lg h-fit mt-1"><Award size={20} /></div>
              <p className="text-earth-300">Reduce crop loss due to preventable diseases by 40% globally.</p>
            </div>
            <div className="flex gap-4">
              <div className="bg-white/10 p-2 rounded-lg h-fit mt-1"><Heart size={20} /></div>
              <p className="text-earth-300">Promote organic and sustainable farming practices to restore soil health.</p>
            </div>
          </div>
        </div>
        <div className="absolute -right-20 -bottom-20 opacity-10 rotate-12">
          <Leaf size={400} />
        </div>
      </div>

      <div className="text-center space-y-4">
        <p className="text-earth-400 text-sm font-medium uppercase tracking-widest">The Team Behind BHOOMI</p>
        <div className="flex justify-center gap-4">
          <div className="w-12 h-12 rounded-full bg-earth-200 border-2 border-white shadow-sm" />
          <div className="w-12 h-12 rounded-full bg-earth-300 border-2 border-white shadow-sm" />
          <div className="w-12 h-12 rounded-full bg-earth-400 border-2 border-white shadow-sm" />
        </div>
        <p className="text-earth-500 italic font-serif">"Building a greener future, one leaf at a time."</p>
      </div>
    </div>
  );
};
