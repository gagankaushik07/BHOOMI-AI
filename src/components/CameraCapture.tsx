import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, RefreshCw, Zap, ZapOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CameraCaptureProps {
  onCapture: (imageData: string) => void;
  onClose: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  const startCamera = async (mode: 'user' | 'environment') => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera API not supported in this browser.");
      }

      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      
      // Try with ideal constraints first
      let newStream;
      try {
        newStream = await navigator.mediaDevices.getUserMedia({
          video: { 
            facingMode: { ideal: mode },
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          },
          audio: false
        });
      } catch (e) {
        console.warn("High-res ideal constraints failed, trying standard:", e);
        try {
          newStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: mode },
            audio: false
          });
        } catch (e2) {
          console.warn("Facing mode failed, trying any video device:", e2);
          newStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
          });
        }
      }
      
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
      setError(null);
    } catch (err: any) {
      console.error("Camera error:", err);
      if (err.name === 'NotAllowedError') {
        setError("Camera permission denied. Please enable it in your browser settings.");
      } else if (err.name === 'NotFoundError') {
        setError("No camera found on this device.");
      } else {
        setError("Could not access camera. Try using the 'Upload' button instead.");
      }
    }
  };

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        onCapture(imageData);
      }
    }
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-4"
    >
      <div className="relative w-full max-w-2xl aspect-[3/4] md:aspect-video bg-earth-900 rounded-3xl overflow-hidden shadow-2xl">
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center space-y-4">
            <div className="bg-red-500/20 p-4 rounded-full">
              <X size={48} className="text-red-500" />
            </div>
            <p className="text-lg font-medium">{error}</p>
            <div className="flex gap-4">
              <button 
                onClick={onClose}
                className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
              >
                Close
              </button>
              <button 
                onClick={onClose}
                className="px-6 py-2 bg-earth-600 hover:bg-earth-700 rounded-xl transition-colors font-bold"
              >
                Use Upload Instead
              </button>
            </div>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef}
              autoPlay
              playsInline
              onLoadedMetadata={() => setIsReady(true)}
              className="w-full h-full object-cover"
            />
            
            {/* Camera Overlays */}
            <div className="absolute inset-0 pointer-events-none border-[20px] border-black/20">
              <div className="w-full h-full border-2 border-white/30 rounded-2xl flex items-center justify-center">
                <div className="w-64 h-64 border-2 border-dashed border-white/50 rounded-full" />
              </div>
            </div>

            {/* Controls */}
            <div className="absolute top-6 left-6 right-6 flex justify-between items-center">
              <button 
                onClick={onClose}
                className="p-3 bg-black/40 backdrop-blur-md text-white rounded-full hover:bg-black/60 transition-all"
              >
                <X size={24} />
              </button>
              
              <button 
                onClick={toggleCamera}
                className="p-3 bg-black/40 backdrop-blur-md text-white rounded-full hover:bg-black/60 transition-all"
              >
                <RefreshCw size={24} />
              </button>
            </div>

            <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-8">
              <button 
                onClick={handleCapture}
                disabled={!isReady}
                className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl active:scale-90 transition-transform disabled:opacity-50"
              >
                <div className="w-16 h-16 border-4 border-earth-900 rounded-full" />
              </button>
            </div>
          </>
        )}
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
      
      <p className="mt-6 text-white/60 text-sm font-medium uppercase tracking-widest">
        Position the plant leaf within the circle
      </p>
    </motion.div>
  );
};
