import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wallet as WalletIcon, 
  CreditCard, 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Smartphone, 
  CheckCircle2, 
  X, 
  ChevronRight,
  MoreVertical,
  History,
  ShieldCheck,
  Zap
} from 'lucide-react';

interface Transaction {
  id: string;
  type: 'incoming' | 'outgoing';
  amount: number;
  label: string;
  date: string;
  method: string;
}

interface WalletProps {
  onBack?: () => void;
}

export default function Wallet({ onBack }: WalletProps) {
  const [balance, setBalance] = useState(1250.75);
  const [activeTab, setActiveTab] = useState<'cards' | 'wallets' | 'history'>('cards');
  const [isAddingCard, setIsAddingCard] = useState(false);

  const transactions: Transaction[] = [
    { id: '1', type: 'outgoing', amount: 85.00, label: 'مشوار إلى التجمع', date: 'اليوم، ١٠:٣٠ ص', method: 'المحفظة' },
    { id: '2', type: 'incoming', amount: 500.00, label: 'شحن رصيد', date: 'أمس، ٠٩:١٥ م', method: 'بطاقة بنكية' },
    { id: '3', type: 'outgoing', amount: 120.50, label: 'مشوار إلى المعادي', date: 'أمس، ٠٦:٤٥ م', method: 'المحفظة' },
    { id: '4', type: 'outgoing', amount: 45.00, label: 'رسوم إلغاء', date: '١٥ أبريل، ٠٢:٠٠ م', method: 'المحفظة' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 pb-20" dir="rtl">
      {onBack && (
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-brand-muted hover:text-brand-primary transition-colors font-black text-sm mb-4 group"
        >
          <ChevronRight size={20} className="group-hover:-translate-x-1 transition-transform" />
          العودة للرئيسية
        </button>
      )}
      {/* Header & Balance Card */}
      <div className="bg-gradient-to-br from-purple-800 to-indigo-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-indigo-900/20">
         <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
         
         <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
               <div className="flex items-center gap-2 opacity-60 mb-2">
                  <WalletIcon size={16} />
                  <span className="text-xs font-black uppercase tracking-widest">رصيد المحفظة</span>
               </div>
               <h1 className="text-5xl font-black">{balance.toLocaleString('ar-EG')} <span className="text-xl font-bold opacity-60">ج.م</span></h1>
            </div>
            
            <div className="flex gap-3">
               <button className="h-14 px-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl font-black text-sm hover:bg-white/20 transition-all flex items-center gap-2">
                  <ArrowUpRight size={18} />
                  سحب
               </button>
               <button className="h-14 px-8 bg-emerald-400 text-slate-900 rounded-2xl font-black text-sm hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-400/20">
                  <Plus size={18} />
                  شحن الرصيد
               </button>
            </div>
         </div>

         {/* Trust Badge */}
         <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-2 text-[10px] font-bold opacity-60">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span>نظام دفع آمن ومشفر بالكامل PCI-DSS</span>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Methods & History */}
         <div className="lg:col-span-2 space-y-8">
            {/* Tabs */}
            <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit">
               {['cards', 'wallets', 'history'].map((tab) => (
                 <button
                   key={tab}
                   onClick={() => setActiveTab(tab as any)}
                   className={`px-6 py-2.5 rounded-xl text-xs font-black transition-all ${
                     activeTab === tab ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                   }`}
                 >
                   {tab === 'cards' ? 'البطاقات' : tab === 'wallets' ? 'المحافظ' : 'السجل'}
                 </button>
               ))}
            </div>

            <AnimatePresence mode="wait">
               {activeTab === 'cards' && (
                 <motion.div 
                   key="cards"
                   initial={{ opacity: 0, x: 20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: -20 }}
                   className="grid grid-cols-1 md:grid-cols-2 gap-4"
                 >
                    {/* Card 1 */}
                    <div className="bg-slate-900 rounded-[2rem] p-6 text-white relative overflow-hidden group cursor-pointer">
                       <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                       <div className="flex justify-between items-start mb-12">
                          <Zap size={24} className="text-amber-400" />
                          <CreditCard size={24} className="opacity-40" />
                       </div>
                       <div className="space-y-4">
                          <p className="text-lg font-mono tracking-widest break-all">**** **** **** ٥٦٧٨</p>
                          <div className="flex justify-between items-end">
                             <div>
                                <p className="text-[10px] uppercase opacity-40 mb-1">الاسم</p>
                                <p className="text-xs font-bold">هند علي</p>
                             </div>
                             <div className="text-left">
                                <p className="text-[10px] uppercase opacity-40 mb-1">تنتهي في</p>
                                <p className="text-xs font-bold">١٢/٢٦</p>
                             </div>
                          </div>
                       </div>
                    </div>

                    {/* Add New Card Button */}
                    <button 
                      onClick={() => setIsAddingCard(true)}
                      className="border-2 border-dashed border-slate-200 rounded-[2rem] p-6 flex flex-col items-center justify-center gap-4 text-slate-400 hover:border-purple-300 hover:text-purple-600 hover:bg-purple-50 transition-all group"
                    >
                       <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center transition-colors group-hover:bg-white">
                          <Plus size={24} />
                       </div>
                       <span className="font-bold text-sm">إضافة بطاقة جديدة</span>
                    </button>
                 </motion.div>
               )}

               {activeTab === 'wallets' && (
                 <motion.div 
                   key="wallets"
                   initial={{ opacity: 0, x: 20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: -20 }}
                   className="space-y-4"
                 >
                    {[
                      { name: 'فودافون كاش', phone: '٠١٠ **** ٤٥٧٨', color: 'bg-red-50 text-red-600', icon: Smartphone },
                      { name: 'فوري', phone: '٠١١ **** ٣٢١٤', color: 'bg-indigo-50 text-indigo-600', icon: Zap },
                      { name: 'أورانج كاش', phone: '٠١٢ **** ٩٨٧٦', color: 'bg-orange-50 text-orange-600', icon: Smartphone },
                    ].map((wallet, i) => (
                      <div key={i} className="bg-white p-5 rounded-3xl border border-slate-100 flex items-center gap-4 hover:shadow-lg transition-all group cursor-pointer">
                         <div className={`w-14 h-14 ${wallet.color} rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                            <wallet.icon size={28} />
                         </div>
                         <div className="flex-1">
                            <h4 className="font-black text-slate-900 underline decoration-slate-100 underline-offset-4">{wallet.name}</h4>
                            <p className="text-xs text-slate-400 font-mono mt-1">{wallet.phone}</p>
                         </div>
                         <button className="text-slate-300 hover:text-slate-600">
                            <MoreVertical size={20} />
                         </button>
                      </div>
                    ))}
                 </motion.div>
               )}

               {activeTab === 'history' && (
                 <motion.div 
                   key="history"
                   initial={{ opacity: 0, x: 20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: -20 }}
                   className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden"
                 >
                    <div className="p-6 border-b border-slate-50 flex items-center gap-2">
                       <History size={18} className="text-purple-600" />
                       <h3 className="font-black text-slate-800">أحدث العمليات</h3>
                    </div>
                    <div>
                       {transactions.map((t, i) => (
                         <div key={i} className="p-4 border-b border-slate-50 flex items-center gap-4 hover:bg-slate-50 transition-colors cursor-pointer group">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${t.type === 'incoming' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600'}`}>
                               {t.type === 'incoming' ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                            </div>
                            <div className="flex-1">
                               <p className="text-sm font-black text-slate-800">{t.label}</p>
                               <p className="text-[10px] text-slate-400 font-bold uppercase">{t.date} • {t.method}</p>
                            </div>
                            <div className="text-left font-mono">
                               <p className={`font-black ${t.type === 'incoming' ? 'text-emerald-600' : 'text-slate-900'}`}>
                                  {t.type === 'incoming' ? '+' : '-'}{t.amount.toLocaleString('ar-EG')}
                               </p>
                               <span className="text-[10px] opacity-40">ج.م</span>
                            </div>
                         </div>
                       ))}
                    </div>
                    <button className="w-full p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-purple-600 transition-colors">عرض السجل الكامل</button>
                 </motion.div>
               )}
            </AnimatePresence>
         </div>

         {/* Sidebar Stats */}
         <div className="space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
               <h3 className="font-black text-lg text-slate-800">ملخص نقاط الولاء</h3>
               <div className="space-y-4">
                  <div className="flex justify-between items-end">
                     <div>
                        <p className="text-xs text-slate-400 font-bold mb-1">النقاط الحالية</p>
                        <p className="text-3xl font-black text-purple-600">٢,٤٥٠</p>
                     </div>
                     <div className="text-left">
                        <p className="text-[10px] text-emerald-500 font-black">ما يعادل ٢٤.٥٠ ج.م</p>
                     </div>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                     <motion.div initial={{ width: 0 }} animate={{ width: '70%' }} className="h-full bg-gradient-to-l from-purple-600 to-indigo-600" />
                  </div>
                  <p className="text-[10px] text-slate-400">تحتاجين إلى ٥٥٠ نقطة إضافية لفتح المستوى الفضي.</p>
               </div>
               <button className="w-full h-12 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs hover:bg-purple-50 hover:text-purple-600 transition-all">استبدال النقاط برصيد</button>
            </div>

            <div className="bg-purple-50 p-8 rounded-[2.5rem] border border-purple-100 flex flex-col gap-4 text-purple-800">
               <ShieldCheck size={32} className="opacity-40" />
               <h4 className="font-black text-lg">الأمان أولاً</h4>
               <p className="text-xs font-semibold leading-relaxed">تشفير كامل لكافة بيانات بطاقتكِ. لا يتم تخزين أرقام الـ CVV أو تفاصيل المعاملات خارج النطاق المؤمن بنظام PCI DSS.</p>
               <button className="text-[10px] font-black underline uppercase tracking-widest text-right mt-2">تعرفي على معاييرنا</button>
            </div>
         </div>
      </div>

      {/* Add Card Modal Placeholder */}
      <AnimatePresence>
         {isAddingCard && (
           <motion.div 
             initial={{ opacity: 0 }} 
             animate={{ opacity: 1 }} 
             exit={{ opacity: 0 }}
             className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-6"
           >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white w-full max-w-md rounded-[3rem] p-10 shadow-2xl relative"
              >
                 <button onClick={() => setIsAddingCard(false)} className="absolute top-8 left-8 text-slate-300 hover:text-slate-600">
                    <X size={24} />
                 </button>
                 <div className="space-y-8">
                    <div className="space-y-2">
                       <h3 className="text-2xl font-black text-slate-900">إضافة بطاقة بنكية</h3>
                       <p className="text-slate-500 font-medium">يدعم الفيزا، الماستركارد، وبطاقة "ميزة" المصرية.</p>
                    </div>
                    
                    <div className="space-y-4">
                       <div className="space-y-2">
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest pr-2">رقم البطاقة</label>
                          <div className="relative">
                             <CreditCard className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                             <input type="text" placeholder="**** **** **** ****" className="w-full h-14 bg-slate-50 border border-slate-200 rounded-2xl pr-12 pl-4 font-black" />
                          </div>
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                             <label className="text-xs font-black text-slate-400 uppercase tracking-widest pr-2">تاريخ الانتهاء</label>
                             <input type="text" placeholder="MM/YY" className="w-full h-14 bg-slate-50 border border-slate-200 rounded-2xl px-4 font-black text-center" />
                          </div>
                          <div className="space-y-2">
                             <label className="text-xs font-black text-slate-400 uppercase tracking-widest pr-2">CVV</label>
                             <input type="password" placeholder="***" className="w-full h-14 bg-slate-50 border border-slate-200 rounded-2xl px-4 font-black text-center" />
                          </div>
                       </div>
                    </div>

                    <button 
                      onClick={() => setIsAddingCard(false)}
                      className="w-full h-16 bg-purple-600 text-white font-black rounded-2xl shadow-xl shadow-purple-200 hover:bg-purple-700 transition-all flex items-center justify-center gap-3"
                    >
                       <CheckCircle2 size={24} />
                       تأكيد الإضافة
                    </button>
                 </div>
              </motion.div>
           </motion.div>
         )}
      </AnimatePresence>
    </div>
  );
}
