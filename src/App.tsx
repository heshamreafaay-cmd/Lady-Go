/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Car, 
  Search, 
  CheckCircle2, 
  Navigation, 
  DollarSign, 
  ShieldAlert, 
  Clock, 
  MapPin, 
  User as UserIcon,
  ShieldCheck,
  Phone,
  Settings,
  PenTool as Tool,
  Bell,
  Menu,
  Heart,
  ChevronRight,
  Star,
  MoreVertical,
  LogOut,
  Sparkles,
  Terminal,
  Activity,
  Server,
  Wallet as WalletIcon,
  Mic
} from 'lucide-react';
import { supabase } from './lib/supabase';
import { User } from '@supabase/supabase-js';

import AuthFlow from './components/AuthFlow';
import DriverHome from './components/DriverHome';
import RiderHome from './components/RiderHome';
import AdminDashboard from './components/AdminDashboard';
import Wallet from './components/Wallet';
import MaintenanceView from './components/MaintenanceView';

type View = 'Home' | 'Activity' | 'Safety' | 'Profile' | 'Maintenance' | 'Earnings' | 'Admin' | 'Wallet' | 'System';
type UserRole = 'rider' | 'driver' | 'admin' | null;

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [activeView, setActiveView] = useState<View>('Home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Sync with Supabase Auth
    const initSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const currentUser = session?.user || null;
      setUser(currentUser as any);
      
      if (currentUser) {
        // Fetch profile
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', currentUser.id)
          .single();
        
        if (profileData) {
          setProfile(profileData);
          setRole(profileData.role);
          if (profileData.status === 'pending') {
            setVerificationPending(true);
          }
          if (profileData.role === 'admin') {
            setActiveView('Admin');
          }
        }
      }
    };

    initSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user || null;
      setUser(currentUser as any);
      if (!currentUser) {
        setRole(null);
        setVerificationPending(false);
      } else {
        initSession(); // Re-fetch on sign in
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleAuthComplete = (data: any) => {
    setRole(data.role);
    if (data.role === 'admin') {
      setActiveView('Admin');
    }
    if (data.status === 'pending') {
      setVerificationPending(true);
    }
    // Refresh session to get updated user info
    supabase.auth.getUser();
  };

  const menuItems = [
    { label: 'الرئيسية', icon: Car, view: 'Home' as View },
    { label: 'نشاطاتي', icon: Clock, view: 'Activity' as View },
    ...(role === 'driver' ? [{ label: 'الأرباح', icon: DollarSign, view: 'Earnings' as View }] : []),
    ...(role === 'rider' ? [{ label: 'محفظتي', icon: WalletIcon, view: 'Wallet' as View }] : []),
    ...(role === 'admin' ? [{ label: 'لوحة التحكم', icon: Terminal, view: 'Admin' as View }] : []),
    { label: 'مركز الأمان', icon: ShieldCheck, view: 'Safety' as View },
    { label: 'صيانة Lady Go', icon: Tool, view: 'Maintenance' as View },
    { label: 'الملف الشخصي', icon: UserIcon, view: 'Profile' as View },
    ...(role === 'admin' ? [{ label: 'مراقب النظام', icon: Activity, view: 'System' as View }] : []),
  ];

  if (showSplash) {
    return (
      <motion.div 
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-brand-bg flex flex-col items-center justify-center p-8 overflow-hidden"
        dir="rtl"
      >
        {/* Abstract Background Blobs for Luxury Depth */}
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-brand-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-secondary/10 rounded-full blur-[120px]" />

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative text-center z-10"
        >
          <div className="w-56 h-56 flex items-center justify-center mx-auto mb-16 relative">
             <motion.div 
               animate={{ 
                 scale: [1, 1.05, 1],
                 rotate: [0, 5, 0]
               }}
               transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
               className="w-48 h-48 bg-gradient-to-tr from-brand-primary to-brand-secondary rounded-[3.5rem] shadow-primary flex items-center justify-center"
             >
                <Sparkles size={80} className="text-white" />
             </motion.div>
             <motion.div 
               animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.5, 0.2] }}
               transition={{ duration: 2, repeat: Infinity }}
               className="absolute inset-0 bg-brand-primary rounded-[3.5rem] blur-2xl -z-10"
             />
          </div>
          
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-7xl font-black text-brand-text tracking-tight mb-6"
          >
            Lady Go
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-brand-text/40 font-bold text-xl uppercase tracking-[0.2em]"
          >
            Empowering Women
          </motion.p>
        </motion.div>
      </motion.div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen bg-brand-bg font-sans" dir="rtl">
        {/* Left Side: Branding (Desktop) */}
        <div className="hidden lg:flex w-1/2 bg-brand-text items-center justify-center p-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,#EC489922,transparent_70%)]" />
          <div className="absolute top-0 right-0 w-[80%] h-[80%] bg-brand-secondary/5 blur-[150px] -translate-y-1/2 translate-x-1/2" />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center z-10 max-w-lg"
          >
            <div className="w-28 h-28 bg-white rounded-[2rem] flex items-center justify-center mx-auto mb-12 shadow-2xl rotate-6 transition-transform hover:rotate-0 cursor-pointer">
              <Sparkles size={56} className="text-brand-primary" />
            </div>
            <h1 className="text-8xl font-black text-white mb-6 tracking-tighter leading-none">Lady Go</h1>
            <p className="text-2xl text-white/60 font-medium mb-16 leading-relaxed italic">
              تجربة تنقل آمنة، احترافية، ومصممة خصيصاً لأجلكِ ولأمانكِ.
            </p>
            
            <div className="grid grid-cols-1 gap-4">
              {[
                { label: 'أمان فائق بمقاييس عالمية', icon: ShieldCheck },
                { label: 'سائقات مدربات ومعتمدات', icon: UserIcon },
                { label: 'دعم وخصوصية تامة ٢٤/٧', icon: Phone },
              ].map((f, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + (i * 0.1) }}
                  className="bg-white/5 backdrop-blur-3xl border border-white/10 p-6 rounded-[2rem] flex items-center gap-6 group hover:bg-white/10 transition-all cursor-default"
                >
                  <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <f.icon className="text-brand-primary" size={28} />
                  </div>
                  <p className="text-lg text-white font-bold tracking-tight">{f.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Side: Step-by-step Auth Flow */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 lg:p-24 bg-brand-bg relative overflow-y-auto">
          <div className="lg:hidden text-center mb-16">
            <div className="w-20 h-20 bg-brand-primary rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-primary rotate-3">
              <Sparkles size={40} className="text-white" />
            </div>
            <h1 className="text-5xl font-black text-brand-text tracking-tight">Lady Go</h1>
          </div>
          
          <div className="w-full max-w-sm">
            <AuthFlow onComplete={handleAuthComplete} />
          </div>
        </div>
      </div>
    );
  }

  if (verificationPending) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center p-8" dir="rtl">
        <div className="w-full max-w-md bg-white p-12 rounded-[4rem] shadow-lux text-center space-y-10 border border-white">
           <div className="w-28 h-28 bg-brand-secondary/10 rounded-[2.5rem] flex items-center justify-center mx-auto text-brand-secondary shadow-primary">
              <Clock size={56} className="animate-pulse" />
           </div>
           <div className="space-y-6">
              <h1 className="text-4xl font-black text-brand-text tracking-tighter">طلبكِ قيد المراجعة</h1>
              <p className="text-brand-muted font-medium leading-relaxed italic">
                شكراً لانضمامكِ لـ Lady Go. حسابكِ قيد المراجعة اليدوية من قبل فريقنا لضمان أمان المجتمع. سيتم تفعيل حسابكِ فور التأكد من المستندات.
              </p>
           </div>
           <button 
             onClick={() => setVerificationPending(false)}
             className="w-full h-16 bg-brand-text text-white font-black rounded-2xl hover:bg-brand-primary transition-all shadow-lux"
           >
             العودة والمحاولة لاحقاً
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container bg-brand-bg font-sans" dir="rtl">
      {/* Top Navbar */}
      <header className="h-24 bg-white/80 backdrop-blur-3xl border-b border-white/50 flex items-center justify-between px-10 shrink-0 z-50 sticky top-0 shadow-sm">
        <div className="flex items-center gap-8">
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="w-14 h-14 rounded-2xl bg-brand-bg flex items-center justify-center text-brand-text hover:bg-brand-primary/10 hover:text-brand-primary transition-all border border-brand-text/5"
          >
            <Menu size={28} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-brand-primary rounded-2xl flex items-center justify-center rotate-6 shadow-primary">
              <Sparkles size={24} className="text-white" />
            </div>
            <span className="text-3xl font-black tracking-tighter text-brand-text">Lady Go</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button className="w-14 h-14 rounded-2xl bg-brand-bg border border-brand-text/5 flex items-center justify-center text-brand-text hover:text-brand-primary transition-all relative group">
            <Bell size={28} />
            <div className="absolute top-4 right-4 w-3 h-3 bg-brand-primary rounded-full border-2 border-white group-hover:scale-125 transition-transform" />
          </button>
          <div className="w-14 h-14 rounded-2xl border-4 border-brand-primary/20 p-0.5 shadow-ux">
            <div className="w-full h-full rounded-[0.8rem] bg-brand-primary/10 overflow-hidden">
               <img src={user?.photoURL || 'https://picsum.photos/seed/lady/100/100'} alt="User" referrerPolicy="no-referrer" />
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="absolute inset-0 bg-brand-text/40 backdrop-blur-md z-40"
            />
          )}
        </AnimatePresence>

        {/* Sidebar Navigation */}
        <motion.aside 
          initial={{ x: 350 }}
          animate={{ x: isMenuOpen ? 0 : 350 }}
          className="fixed top-0 bottom-0 right-0 w-80 bg-white z-50 shadow-lux flex flex-col p-10 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:static lg:translate-x-0 lg:shadow-none lg:border-l lg:border-brand-text/5 lg:z-10"
        >
          <div className="mb-16">
            <div className="flex items-center gap-5">
               <div className="w-16 h-16 rounded-[2rem] bg-brand-bg flex items-center justify-center text-brand-primary shadow-inner border border-brand-primary/10">
                  <UserIcon size={32} />
               </div>
               <div>
                  <p className="font-black text-xl text-brand-text tracking-tighter">{profile?.full_name || 'سيدة Lady Go'}</p>
                  <p className="text-[10px] text-brand-muted font-black uppercase tracking-widest leading-none">سيدة Lady Go المميزة</p>
               </div>
            </div>
          </div>

          <div className="flex-1 space-y-4">
            {menuItems.map((item) => (
              <button
                key={item.view}
                onClick={() => {
                  setActiveView(item.view);
                  setIsMenuOpen(false);
                }}
                className={`w-full flex items-center gap-6 px-8 py-5 rounded-[2rem] transition-all font-black text-base relative group ${
                  activeView === item.view 
                    ? 'bg-brand-primary text-white shadow-primary scale-[1.05]' 
                    : 'text-brand-muted hover:bg-brand-bg hover:text-brand-text'
                }`}
              >
                <item.icon size={26} className={activeView === item.view ? 'rotate-6' : 'group-hover:rotate-12 transition-transform'} />
                <span>{item.label}</span>
                {activeView === item.view && (
                  <motion.div layoutId="nav-pill" className="absolute left-6 w-2 h-2 bg-white rounded-full shadow-[0_0_8px_white]" />
                )}
              </button>
            ))}
          </div>

          <button 
            onClick={() => supabase.auth.signOut()}
            className="mt-auto flex items-center gap-6 px-8 py-6 rounded-[2rem] text-brand-emergency font-black hover:bg-brand-emergency/5 transition-all group"
          >
            <LogOut size={26} className="group-hover:-translate-x-1 transition-transform" />
            <span>تسجيل الخروج</span>
          </button>
        </motion.aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-10 lg:p-16 space-y-16 custom-scrollbar relative bg-brand-bg">
          <AnimatePresence mode="wait">
            {activeView === 'Home' && (
              <motion.div 
                key="home"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                className="max-w-5xl mx-auto w-full"
              >
                {role === 'driver' ? (
                  <DriverHome onMaintenanceClick={() => setActiveView('Maintenance')} />
                ) : (
                  <RiderHome onSOS={() => setActiveView('Safety')} />
                )}
              </motion.div>
            )}

            {activeView === 'Safety' && (
              <motion.div 
                key="safety"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-4xl mx-auto w-full"
              >
                <div className="bg-white p-12 rounded-[4rem] border-4 border-brand-emergency/5 shadow-ux space-y-12">
                   <div className="flex items-center gap-8">
                     <div className="w-24 h-24 bg-brand-emergency/10 rounded-[2.5rem] flex items-center justify-center text-brand-emergency shadow-primary">
                       <ShieldAlert size={48} />
                     </div>
                     <div>
                       <h3 className="text-4xl font-black text-brand-text tracking-tighter mb-2">مركز أمان Lady Go</h3>
                       <p className="text-brand-muted font-medium text-lg leading-relaxed">أمانكِ هو بوصلتنا الأولى. نحن نراقب كل ثانية في رحلتكِ.</p>
                     </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <motion.div 
                       whileHover={{ scale: 1.02 }}
                       className="p-10 bg-brand-emergency rounded-[3rem] text-white flex flex-col justify-center items-center text-center group cursor-pointer shadow-primary relative overflow-hidden"
                     >
                       <div className="absolute inset-0 bg-white/5 animate-pulse" />
                       <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mb-8 relative z-10 transition-transform group-hover:scale-110">
                          <ShieldAlert size={48} />
                       </div>
                       <h4 className="text-3xl font-black mb-4 relative z-10">تفعيل الاستغاثة SOS</h4>
                       <p className="opacity-80 text-base font-bold relative z-10 italic">فريق الأمان، النجدة، وجهات الاتصال سيتدخلون فوراً.</p>
                     </motion.div>

                     <div className="space-y-6">
                        {[
                          { label: 'مشاركة الموقع الحي', desc: 'أرسلي تفاصيل رحلتكِ للأهل والصديقات.', icon: MapPin, color: 'text-brand-secondary', bg: 'bg-brand-secondary/10' },
                          { label: 'التحقق ببصمة الوجه', desc: 'نتأكد من هوية السائقة عبر الذكاء الاصطناعي.', icon: ShieldCheck, color: 'text-brand-primary', bg: 'bg-brand-primary/10' },
                          { label: 'تسجيل الرحلة صوتياً', desc: 'يتم تسجيل الصوت آلياً للحماية والتوثيق.', icon: Mic, color: 'text-brand-text', bg: 'bg-brand-bg' },
                        ].map((s, i) => (
                          <div key={i} className="p-8 bg-brand-bg rounded-[2.5rem] border border-white flex items-center gap-6 hover:shadow-lux hover:-translate-y-1 transition-all cursor-pointer group">
                             <div className={`w-14 h-14 ${s.bg} ${s.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                <s.icon size={28} />
                             </div>
                             <div className="flex-1">
                                <p className="font-black text-lg text-brand-text mb-0.5">{s.label}</p>
                                <p className="text-xs text-brand-muted font-medium">{s.desc}</p>
                             </div>
                          </div>
                        ))}
                     </div>
                   </div>
                </div>
              </motion.div>
            )}

            {activeView === 'Maintenance' && (
              <motion.div 
                key="maintenance_view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="max-w-5xl mx-auto w-full"
              >
                <MaintenanceView 
                  onBack={() => setActiveView('Home')} 
                  isEligible={role === 'driver'} 
                  userRole={role}
                />
              </motion.div>
            )}

            {activeView === 'Wallet' && (
              <motion.div 
                key="wallet"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-4xl mx-auto w-full"
              >
                <Wallet onBack={() => setActiveView('Home')} />
              </motion.div>
            )}
            
            {activeView === 'Earnings' && role === 'driver' && (
              <motion.div 
                key="earnings_view"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-4xl mx-auto w-full"
              >
                <DriverHome onMaintenanceClick={() => setActiveView('Maintenance')} initialScreen="earnings" />
              </motion.div>
            )}
            {activeView === 'Admin' && role === 'admin' && (
              <motion.div 
                key="admin_view"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-6xl mx-auto w-full"
              >
                <AdminDashboard />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Floating SOS Button (Visible on Home) */}
          {activeView === 'Home' && (
            <motion.button 
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              whileHover={{ scale: 1.15, rotate: 5 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setActiveView('Safety')}
              className="fixed bottom-12 right-12 w-24 h-24 bg-brand-emergency hover:brightness-110 text-white rounded-[3rem] shadow-primary flex items-center justify-center z-50 transition-all group"
            >
              <ShieldAlert size={44} className="group-hover:scale-110 transition-transform" />
              <div className="absolute inset-0 rounded-[3rem] border-8 border-white/20 scale-110 animate-ping opacity-30" />
            </motion.button>
          )}

          {/* User Feedback/Status Toast */}
          <div className="fixed bottom-12 left-12 z-50">
             <div className="glass-card px-10 py-6 rounded-[2.5rem] flex items-center gap-6 border-brand-primary/20 shadow-lux backdrop-blur-3xl">
                <div className="relative">
                  <div className="w-4 h-4 bg-emerald-500 rounded-full" />
                  <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-30" />
                </div>
                <div className="flex flex-col">
                   <span className="text-[10px] font-black text-brand-text uppercase tracking-[0.3em] leading-none mb-1">Protection Active</span>
                   <span className="text-xs font-bold text-brand-muted">Lady Go Security Engine v2.4</span>
                </div>
             </div>
          </div>
        </main>
      </div>
    </div>
  );
}
