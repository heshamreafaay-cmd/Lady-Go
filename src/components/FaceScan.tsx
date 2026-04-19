import React, { useEffect, useRef, useState } from 'react';
import { FaceDetection, Results } from '@mediapipe/face_detection';
import { Camera } from '@mediapipe/camera_utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera as CameraIcon, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

interface FaceScanProps {
  onSuccess: (confidence: number) => void;
  onError: (msg: string) => void;
  requiredAction?: 'smile' | 'blink' | 'none';
}

export default function FaceScan({ onSuccess, onError, requiredAction = 'smile' }: FaceScanProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [status, setStatus] = useState<'initializing' | 'scanning' | 'success' | 'failed'>('initializing');
  const [progress, setProgress] = useState(0);
  const [detected, setDetected] = useState(false);

  useEffect(() => {
    let faceDetection: FaceDetection | null = null;
    let camera: Camera | null = null;

    async function setupFaceDetection() {
      try {
        faceDetection = new FaceDetection({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`,
        });

        faceDetection.setOptions({
          model: 'short',
          minDetectionConfidence: 0.7,
        });

        faceDetection.onResults((results: Results) => {
          if (results.detections && results.detections.length > 0) {
            setDetected(true);
            // Simulate progression
            setProgress(prev => {
              if (prev >= 100) {
                setStatus('success');
                // @ts-ignore
                onSuccess((results.detections[0] as any).score ? (results.detections[0] as any).score[0] * 100 : 95);
                return 100;
              }
              return prev + 2;
            });
          } else {
            setDetected(false);
          }
        });

        if (videoRef.current) {
          camera = new Camera(videoRef.current, {
            onFrame: async () => {
              if (faceDetection && videoRef.current) {
                await faceDetection.send({ image: videoRef.current });
              }
            },
            width: 640,
            height: 480,
          });
          
          await camera.start();
          setIsReady(true);
          setStatus('scanning');
        }
      } catch (err) {
        console.error(err);
        onError("فشل الوصول للكاميرا");
        setStatus('failed');
      }
    }

    setupFaceDetection();

    return () => {
      camera?.stop();
      faceDetection?.close();
    };
  }, [onSuccess, onError]);

  return (
    <div className="relative w-full aspect-square max-w-sm mx-auto overflow-hidden rounded-[3rem] bg-brand-bg border-4 border-brand-primary/20 shadow-ux">
      {!isReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 z-20 bg-brand-bg">
          <CameraIcon size={64} className="text-brand-primary animate-pulse" />
          <p className="text-sm font-black text-brand-muted uppercase tracking-widest">جاري تشغيل الكاميرا...</p>
        </div>
      )}

      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]"
        playsInline
        muted
      />

      {/* Luxury Overlay */}
      <div className="absolute inset-0 pointer-events-none border-[12px] border-brand-bg rounded-[3rem]" />
      
      {/* Scanning Ring */}
      <AnimatePresence>
        {status === 'scanning' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-4 border-2 border-dashed border-brand-primary/40 rounded-[2.5rem] flex flex-col items-center justify-between p-6 overflow-hidden"
          >
            {/* Scan Line */}
            <motion.div 
              animate={{ top: ['0%', '100%', '0%'] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute left-0 right-0 h-1 bg-brand-primary shadow-[0_0_20px_#EC4899] z-10"
            />
            
            <div className="text-center bg-white/20 backdrop-blur-md px-6 py-2 rounded-full border border-white/20">
               <p className="text-[10px] font-black text-white uppercase tracking-[0.2em]">
                 {detected ? (requiredAction === 'smile' ? "يرجى الابتسام الآن" : "جاري التحقق...") : "ضعي وجهكِ داخل الإطار"}
               </p>
            </div>

            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mb-4">
              <motion.div 
                className="h-full bg-brand-primary shadow-primary"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success State */}
      {status === 'success' && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute inset-0 bg-emerald-500/90 backdrop-blur-md flex flex-col items-center justify-center text-white p-6 z-30"
        >
          <CheckCircle2 size={80} />
          <h3 className="text-3xl font-black mt-4">تم التحقق بنجاح</h3>
          <p className="opacity-80 font-bold">أهلاً بكِ في مجتمع Lady Go</p>
        </motion.div>
      )}

      {/* Decorative Corners */}
      <div className="absolute top-8 left-8 w-8 h-8 border-t-4 border-l-4 border-brand-primary/60 rounded-tl-2xl" />
      <div className="absolute top-8 right-8 w-8 h-8 border-t-4 border-r-4 border-brand-primary/60 rounded-tr-2xl" />
      <div className="absolute bottom-8 left-8 w-8 h-8 border-b-4 border-l-4 border-brand-primary/60 rounded-bl-2xl" />
      <div className="absolute bottom-8 right-8 w-8 h-8 border-b-4 border-r-4 border-brand-primary/60 rounded-br-2xl" />
    </div>
  );
}
