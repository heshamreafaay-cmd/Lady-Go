import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  PenTool as Tool, 
  CheckCircle2, 
  ChevronRight, 
  Star, 
  Phone,
  Building2,
  Lock
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Partner {
  id: string;
  name: string;
  discount: string;
  features: string[];
  contact: string;
  rating: number;
}

interface MaintenanceViewProps {
  onBack: () => void;
  isEligible: boolean;
  userRole?: 'rider' | 'driver' | 'admin' | null;
}

export default function MaintenanceView({ onBack, isEligible, userRole }: MaintenanceViewProps) {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPartners() {
      try {
        const { data, error } = await supabase
          .from('partners')
          .select('*')
          .order('name');
        
        if (error) throw error;
        
        if (data && data.length > 0) {
          setPartners(data);
        } else {
          // Fallback static data if table is empty
          setPartners([
            { id: '1', name: 'مركز غبور المعتمد - Lady Go Care', discount: '٥٠٪', features: ['فحص فني شامل', 'قطع غيار بخصم ٤٠٪'], contact: '١٩٠٤٧', rating: 4.9 },
            { id: '2', name: 'الشركة العربية للسيارات (جسير)', discount: '٥٠٪', features: ['تغيير زيوت وسوائل', 'توازن إطارات حاسوبي'], contact: '١٦٧٧٧', rating: 4.8 },
            { id: '3', name: 'فيوتشر أوتو سرفيس (الشيخ زايد)', discount: '٥٠٪', features: ['أجهزة تكييف وكهرباء', 'غسيل وتلميع في آي بي'], contact: '١٦١٠٠', rating: 4.7 },
            { id: '4', name: 'ورشة ستايل أوتو (المعادي)', discount: '٥٠٪', features: ['عفشة وميكانيكا', 'بطاريات Lady Go'], contact: '١٩٨٨٨', rating: 5.0 },
          ]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchPartners();
  }, []);

  return (
    <div className="bg-white rounded-[4rem] p-12 shadow-lux border-4 border-white space-y-12" dir="rtl">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="w-14 h-14 bg-brand-bg flex items-center justify-center rounded-2xl hover:bg-brand-primary/10 hover:text-brand-primary transition-all">
          <ChevronRight size={32} />
        </button>
        <div className="text-center">
           <h2 className="text-4xl font-black text-brand-text tracking-tighter">بوابة Lady Go للصيانة</h2>
           <p className="text-brand-muted font-bold text-lg mt-2">دعم استثنائي لسائقاتنا المتميزات (قانون ٨٧/٢٠١٨)</p>
        </div>
        <div className="w-14 h-14 bg-brand-primary/10 text-brand-primary rounded-2xl flex items-center justify-center">
           <Tool size={32} />
        </div>
      </div>

       {userRole === 'driver' && (
         <div className={`border-2 p-10 rounded-[3rem] flex items-center justify-between relative overflow-hidden ${isEligible ? 'bg-brand-secondary/5 border-brand-secondary/20' : 'bg-brand-bg grayscale opacity-60 border-transparent'}`}>
              {!isEligible && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/5 z-20 backdrop-blur-sm">
                   <div className="bg-white/90 p-6 rounded-2xl flex items-center gap-3 text-brand-text font-black text-sm border border-brand-primary/20 shadow-ux">
                      <Lock size={20} />
                      العضوية VIP متاحة للسائقات النشيطات فقط
                   </div>
                </div>
              )}
              <div className="flex items-center gap-8">
                 <div className="w-20 h-20 bg-brand-secondary text-white rounded-[1.8rem] flex items-center justify-center shadow-primary relative overflow-hidden">
                    <Star size={40} fill="currentColor" />
                    {isEligible && <div className="absolute inset-0 bg-white/20 animate-pulse" />}
                 </div>
                 <div>
                    <h4 className="text-2xl font-black text-brand-text mb-1">{isEligible ? 'أنتِ عميلة VIP الماسية!' : 'العضوية الذهبية'}</h4>
                    <p className="text-brand-muted font-medium text-lg leading-relaxed italic">
                      {isEligible ? 'يُمكنكِ الآن حجز صيانة شاملة بخصم ٥٠٪ في أي من مراكزنا.' : 'أكملي ٣٠ رحلة هذا الشهر لفتح خصومات الصيانة.'}
                    </p>
                 </div>
              </div>
              <div className="text-left bg-brand-text text-white px-8 py-4 rounded-3xl shadow-lux">
                 <p className="text-[10px] font-black text-brand-secondary uppercase tracking-widest mb-1">رصيد الفحص</p>
                 <p className="font-black text-2xl tracking-tighter">{isEligible ? '١ فحص مجاني' : '٣٠ رحلة متبقية'}</p>
              </div>
         </div>
       )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {partners.map((center, i) => (
          <motion.div 
            key={center.id} 
            whileHover={{ y: -8 }}
            className="p-8 bg-brand-bg rounded-[3rem] border border-white hover:border-brand-primary/30 transition-all group shadow-sm hover:shadow-lux"
          >
            <div className="flex justify-between items-start mb-6">
               <span className="px-5 py-2 bg-brand-primary text-white text-[10px] font-black rounded-2xl shadow-primary tracking-widest uppercase">خصم {center.discount}</span>
               <div className="flex items-center gap-1 text-brand-secondary font-black">
                  <Star size={16} fill="currentColor" />
                  <span className="text-sm mt-0.5">{center.rating}</span>
               </div>
            </div>
            <h3 className="text-2xl font-black text-brand-text mb-4 leading-tight">{center.name}</h3>
            <div className="space-y-3 mb-8">
               {(Array.isArray(center.features) ? center.features : []).map((f, j) => (
                 <div key={j} className="flex items-center gap-3 justify-start text-[13px] font-bold text-brand-muted bg-white/40 px-4 py-2 rounded-xl">
                    <CheckCircle2 size={16} className="text-emerald-500" />
                    <span>{f}</span>
                 </div>
               ))}
            </div>
            <button className="w-full py-5 bg-brand-text text-white font-black rounded-[1.8rem] flex items-center justify-center gap-3 group-hover:bg-brand-primary transition-all shadow-lux">
               <Phone size={20} />
               اتصال: {center.contact}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
