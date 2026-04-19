import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Car, 
  PenTool as Tool, 
  ClipboardCheck, 
  ChevronRight, 
  Zap, 
  MapPin, 
  Clock, 
  DollarSign, 
  Navigation, 
  CheckCircle2, 
  ShieldCheck, 
  X, 
  Phone, 
  Mic, 
  ShieldAlert, 
  Wallet, 
  ArrowUpRight, 
  TrendingUp, 
  Star, 
  Receipt, 
  Calendar, 
  CreditCard,
  Lock
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { loadGoogleMaps } from '../lib/maps';
import FaceScan from './FaceScan';
import MaintenanceView from './MaintenanceView';

interface DriverHomeProps {
  onMaintenanceClick: () => void;
  initialScreen?: DriverScreen;
}

type DriverScreen = 'dashboard' | 'incoming_request' | 'active_ride' | 'earnings' | 'maintenance_partners';

export default function DriverHome({ onMaintenanceClick, initialScreen = 'dashboard' }: DriverHomeProps) {
  const [screen, setScreen] = useState<DriverScreen>(initialScreen);
  const [isOnline, setIsOnline] = useState(false);
  const [showFaceScan, setShowFaceScan] = useState(false);
  const [completedRidesThisMonth, setCompletedRidesThisMonth] = useState(34);
  const [activeRideStep, setActiveRideStep] = useState<'pickup' | 'started' | 'completed'>('pickup');
  const [activeRidePaymentMethod, setActiveRidePaymentMethod] = useState<'cash' | 'digital'>('digital');
  const [showSOS, setShowSOS] = useState(false);
  const [incomingRide, setIncomingRide] = useState<any>(null);
  
  const mapRef = useRef<HTMLDivElement>(null);
  const [googleMaps, setGoogleMaps] = useState<any>(null);

  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (apiKey) {
      loadGoogleMaps(apiKey).then(setGoogleMaps).catch(console.error);
    }

    const rideChannel = supabase
      .channel('driver-rides')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rides', filter: 'status=eq.searching' }, (payload) => {
        if (isOnline) {
          setIncomingRide(payload.new);
          setScreen('incoming_request');
        }
      })
      .subscribe();

    return () => {
      rideChannel.unsubscribe();
    };
  }, [isOnline]);

  useEffect(() => {
    if (googleMaps && mapRef.current) {
      new googleMaps.maps.Map(mapRef.current, {
        center: { lat: 30.0444, lng: 31.2357 },
        zoom: 14,
        disableDefaultUI: true,
      });
    }
  }, [googleMaps, screen]);

  const handleOnlineToggle = () => {
    if (!isOnline) {
      setShowFaceScan(true);
    } else {
      setIsOnline(false);
    }
  };

  const handleAcceptRide = async () => {
    if (!incomingRide) return;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await supabase
        .from('rides')
        .update({ status: 'accepted', driver_id: user?.id })
        .eq('id', incomingRide.id);
      
      setScreen('active_ride');
    } catch (err) {
      setScreen('active_ride');
    }
  };

  const isEligibleForMaintenance = completedRidesThisMonth >= 30;

  const stats = [
    { label: 'أرباح اليوم', value: '٩٥٠ ج.م', icon: Zap, color: 'text-brand-primary', bg: 'bg-brand-primary/10' },
    { label: 'الرحلات', value: '١٤', icon: ClipboardCheck, color: 'text-brand-secondary', bg: 'bg-brand-secondary/10' },
    { label: 'ساعات النشاط', value: '٨.٢ س', icon: Clock, color: 'text-brand-text', bg: 'bg-brand-bg' },
  ];

  const containerVariants = {
    initial: { opacity: 0, scale: 0.98, y: 10 },
    animate: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 25 } },
    exit: { opacity: 0, scale: 0.98, y: -10 }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-12 font-sans" dir="rtl">
      <AnimatePresence mode="wait">
        {screen === 'dashboard' && (
          <motion.div key="dashboard" {...containerVariants} className="space-y-12">
            <div className="relative h-80 bg-brand-text rounded-[4rem] overflow-hidden shadow-ux border-4 border-white/50">
               <div ref={mapRef} className="absolute inset-0 opacity-40 grayscale" />
               {isOnline && (
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <motion.div 
                      animate={{ scale: [1, 2], opacity: [0.3, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-40 h-40 bg-brand-primary rounded-full blur-3xl"
                    />
                 </div>
               )}
               <div className="absolute top-10 right-10 z-10 flex gap-4">
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleOnlineToggle}
                    className={`h-16 px-10 rounded-3xl flex items-center gap-4 transition-all shadow-lux font-black text-lg ${isOnline ? 'bg-brand-primary text-white' : 'bg-brand-bg text-brand-text'}`}
                  >
                    <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-white animate-pulse shadow-[0_0_10px_white]' : 'bg-brand-text/30'}`} />
                    {isOnline ? 'أنتِ أونلاين الآن' : 'وضع عدم الاتصال'}
                  </motion.button>
               </div>
               <div className="absolute bottom-10 inset-x-10 z-10 grid grid-cols-3 gap-6">
                 {stats.map((stat, i) => (
                   <motion.div key={i} whileHover={{ y: -5 }} className="glass-card p-6 rounded-3xl flex items-center gap-5 border-white/20 shadow-2xl">
                     <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center shadow-inner`}>
                       <stat.icon size={24} />
                     </div>
                     <div>
                       <p className="text-[10px] font-black text-brand-text/40 uppercase tracking-widest mb-0.5">{stat.label}</p>
                       <p className="text-xl font-black text-brand-text leading-none">{stat.value}</p>
                     </div>
                   </motion.div>
                 ))}
               </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-10">
               <motion.div whileHover={{ y: -5 }} onClick={() => setScreen('earnings')} className="bg-brand-card p-10 rounded-[3.5rem] border border-white shadow-lux group cursor-pointer">
                  <div className="flex justify-between items-start mb-8">
                     <div className="w-16 h-16 bg-brand-primary/10 text-brand-primary rounded-[1.5rem] flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-all shadow-inner">
                        <Wallet size={32} />
                     </div>
                     <ArrowUpRight size={28} className="text-brand-muted group-hover:text-brand-primary transition-colors" />
                  </div>
                  <p className="text-sm font-black text-brand-muted uppercase tracking-widest mb-2">رصيدكِ الحالي</p>
                  <h3 className="text-5xl font-black text-brand-text tracking-tighter mb-4">٤,٧٢٠.٥٠ <span className="text-xl opacity-40 font-medium">ج.م</span></h3>
                  <div className="flex items-center gap-3 text-emerald-500 font-bold bg-emerald-50 w-fit px-4 py-1.5 rounded-full text-xs">
                     <TrendingUp size={16} />
                     <span>+١٢٪ عن الأسبوع الماضي</span>
                  </div>
               </motion.div>

               <motion.div 
                 whileHover={{ y: -5 }} 
                 onClick={onMaintenanceClick} 
                 className={`p-10 rounded-[3.5rem] space-y-8 shadow-lux group cursor-pointer relative overflow-hidden ${isEligibleForMaintenance ? 'bg-brand-text' : 'bg-brand-bg grayscale opacity-60'}`}
               >
                  {!isEligibleForMaintenance && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/10 z-20 backdrop-blur-sm">
                       <div className="bg-white/90 p-4 rounded-2xl flex items-center gap-3 text-brand-text font-black text-sm border border-brand-primary/20">
                          <Lock size={16} />
                          يتبقى {30 - completedRidesThisMonth} رحلة للاستفادة
                       </div>
                    </div>
                  )}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/10 rounded-full blur-[80px]" />
                  <div className="flex justify-between items-start relative z-10">
                     <div className="w-16 h-16 bg-white/10 rounded-[1.5rem] flex items-center justify-center group-hover:bg-brand-primary transition-all">
                        <Tool size={32} className={isEligibleForMaintenance ? "text-brand-primary" : "text-brand-muted"} />
                     </div>
                  </div>
                  <div className="relative z-10 text-white">
                     <h3 className="text-4xl font-black tracking-tighter mb-2 leading-none">صيانة Lady Go</h3>
                     <p className="text-xl font-medium leading-relaxed opacity-50">جودة عالمية وخصم ٥٠٪ حصري لكِ</p>
                  </div>
                  <div className="relative z-10 flex items-center justify-between text-white/40">
                     <p className="text-sm font-bold">قانون ٨٧ لسنة ٢٠١٨</p>
                     <ChevronRight size={24} />
                  </div>
               </motion.div>
            </div>

            {isOnline && (
              <motion.button 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                onClick={() => setScreen('incoming_request')}
                className="w-full h-16 bg-brand-bg border-4 border-dashed border-brand-primary/20 rounded-3xl text-brand-primary font-black uppercase tracking-widest text-sm hover:bg-brand-primary/5 transition-all animate-pulse"
              >
                 انتظار طلبات جديدة (محاكاة وصول طلب)
              </motion.button>
            )}
          </motion.div>
        )}

        {screen === 'incoming_request' && (
          <motion.div key="request" {...containerVariants} className="max-w-md mx-auto w-full bg-brand-card rounded-[4.5rem] shadow-lux border-4 border-white overflow-hidden relative">
             <div className="absolute top-0 inset-x-0 h-2 bg-brand-primary animate-progress" />
             <div className="h-64 bg-brand-text relative">
                <div ref={mapRef} className="absolute inset-0 opacity-30 grayscale" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-text to-transparent" />
                <div className="absolute top-10 right-10 flex items-center gap-4 bg-brand-primary p-4 rounded-3xl shadow-primary">
                   <Clock size={24} className="text-white animate-pulse" />
                   <span className="font-black text-white text-2xl tracking-tighter">٠:١٥ ثانية</span>
                </div>
             </div>
             <div className="p-12 space-y-10 relative">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-6">
                      <div className="w-24 h-24 rounded-[2.5rem] overflow-hidden border-4 border-white shadow-lux">
                         <img src={`https://picsum.photos/seed/${incomingRide?.rider_id || 'random'}/200/200`} alt="Rider" referrerPolicy="no-referrer" />
                      </div>
                      <div>
                         <h4 className="font-black text-3xl text-brand-text tracking-tighter leading-none mb-2">نادين كمال</h4>
                         <div className="flex items-center gap-1.5 text-brand-primary">
                            <Star size={18} fill="currentColor" />
                            <span className="text-lg font-black mt-1">٤.٩٩</span>
                         </div>
                      </div>
                   </div>
                   <div className="text-left">
                      <p className="text-[10px] font-black text-brand-muted uppercase tracking-[0.2em] mb-1">الأرباح</p>
                      <p className="font-black text-4xl text-brand-primary tracking-tighter leading-none">{incomingRide?.fare || 120}<span className="text-lg opacity-40 font-medium">ج.م</span></p>
                   </div>
                </div>
                <div className="space-y-8 relative pr-4">
                   <div className="absolute right-0 top-6 bottom-6 w-1 bg-brand-bg rounded-full" />
                   <div className="flex items-start gap-8 relative">
                      <div className="w-8 h-8 bg-brand-bg rounded-full mt-1.5 flex items-center justify-center shadow-inner border border-brand-primary/20 z-10">
                         <div className="w-3 h-3 bg-brand-primary rounded-full shadow-[0_0_8px_#EC4899]" />
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-brand-muted uppercase tracking-widest mb-1">نقطة الانطلاق</p>
                         <p className="font-black text-brand-text text-xl tracking-tight leading-tight">سيتي ستارز - بوابة ١</p>
                      </div>
                   </div>
                   <div className="flex items-start gap-8 relative">
                      <div className="w-8 h-8 bg-brand-text rounded-full mt-1.5 flex items-center justify-center shadow-inner z-10">
                         <MapPin size={18} className="text-brand-secondary" />
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-brand-muted uppercase tracking-widest mb-1">الوجهة النهائية</p>
                         <p className="font-black text-brand-text text-xl tracking-tight leading-tight">{incomingRide?.destination || 'هيليوبوليس'}</p>
                      </div>
                   </div>
                </div>
                <div className="flex gap-6">
                   <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setScreen('dashboard')} className="flex-1 h-20 bg-brand-bg text-brand-muted font-black rounded-3xl text-xl">تجاهل</motion.button>
                   <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleAcceptRide} className="flex-[2] h-20 bg-brand-primary text-white font-black rounded-3xl shadow-primary text-2xl">قبول الرحلة</motion.button>
                </div>
             </div>
          </motion.div>
        )}

        {screen === 'active_ride' && (
          <motion.div key="active" {...containerVariants} className="space-y-8">
             <div className="h-[450px] bg-brand-bg rounded-[4rem] relative overflow-hidden shadow-2xl border-2 border-white/50">
                <div ref={mapRef} className="absolute inset-0 opacity-80" />
                <div className="absolute top-8 left-8 right-8 glass-card p-8 rounded-[2.5rem] text-brand-text flex items-center justify-between border-white/40 shadow-2xl">
                   <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-brand-text text-emerald-400 rounded-3xl flex items-center justify-center shadow-xl">
                         <Navigation size={32} className="rotate-45" />
                      </div>
                      <div>
                         <p className="text-2xl font-black tracking-tight">بعد ٤٠٠ متر</p>
                         <p className="text-base font-bold opacity-40">اتجهي يميناً نحو "محور ٢٦ يوليو"</p>
                      </div>
                   </div>
                </div>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setShowSOS(true)} className="absolute bottom-24 right-8 w-20 h-20 bg-brand-emergency text-white rounded-full shadow-2xl shadow-brand-emergency/40 animate-pulse flex items-center justify-center"><ShieldAlert size={40} /></motion.button>
             </div>
             <div className="bg-white p-10 rounded-[3.5rem] shadow-2xl border border-white space-y-8">
                <div className="flex items-center justify-between px-2">
                   <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-[1.5rem] overflow-hidden border-2 border-brand-pink/20 shadow-sm"><img src="https://picsum.photos/seed/rider/200/200" alt="Rider" referrerPolicy="no-referrer" /></div>
                      <div><h4 className="font-black text-xl text-brand-text">ليلى محمود</h4><p className="text-sm font-bold text-brand-text/30">الراكبة بانتظاركِ الآن</p></div>
                   </div>
                   <div className="flex gap-3">
                       <motion.button whileHover={{ scale: 1.1 }} className="w-14 h-14 bg-brand-bg text-brand-text/40 rounded-2xl flex items-center justify-center border border-black/5"><Phone size={24} /></motion.button>
                       <motion.button whileHover={{ scale: 1.1 }} className="w-14 h-14 bg-brand-bg text-brand-text/40 rounded-2xl flex items-center justify-center border border-black/5"><Mic size={24} /></motion.button>
                   </div>
                </div>
                <div className="h-px bg-brand-bg" />
                <div className="flex gap-5">
                   {activeRideStep === 'pickup' && (<motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setActiveRideStep('started')} className="flex-1 h-20 bg-emerald-500 text-white font-black rounded-3xl shadow-xl shadow-emerald-200 text-lg">بدأ الرحلة الآن</motion.button>)}
                   {activeRideStep === 'started' && (<motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setActiveRideStep('completed')} className="flex-1 h-20 bg-brand-lavender text-brand-text font-black rounded-3xl shadow-xl shadow-lavender-200 text-lg">إنهاء الرحلة بسلام</motion.button>)}
                   {activeRideStep === 'completed' && (
                       <div className="flex-1 space-y-6">
                         <div className="bg-brand-bg p-6 rounded-3xl border border-white flex items-center justify-between">
                            <div className="flex items-center gap-3">{activeRidePaymentMethod === 'cash' ? <DollarSign size={22} className="text-amber-500" /> : <CreditCard size={22} className="text-brand-pink" />}<span className="text-base font-black text-brand-text">{activeRidePaymentMethod === 'cash' ? 'تحصيل نقدي' : 'دفع إلكتروني محمي'}</span></div>
                            <span className="text-2xl font-black text-brand-text">٨٥ ج.م</span>
                         </div>
                         <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setScreen('dashboard')} className="w-full h-20 bg-emerald-500 text-white font-black rounded-[2rem] text-lg">تأكيد العودة</motion.button>
                       </div>
                    )}
                   <button onClick={() => setScreen('dashboard')} className="px-8 h-20 bg-brand-bg text-brand-muted font-black rounded-3xl font-bold">إلغاء</button>
                </div>
             </div>
          </motion.div>
        )}

        {screen === 'earnings' && (
          <motion.div key="earnings" {...containerVariants} className="space-y-8">
             <div className="bg-brand-text p-10 rounded-[3.5rem] text-white space-y-10 relative overflow-hidden shadow-2xl shadow-brand-text/30">
                <div className="flex justify-between items-start relative z-10">
                   <div>
                      <p className="text-brand-pink text-[10px] font-black uppercase tracking-[0.3em] mb-2 opacity-60">إجمالي الرصيد القابل للسحب</p>
                      <h2 className="text-6xl font-black tracking-tighter">٢,٤٥٠.٠٠ <span className="text-2xl opacity-40">ج.م</span></h2>
                   </div>
                   <TrendingUp className="text-emerald-400" size={32} />
                </div>
                <div className="grid grid-cols-2 gap-5 relative z-10">
                   <motion.button whileHover={{ scale: 1.02 }} className="bg-brand-primary h-20 rounded-[2rem] font-black shadow-xl">سحب الرصيد</motion.button>
                   <motion.button whileHover={{ scale: 1.02 }} className="bg-white/5 h-20 rounded-[2rem] border border-white/5 font-black">تاريخ العمليات</motion.button>
                </div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-[2.5rem] border border-white shadow-xl space-y-6">
                   <h4 className="font-black text-2xl text-brand-text">طريقة السحب</h4>
                   <div className="p-6 bg-brand-bg rounded-3xl flex items-center justify-between border border-black/5 hover:border-brand-primary/30 transition-all cursor-pointer">
                      <div className="flex items-center gap-4"><div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm"><Phone size={24} /></div><span className="font-black text-brand-text text-lg italic">Vodafone Cash</span></div>
                      <ChevronRight size={20} />
                   </div>
                </div>
                <div className="bg-white p-8 rounded-[2.5rem] border border-white shadow-xl space-y-6">
                   <div className="flex justify-between items-center px-2"><h4 className="font-black text-2xl text-brand-text">سجل النشاط</h4></div>
                   <div className="space-y-4">
                      {[1, 2].map((i) => (
                        <div key={i} className="flex items-center justify-between p-4 rounded-2xl hover:bg-brand-bg transition-colors">
                           <div className="flex items-center gap-4"><div className="w-10 h-10 bg-white shadow-sm rounded-xl flex items-center justify-center text-brand-text/20"><Receipt size={20} /></div><div><p className="text-sm font-black text-brand-text tracking-tight">رحلة رقم #١٢٣٤٥</p><p className="text-[10px] text-brand-text/30 font-bold">١٩ أبريل ٢٠٢٦، ١٠:٣٠ ص</p></div></div>
                           <span className="text-base font-black text-emerald-600">+٤٥.٠٠</span>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
             <button onClick={() => setScreen('dashboard')} className="w-full text-center py-6 text-brand-text/20 font-black uppercase tracking-[0.3em] hover:text-brand-primary transition-colors">إغلاق والعودة</button>
          </motion.div>
        )}

        {screen === 'maintenance_partners' && (
          <motion.div key="maintenance" {...containerVariants} className="max-w-5xl mx-auto w-full">
            <MaintenanceView 
              onBack={() => setScreen('dashboard')} 
              isEligible={isEligibleForMaintenance} 
              userRole="driver"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFaceScan && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-brand-bg/95 backdrop-blur-xl z-[100] flex items-center justify-center p-8 overflow-y-auto">
             <div className="max-w-md w-full bg-brand-card p-12 rounded-[4.5rem] shadow-lux border border-white text-center space-y-10">
                <h2 className="text-4xl font-black text-brand-text tracking-tighter">التحقق اليومي</h2>
                <FaceScan onSuccess={() => { setIsOnline(true); setShowFaceScan(false); }} onError={() => setShowFaceScan(false)} />
                <button onClick={() => setShowFaceScan(false)} className="text-brand-muted font-black uppercase tracking-widest text-xs">إلغاء</button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSOS && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-red-600/95 backdrop-blur-md z-[100] flex items-center justify-center p-8 text-center">
             <button onClick={() => setShowSOS(false)} className="absolute top-10 right-10 text-white/60 hover:text-white"><X size={32} /></button>
             <div className="max-w-md w-full space-y-10">
                <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center mx-auto animate-ping"><ShieldAlert size={64} className="text-white" /></div>
                <div className="space-y-4"><h2 className="text-5xl font-black text-white tracking-widest">SOS</h2><p className="text-xl text-red-100 font-black">جاري تفعيل بروتوكول الطوارئ القصوى</p></div>
                <div className="bg-white/10 p-6 rounded-3xl border border-white/20 flex items-center justify-center gap-4 text-white"><Mic size={24} className="animate-pulse" /><span className="font-bold">جاري التسجيل الصوتي للأمان</span></div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
