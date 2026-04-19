import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Car, 
  Map as MapIcon, 
  ShieldCheck, 
  ClipboardCheck, 
  AlertTriangle,
  Search,
  ChevronRight,
  PenTool as Tool,
  TrendingUp,
  Activity,
  FileText,
  CheckCircle2,
  XCircle,
  Eye,
  MapPin,
  Clock,
  Trash2
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { loadGoogleMaps } from '../lib/maps';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'doc_review' | 'live_map' | 'maintenance'>('overview');
  const [pendingDrivers, setPendingDrivers] = useState<any[]>([]);
  const [activeRides, setActiveRides] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const mapRef = useRef<HTMLDivElement>(null);

  const fetchPending = async () => {
    const { data } = await supabase
      .from('drivers')
      .select('*')
      .eq('status', 'pending');
    setPendingDrivers(data || []);
  };

  const fetchPartners = async () => {
    const { data } = await supabase
      .from('partners')
      .select('*')
      .order('name');
    setPartners(data || []);
  };

  const handleAddPartner = async () => {
    const name = prompt('اسم المركز:');
    if (!name) return;
    const discount = prompt('الخصم (مثال: ٥٠٪):', '٥٠٪');
    const contact = prompt('رقم التواصل:');
    
    const { error } = await supabase
      .from('partners')
      .insert([{ 
        name, 
        discount: discount || '٥٠٪', 
        contact: contact || '١٩٠٤٧',
        features: ['صيانة دورية', 'كشف مجاني'],
        rating: 4.8
      }]);
    
    if (!error) fetchPartners();
  };

  const handleDeletePartner = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الشريك؟')) return;
    const { error } = await supabase
      .from('partners')
      .delete()
      .eq('id', id);
    if (!error) fetchPartners();
  };

  const handleDriverApproval = async (id: string, approve: boolean) => {
    const { error } = await supabase
      .from('drivers')
      .update({ status: approve ? 'active' : 'rejected' })
      .eq('id', id);
    
    if (!error) {
      fetchPending();
    }
  };

  useEffect(() => {
    fetchPending();
    fetchPartners();

    // Real-time subscription for active rides
    const fetchRides = async () => {
      const { data } = await supabase
        .from('rides')
        .select('*')
        .in('status', ['accepted', 'ongoing', 'arrived']);
      setActiveRides(data || []);
    };
    fetchRides();

    const rideSub = supabase
      .channel('admin-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rides' }, payload => {
        fetchRides();
      })
      .subscribe();

    return () => {
      rideSub.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'live_map' && mapRef.current) {
      loadGoogleMaps(import.meta.env.VITE_GOOGLE_MAPS_API_KEY).then(google => {
        const map = new google.maps.Map(mapRef.current, {
          center: { lat: 30.0444, lng: 31.2357 }, // Cairo
          zoom: 12,
          styles: [
            {
              "featureType": "all",
              "elementType": "labels.text.fill",
              "stylers": [{ "color": "#1e1e1e" }]
            },
            {
              "featureType": "water",
              "elementType": "geometry",
              "stylers": [{ "color": "#E6E6FA" }]
            }
          ]
        });

        activeRides.forEach(ride => {
          if (ride.driver_location) {
            new google.maps.Marker({
              position: ride.driver_location,
              map,
              title: `سائقة: ${ride.driver_id}`,
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: 8,
                fillColor: "#EC4899",
                fillOpacity: 1,
                strokeWeight: 2,
                strokeColor: "white",
              }
            });
          }
        });
      });
    }
  }, [activeTab, activeRides]);

  return (
    <div className="space-y-10" dir="rtl">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'إجمالي الرحلات', value: '٢,٤٥٠', icon: Car, color: 'text-brand-primary', bg: 'bg-brand-primary/10' },
          { label: 'سائقات نشطات', value: '١٤٢', icon: Users, color: 'text-brand-secondary', bg: 'bg-brand-secondary/10' },
          { label: 'مراجعات معلقة', value: pendingDrivers.length.toString(), icon: FileText, color: 'text-amber-500', bg: 'bg-amber-50' },
          { label: 'إيرادات اليوم', value: '١٢,٤٠٠ ج.م', icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-lux border border-white flex items-center gap-6">
            <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center`}>
              <stat.icon size={28} />
            </div>
            <div>
              <p className="text-[10px] font-black text-brand-muted uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-2xl font-black text-brand-text">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex bg-white/50 p-2 rounded-3xl w-fit border border-white/50 shadow-sm backdrop-blur-sm">
        {[
          { id: 'overview', label: 'نظرة عامة', icon: Activity },
          { id: 'doc_review', label: 'مراجعة المستندات', icon: ShieldCheck },
          { id: 'live_map', label: 'الخريطة المباشرة', icon: MapPin },
          { id: 'maintenance', label: 'إدارة الصيانة', icon: Tool },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-8 py-3 rounded-2xl flex items-center gap-3 font-black text-sm transition-all ${activeTab === tab.id ? 'bg-brand-text text-white shadow-lux scale-105' : 'text-brand-muted hover:text-brand-text'}`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'doc_review' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[3.5rem] shadow-lux border border-white overflow-hidden"
          >
            <div className="p-10 border-b border-brand-bg flex justify-between items-center bg-brand-bg/10">
              <h3 className="text-2xl font-black text-brand-text">طلبات التفعيل الجديدة</h3>
              <span className="bg-amber-500 text-white px-4 py-1.5 rounded-full text-xs font-black">{pendingDrivers.length} طلب انتظار</span>
            </div>
            <div className="divide-y divide-brand-bg">
              {pendingDrivers.length === 0 ? (
                <div className="p-20 text-center space-y-4">
                  <CheckCircle2 size={64} className="text-emerald-200 mx-auto" />
                  <p className="text-brand-muted font-bold">لا توجد طلبات معلقة حالياً</p>
                </div>
              ) : (
                pendingDrivers.map((driver) => (
                  <div key={driver.id} className="p-8 flex items-center justify-between hover:bg-brand-bg/20 transition-all group">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-2xl bg-brand-secondary/10 flex items-center justify-center text-brand-secondary shadow-inner">
                        <Users size={32} />
                      </div>
                      <div>
                        <h4 className="font-black text-xl text-brand-text">{driver.full_name}</h4>
                        <p className="text-sm font-medium text-brand-muted">{driver.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <button className="h-12 px-6 rounded-xl bg-brand-bg text-brand-text font-black text-xs hover:bg-white border border-transparent hover:border-black/5 transition-all flex items-center gap-2">
                        <Eye size={16} /> معاينة المستندات
                      </button>
                      <button 
                        onClick={() => handleDriverApproval(driver.id, true)}
                        className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100"
                      >
                        <CheckCircle2 size={24} />
                      </button>
                      <button 
                        onClick={() => handleDriverApproval(driver.id, false)}
                        className="w-12 h-12 rounded-xl bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-all shadow-lg shadow-red-100"
                      >
                        <XCircle size={24} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'overview' && (
           <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             className="grid lg:grid-cols-2 gap-8"
           >
              <div className="bg-brand-text p-10 rounded-[3rem] text-white space-y-8 shadow-lux relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/10 rounded-full blur-[80px]" />
                 <h3 className="text-3xl font-black relative z-10 tracking-tighter">أداء النظام</h3>
                 <div className="h-48 flex items-end gap-3 relative z-10 pr-4 mt-8">
                    {[40, 70, 45, 90, 65, 80, 55].map((h, i) => (
                      <motion.div 
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        transition={{ delay: i * 0.1 }}
                        className="flex-1 bg-brand-primary/20 rounded-t-xl relative group"
                      >
                         <div className="absolute inset-0 bg-brand-primary rounded-t-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                      </motion.div>
                    ))}
                 </div>
                 <div className="flex justify-between text-[10px] font-black text-white/40 uppercase tracking-widest">
                    <span>السبت</span>
                    <span>الجمعة</span>
                 </div>
              </div>

              <div className="bg-white p-10 rounded-[3rem] shadow-lux border border-white space-y-8">
                 <h3 className="text-2xl font-black text-brand-text tracking-tighter">نشاط الرحلات المباشر</h3>
                 <div className="space-y-6">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="flex items-center justify-between p-5 bg-brand-bg rounded-2xl border border-black/5">
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-brand-primary shadow-sm">
                               <MapPin size={22} />
                            </div>
                            <div>
                               <p className="font-black text-sm text-brand-text">رحلة نشطة #{Math.floor(Math.random()*1000)}</p>
                               <p className="text-[10px] text-brand-muted font-bold uppercase">الزمالك ➔ التجمع الخامس</p>
                            </div>
                         </div>
                         <div className="text-emerald-500 font-black text-xs bg-white px-3 py-1 rounded-lg shadow-sm">
                            قيد العمل
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
           </motion.div>
        )}
        {activeTab === 'live_map' && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="h-[600px] w-full bg-slate-100 rounded-[3.5rem] shadow-lux border-4 border-white overflow-hidden relative"
          >
            <div ref={mapRef} className="absolute inset-0" />
            <div className="absolute top-8 right-8 z-10 bg-white/90 backdrop-blur-md p-6 rounded-3xl border border-white/50 shadow-lux">
               <h4 className="font-black text-brand-text mb-4">أسطول Lady Go الآن</h4>
               <div className="space-y-3">
                  <div className="flex items-center gap-3">
                     <div className="w-3 h-3 bg-brand-primary rounded-full animate-pulse" />
                     <span className="text-xs font-bold text-brand-text">سائقة نشطة ({activeRides.length})</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                     <span className="text-xs font-bold text-brand-text">رحلات مكتملة اليوم</span>
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'maintenance' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[3.5rem] shadow-lux border border-white p-12"
          >
            <div className="flex justify-between items-center mb-12">
               <h3 className="text-3xl font-black text-brand-text tracking-tighter">إدارة شركاء الصيانة</h3>
               <button 
                 onClick={handleAddPartner}
                 className="bg-brand-primary text-white px-8 py-3 rounded-2xl font-black text-sm shadow-primary hover:scale-105 transition-transform"
               >
                 إضافة مركز جديد
               </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {partners.length === 0 ? (
                 <div className="col-span-full border-2 border-dashed border-brand-bg rounded-3xl p-20 text-center text-brand-muted font-bold italic">
                    لا يوجد شركاء مسجلين. اضغطي على إضافة لإدراج أول مركز صيانة.
                 </div>
               ) : (
                 partners.map((partner, i) => (
                   <div key={partner.id} className="p-8 bg-brand-bg rounded-[2.5rem] border border-black/5 flex items-center justify-between">
                      <div className="flex items-center gap-6">
                         <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-brand-secondary shadow-sm">
                            <Activity size={28} />
                         </div>
                         <div>
                            <p className="font-black text-lg text-brand-text">{partner.name}</p>
                            <p className="text-xs text-brand-muted font-medium">{partner.contact} • خصم {partner.discount}</p>
                         </div>
                      </div>
                      <button 
                        onClick={() => handleDeletePartner(partner.id)}
                        className="w-10 h-10 rounded-xl bg-red-100 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"
                      >
                         <Trash2 size={18} />
                      </button>
                   </div>
                 ))
               )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
