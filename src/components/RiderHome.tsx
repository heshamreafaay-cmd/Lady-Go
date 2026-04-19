import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Search, 
  Navigation, 
  DollarSign, 
  CreditCard, 
  Wallet,
  ShieldCheck,
  Star,
  ChevronRight,
  Phone,
  Share2,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  Sparkles,
  Zap,
  Users,
  Package
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { loadGoogleMaps } from '../lib/maps';
import FaceScan from './FaceScan';

type HomeScreenState = 'request' | 'face_scan' | 'searching' | 'tracking' | 'completed';

interface RiderHomeProps {
  onSOS: () => void;
}

export default function RiderHome({ onSOS }: RiderHomeProps) {
  const [state, setState] = useState<HomeScreenState>('request');
  const [destination, setDestination] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'wallet'>('wallet');
  const [walletBalance, setWalletBalance] = useState(2450.00);
  const [error, setError] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  
  const mapRef = useRef<HTMLDivElement>(null);
  const [googleMaps, setGoogleMaps] = useState<any>(null);

  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (apiKey) {
      loadGoogleMaps(apiKey).then(setGoogleMaps).catch(console.error);
    }
  }, []);

  useEffect(() => {
    if (googleMaps && mapRef.current && (state === 'tracking' || state === 'searching')) {
      const map = new googleMaps.maps.Map(mapRef.current, {
        center: { lat: 30.0444, lng: 31.2357 },
        zoom: 14,
        disableDefaultUI: true,
      });

      if (state === 'tracking') {
        new googleMaps.maps.Marker({
          position: { lat: 30.0444, lng: 31.2357 },
          map,
          icon: {
            path: googleMaps.maps.SymbolPath.FORWARD_CLOSED_ARROW,
            scale: 6,
            fillColor: "#EC4899",
            fillOpacity: 1,
            strokeWeight: 2,
            strokeColor: "#FFFFFF"
          }
        });
      }
    }
  }, [googleMaps, state]);

  const onFaceScanSuccess = async (confidence: number) => {
    setState('searching');
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data, error: rideError } = await supabase
        .from('rides')
        .insert([{
          destination,
          rider_id: user?.id,
          status: 'searching',
          fare: 140,
          payment_method: paymentMethod
        }])
        .select()
        .single();

      if (rideError) throw rideError;

      const subscription = supabase
        .channel(`ride-${data.id}`)
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rides', filter: `id=eq.${data.id}` }, (payload) => {
          if (payload.new.status === 'accepted') {
            setState('tracking');
          } else if (payload.new.status === 'completed') {
            setState('completed');
          }
        })
        .subscribe();

      setTimeout(() => {
        if (state === 'searching') setState('tracking');
      }, 4000);

      return () => {
        subscription.unsubscribe();
      };
    } catch (err: any) {
      setTimeout(() => setState('tracking'), 3000);
    }
  };

  const driverInfo = {
    name: 'سارة الكابتن',
    rating: 4.98,
    car: 'مرسيدس GLA - وردي لؤلؤي',
    plate: 'ل ك ج ٩ ٨ ٧ ٦',
    image: 'https://picsum.photos/seed/driver/200/200'
  };

  const containerVariants = {
    initial: { opacity: 0, scale: 0.98, y: 10 },
    animate: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 25 } },
    exit: { opacity: 0, scale: 0.98, y: -10 }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-12 font-sans" dir="rtl">
      <AnimatePresence mode="wait">
        {state === 'request' && (
          <motion.div key="request" {...containerVariants} className="space-y-12">
            <div className="bg-brand-text rounded-[4rem] p-12 text-white relative overflow-hidden shadow-lux group transition-all">
              <div className="absolute top-0 right-0 w-[60%] h-full bg-brand-primary/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/4 animate-pulse" />
              <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-8">
                  <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md px-5 py-2 rounded-full border border-white/20">
                    <Sparkles size={18} className="text-brand-primary" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/80">Lady Go Exclusive</span>
                  </div>
                  <h3 className="text-6xl font-black leading-tight tracking-tighter">
                    أين ستأخذكِ <span className="text-brand-primary">رحلتكِ</span> القادمة؟
                  </h3>
                  <div className="flex items-center gap-6">
                    <div className="flex -space-x-4">
                      {[1, 2, 3].map(i => (
                        <img key={i} src={`https://picsum.photos/seed/${i + 10}/100/100`} className="w-12 h-12 rounded-full border-2 border-brand-text shadow-xl" alt="Rider" referrerPolicy="no-referrer" />
                      ))}
                    </div>
                    <div><p className="text-lg font-black text-white">+١٥٠٠ سيدة</p></div>
                  </div>
                </div>
                <div className="bg-white/5 backdrop-blur-3xl p-10 rounded-[3rem] border border-white/10 space-y-6">
                  <div className="space-y-4">
                    <div className="w-full h-16 bg-white/5 rounded-2xl flex items-center px-6 text-white/40 font-bold border border-white/10">موقعي الحالي (الزمالك)</div>
                    <input 
                      type="text" 
                      placeholder="إلى أين نذهب؟" 
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full h-16 bg-white rounded-2xl px-6 text-brand-text font-black outline-none shadow-ux" 
                    />
                  </div>
                  {destination && (
                    <div className="bg-brand-primary/10 p-6 rounded-3xl border border-brand-primary/20 flex items-center justify-between">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-brand-primary rounded-2xl flex items-center justify-center text-white shadow-primary"><DollarSign size={24} /></div>
                          <div><p className="text-3xl font-black text-brand-text">١٤٠ <span className="text-lg text-brand-primary">ج.م</span></p></div>
                       </div>
                    </div>
                  )}
                  <motion.button onClick={() => setState('face_scan')} disabled={!destination} className="w-full h-16 bg-brand-primary disabled:opacity-30 text-white font-black rounded-2xl transition-all text-xl">تأكيد طلب الرحلة</motion.button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'سريعة', icon: Zap, color: 'bg-brand-primary/10 text-brand-primary' },
                  { label: 'بريستيج', icon: Star, color: 'bg-brand-secondary/10 text-brand-secondary' },
                  { label: 'ليدي فان', icon: Users, color: 'bg-brand-text text-white' },
                  { label: 'ليدي دليفري', icon: Package, color: 'bg-brand-bg text-brand-text' },
                ].map((cat, i) => (
                  <div key={i} className="bg-brand-card p-8 rounded-[3rem] border border-white shadow-lux text-center">
                     <div className={`w-14 h-14 ${cat.color} rounded-2xl flex items-center justify-center mx-auto mb-4 italic`}><cat.icon size={28} /></div>
                     <h4 className="text-xl font-black text-brand-text">{cat.label}</h4>
                  </div>
                ))}
            </div>
          </motion.div>
        )}

        {state === 'face_scan' && (
          <motion.div key="face_scan" {...containerVariants} className="max-w-md mx-auto w-full bg-brand-card p-14 rounded-[4.5rem] shadow-lux border border-white text-center space-y-12">
            <h2 className="text-4xl font-black text-brand-text tracking-tighter">التحقق الهوياتي</h2>
            <FaceScan onSuccess={onFaceScanSuccess} onError={(msg) => setError(msg)} />
            <button onClick={() => setState('request')} className="text-brand-muted text-sm font-black uppercase underline">إلغاء الطلب</button>
          </motion.div>
        )}

        {state === 'searching' && (
          <motion.div key="searching" {...containerVariants} className="max-w-md mx-auto w-full bg-brand-card p-12 rounded-[3.5rem] shadow-lux border border-white text-center space-y-10">
            <div className="h-64 rounded-3xl overflow-hidden relative border border-brand-primary/10"><div ref={mapRef} className="absolute inset-0" /></div>
            <h2 className="text-3xl font-black text-brand-text">نبحث عن سائقة...</h2>
            <button onClick={() => setState('request')} className="w-full h-14 bg-brand-bg text-brand-muted font-black rounded-2xl">إلغاء البحث</button>
          </motion.div>
        )}

        {state === 'tracking' && (
          <motion.div key="tracking" {...containerVariants} className="space-y-6">
            <div className="h-96 bg-brand-bg rounded-[3rem] relative overflow-hidden shadow-ux border-2 border-white"><div ref={mapRef} className="absolute inset-0" /></div>
            <div className="bg-white p-6 rounded-[2.5rem] shadow-2xl border border-white space-y-6">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                     <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-brand-primary/10"><img src={driverInfo.image} alt={driverInfo.name} referrerPolicy="no-referrer" /></div>
                     <div><h4 className="font-black text-xl text-brand-text">{driverInfo.name}</h4><div className="flex items-center gap-1 text-amber-500"><Star size={14} fill="currentColor" /><span className="text-xs font-black">{driverInfo.rating}</span></div></div>
                  </div>
                  <div className="text-left"><p className="font-bold text-brand-text">{driverInfo.car}</p><span className="mt-1 px-3 py-1 bg-brand-text text-white text-[10px] font-black rounded-lg">{driverInfo.plate}</span></div>
               </div>
               <div className="h-px bg-brand-bg" />
               <div className="grid grid-cols-3 gap-2">
                  <button className="h-14 bg-brand-bg text-brand-text rounded-2xl flex items-center justify-center"><Phone size={20} /></button>
                  <button className="h-14 bg-brand-bg text-brand-text rounded-2xl flex items-center justify-center"><Share2 size={20} /></button>
                  <button onClick={() => setState('completed')} className="h-14 bg-emerald-500 text-white font-black rounded-2xl shadow-md">تم الوصول</button>
               </div>
            </div>
          </motion.div>
        )}

        {state === 'completed' && (
          <motion.div key="completed" {...containerVariants} className="max-w-md mx-auto w-full bg-white p-10 rounded-[3rem] shadow-2xl border border-white text-center space-y-8">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto"><CheckCircle2 size={40} /></div>
            <h2 className="text-3xl font-black text-brand-text">وصلتِ بسلام!</h2>
            <div className="bg-brand-bg p-6 rounded-3xl space-y-3">
               <div className="flex justify-between text-sm font-bold text-brand-muted"><span>تكلفة المشوار</span><span className="text-brand-text">٨٥.٠٠ ج.م</span></div>
            </div>
            <div className="flex justify-center gap-2">
               {[1, 2, 3, 4, 5].map((s) => (
                 <button key={s} onClick={() => setRating(s)} className={`transition-all ${rating >= s ? 'text-amber-500 scale-110' : 'text-brand-bg'}`}><Star size={32} fill={rating >= s ? 'currentColor' : 'none'} className={rating >= s ? '' : 'text-brand-muted/20'} /></button>
               ))}
            </div>
            <button onClick={() => { setState('request'); setDestination(''); setRating(0); }} className="w-full h-16 bg-brand-primary text-white font-black rounded-2xl shadow-primary">العودة للرئيسية</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
