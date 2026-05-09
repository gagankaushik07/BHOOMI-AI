import React, { useState } from 'react';
import { Share2, Check, Copy, QrCode, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';

export const ShareButton: React.FC<{ className?: string; iconSize?: number; showText?: boolean; url?: string }> = ({ 
  className = "", 
  iconSize = 20,
  showText = false,
  url
}) => {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const shareUrl = url || import.meta.env.VITE_SHARED_APP_URL || window.location.origin;
  const shareTitle = "BHOOMI AI - Your Agricultural Expert";
  const shareText = "Check out BHOOMI AI, an AI-powered assistant for farmers! It helps with disease detection, crop recommendations, and more.";

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.log('Error sharing:', error);
          setShowQR(true);
        }
      }
    } else {
      setShowQR(true);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  return (
    <>
      <button
        onClick={handleShare}
        className={`relative flex flex-col items-center justify-center transition-all duration-300 ${className}`}
        title="Share BHOOMI AI"
      >
        <AnimatePresence mode="wait">
          {copied ? (
            <motion.div
              key="check"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
            >
              <Check size={iconSize} className="text-emerald-600" />
            </motion.div>
          ) : (
            <motion.div
              key="share"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
            >
              <Share2 size={iconSize} />
            </motion.div>
          )}
        </AnimatePresence>
        {showText && (
          <span className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${copied ? 'text-emerald-600' : ''}`}>
            {copied ? 'Copied!' : 'Share'}
          </span>
        )}
      </button>

      {/* QR Code Modal */}
      <AnimatePresence>
        {showQR && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] p-8 max-w-sm w-full shadow-2xl relative text-center"
            >
              <button 
                onClick={() => setShowQR(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-earth-50 text-earth-400"
              >
                <X size={20} />
              </button>
              
              <div className="space-y-6">
                <div className="bg-earth-100 w-16 h-16 rounded-3xl flex items-center justify-center text-earth-600 mx-auto">
                  <QrCode size={32} />
                </div>
                
                <div>
                  <h3 className="text-2xl font-bold font-serif text-earth-900">Share with Others</h3>
                  <p className="text-earth-500 mt-2 text-sm">Scan this QR code with another mobile to open BHOOMI AI instantly.</p>
                </div>

                <div className="bg-white p-4 rounded-3xl border-4 border-earth-100 flex justify-center shadow-inner">
                  <QRCodeSVG 
                    value={shareUrl} 
                    size={200}
                    fgColor="#1a1a1a"
                    level="H"
                    includeMargin={true}
                  />
                </div>

                <div className="space-y-3">
                  <button 
                    onClick={handleCopy}
                    className="w-full btn-organic flex items-center justify-center gap-2"
                  >
                    {copied ? <Check size={18} /> : <Copy size={18} />}
                    {copied ? 'COPIED!' : 'COPY LINK'}
                  </button>
                  <p className="text-[10px] text-earth-400 uppercase font-bold tracking-widest">
                    {shareUrl.substring(0, 40)}...
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
