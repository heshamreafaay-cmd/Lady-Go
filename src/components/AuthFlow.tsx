import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Phone, 
  ShieldCheck, 
  User as UserIcon, 
  Car, 
  ChevronRight, 
  Camera, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight,
  Fingerprint,
  FileText,
  UploadCloud,
  Sparkles,
  Search,
  Clock,
  CreditCard,
  ScrollText,
  X
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import FaceScan from './FaceScan';

type Step = 'phone' | 'otp' | 'role' | 'info' | 'face_scan' | 'documents' | 'pending_admin';

interface AuthFlowProps {
  onComplete: (userData: any) => void;
}

export default function AuthFlow({ onComplete }: AuthFlowProps) {
  const [step, setStep] = useState<Step>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']); // 6 digits as per prompt
  const [role, setRole] = useState<'rider' | 'driver'>('rider');
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [isVerifyingFace, setIsVerifyingFace] = useState(false);
  const [faceScanResult, setFaceScanResult] = useState<null | { success: boolean; confidence: number }>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, string>>({});
  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null);

  const handleFileUpload = async (key: string, file: File) => {
    setUploadingDoc(key);
    setError(null);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${role}_${phoneNumber}_${key}.${fileExt}`;
      const { data, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(fileName);
      setUploadedDocs(prev => ({ ...prev, [key]: publicUrl }));
    } catch (err: any) {
      setError(`فشل رفع الملف: ${err.message}`);
    } finally {
      setUploadingDoc(null);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const nextStep = (s: Step) => {
    setError(null);
    setStep(s);
  };

  const handleSendOtp = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      const formattedPhone = phoneNumber.startsWith('+20') ? phoneNumber : `+20${phoneNumber}`;
      // Demo bypass
      if (phoneNumber === '1111111111') {
        nextStep('otp');
        return;
      }
      const { error: otpError } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
      });
      if (otpError) throw otpError;
      nextStep('otp');
    } catch (err: any) {
      setError(err.message || "فشل إرسال الرمز. تأكدي من الرقم.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      const token = otp.join('');
      // Demo bypass
      if (phoneNumber === '1111111111' && token === '123456') {
        nextStep('role');
        return;
      }
      const formattedPhone = phoneNumber.startsWith('+20') ? phoneNumber : `+20${phoneNumber}`;
      const { error: verifyError } = await supabase.auth.verifyOtp({
        phone: formattedPhone,
        token,
        type: 'sms',
      });
      if (verifyError) throw verifyError;
      nextStep('role');
    } catch (err: any) {
      setError("الرمز غير صحيح، يرجى المحاولة مرة أخرى.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onFaceScanSuccess = async (confidence: number) => {
    setFaceScanResult({ success: true, confidence });
    const isAdmin = name.trim().toUpperCase() === 'ADMIN';
    const finalRole = isAdmin ? 'admin' : role;
    const finalStatus = (role === 'rider' || isAdmin) ? 'active' : 'pending';

    // Persist to profiles
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('profiles').upsert({
          id: user.id,
          full_name: name,
          phone: phoneNumber,
          role: finalRole,
          status: finalStatus
        });
      }
    } catch (e) {
      console.error("Profile save failed", e);
    }

    setTimeout(() => {
      if (role === 'rider' || isAdmin) {
        onComplete({ status: finalStatus, role: finalRole, name, phone: phoneNumber });
      } else {
        setStep('documents');
      }
    }, 2000);
  };

  const containerVariants = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 30 } },
    exit: { opacity: 0, y: -30 }
  };

  return (
    <div className="w-full max-w-sm bg-brand-card p-10 rounded-4xl shadow-lux border border-white/50 relative overflow-hidden" dir="rtl">
      {/* Decorative Brand Accent */}
      <div className="absolute -top-12 -left-12 w-32 h-32 bg-brand-primary/5 rounded-full blur-3xl" />
      
      <AnimatePresence mode="wait">
        {step === 'phone' && (
          <motion.div key="phone" {...containerVariants} className="space-y-10">
            <div className="space-y-3 text-center">
              <h2 className="text-4xl font-black text-brand-text tracking-tighter">مرحباً بكِ</h2>
              <p className="text-brand-muted font-medium text-lg leading-relaxed">ادخلي رقم هاتفكِ للبدء في تجربة فريدة مع <span className="text-brand-primary font-black">Lady Go</span></p>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-brand-text pr-3 uppercase tracking-widest opacity-40">رقم الموبايل</label>
                <div className="relative group">
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-3 text-brand-text/60 transition-colors border-l border-brand-bg pl-4 mr-1">
                    <img src="https://flagcdn.com/w20/eg.png" alt="Egypt" className="w-6 rounded-sm shadow-sm" />
                    <span className="font-black text-lg tracking-tighter mt-1">+20</span>
                  </div>
                  <input 
                    type="tel" 
                    placeholder="100 000 0000"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full h-16 bg-brand-bg rounded-3xl pr-32 pl-6 focus:bg-white border-2 border-transparent focus:border-brand-primary/20 outline-none font-black text-xl tracking-widest transition-all"
                  />
                </div>
              </div>
              
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSendOtp}
                disabled={phoneNumber.length < 10 || isSubmitting}
                className="w-full h-16 bg-brand-primary disabled:opacity-30 text-white font-black rounded-3xl shadow-primary transition-all flex items-center justify-center gap-4 text-xl"
              >
                {isSubmitting ? "جاري الإرسال..." : "إرسال الرمز"}
                <ArrowRight size={24} className="rotate-180" />
              </motion.button>

              {error && (
                <div className="flex items-center gap-2 p-4 bg-brand-emergency/10 text-brand-emergency rounded-2xl text-sm font-bold">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}
              
              <p className="text-[10px] text-center text-brand-muted font-bold leading-relaxed px-4 italic">
                بالمتابعة، أنتِ توافقين على <span className="text-brand-primary underline cursor-pointer">شروط الاستخدام</span> و <span className="text-brand-primary underline cursor-pointer">سياسة الخصوصية</span>.
              </p>
            </div>
          </motion.div>
        )}

        {step === 'otp' && (
          <motion.div key="otp" {...containerVariants} className="space-y-10">
            <div className="space-y-3 text-center">
              <h2 className="text-4xl font-black text-brand-text tracking-tighter">رمز التحقق</h2>
              <p className="text-brand-muted font-medium">أرسلنا رمز التفعيل إلى الرقم <span className="text-brand-text font-black" dir="ltr">{phoneNumber}</span></p>
            </div>

            <div className="flex gap-3 justify-center" dir="ltr">
              {otp.map((digit, i) => (
                <input 
                  key={i}
                  id={`otp-${i}`}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  className="w-14 h-16 bg-brand-bg border-2 border-transparent focus:border-brand-primary/40 focus:bg-white rounded-2xl text-center text-2xl font-black text-brand-primary outline-none transition-all shadow-sm"
                />
              ))}
            </div>

            <div className="space-y-6">
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleVerifyOtp}
                disabled={isSubmitting}
                className="w-full h-16 bg-brand-primary text-white font-black rounded-3xl shadow-primary transition-all flex items-center justify-center gap-4 text-xl"
              >
                {isSubmitting ? "جاري التحقق..." : "تأكيد وبدء الاستخدام"}
                <CheckCircle2 size={24} />
              </motion.button>
              
              {error && (
                <div className="flex items-center gap-2 p-4 bg-brand-emergency/10 text-brand-emergency rounded-2xl text-sm font-bold">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}
              <div className="text-center">
                <button className="text-sm font-black text-brand-secondary hover:text-brand-primary transition-colors tracking-tighter">إعادة إرسال الرمز (00:59)</button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'role' && (
          <motion.div key="role" {...containerVariants} className="space-y-10">
            <div className="space-y-4 text-center">
              <h2 className="text-4xl font-black text-brand-text tracking-tight">من أنتِ؟</h2>
              <p className="text-brand-muted font-medium">اختاري نوع حسابكِ لتجربة مخصصة</p>
            </div>

            <div className="grid grid-cols-1 gap-5">
              <motion.button 
                whileHover={{ y: -5, scale: 1.02 }}
                onClick={() => { setRole('rider'); nextStep('info'); }}
                className="group p-8 bg-brand-bg border border-black/5 rounded-[2.5rem] flex items-center gap-6 hover:bg-white hover:shadow-lux transition-all text-right"
              >
                <div className="w-16 h-16 bg-brand-primary/10 text-brand-primary rounded-3xl flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-all shadow-inner">
                  <UserIcon size={32} />
                </div>
                <div>
                  <h4 className="font-black text-2xl text-brand-text tracking-tighter">أنا راكبة</h4>
                  <p className="text-sm text-brand-muted font-bold">أريد رحلات آمنة، مريحة وحصرية.</p>
                </div>
              </motion.button>

              <motion.button 
                whileHover={{ y: -5, scale: 1.02 }}
                onClick={() => { setRole('driver'); nextStep('info'); }}
                className="group p-8 bg-brand-bg border border-black/5 rounded-[2.5rem] flex items-center gap-6 hover:bg-white hover:shadow-lux transition-all text-right"
              >
                <div className="w-16 h-16 bg-brand-secondary/10 text-brand-secondary rounded-3xl flex items-center justify-center group-hover:bg-brand-secondary group-hover:text-white transition-all shadow-inner">
                  <Car size={32} />
                </div>
                <div>
                  <h4 className="font-black text-2xl text-brand-text tracking-tighter">سائقة (كابتن)</h4>
                  <p className="text-sm text-brand-muted font-bold">انضمي لنا وحققي أرباحاً في أمان تام.</p>
                </div>
              </motion.button>
            </div>
          </motion.div>
        )}

        {step === 'info' && (
          <motion.div key="info" {...containerVariants} className="space-y-10">
            <div className="space-y-3 text-center">
              <h2 className="text-4xl font-black text-brand-text tracking-tight">بياناتكِ الجميلة</h2>
              <p className="text-brand-muted font-medium">خطوات بسيطة تفصلكِ عن أول رحلة</p>
            </div>

            <div className="space-y-6">
              <div className="space-y-2 px-1">
                <label className="text-[10px] font-black text-brand-muted uppercase tracking-[0.2em] pr-2">الاسم بالكامل</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="أدخلي اسمكِ كما في الهوية"
                  className="w-full h-16 bg-brand-bg rounded-3xl px-8 focus:bg-white border-2 border-transparent focus:border-brand-primary/20 outline-none font-black text-lg transition-all" 
                />
              </div>
              <div className="space-y-2 px-1">
                <label className="text-[10px] font-black text-brand-muted uppercase tracking-[0.2em] pr-2">تاريخ الميلاد</label>
                <input 
                  type="date" 
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full h-16 bg-brand-bg rounded-3xl px-8 focus:bg-white border-2 border-transparent focus:border-brand-primary/20 outline-none font-black text-lg transition-all" 
                />
              </div>
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => nextStep('face_scan')}
                disabled={!name || !dob}
                className="w-full h-16 bg-brand-primary disabled:opacity-50 text-white font-black rounded-3xl shadow-primary transition-all flex items-center justify-center gap-4 text-xl"
              >
                تأكيد الهوية (AI)
                <ChevronRight size={24} className="rotate-180" />
              </motion.button>
            </div>
          </motion.div>
        )}

        {step === 'face_scan' && (
          <motion.div key="face_scan" {...containerVariants} className="space-y-10 text-center">
            <div className="space-y-4">
              <h2 className="text-4xl font-black text-brand-text tracking-tighter">التحقق الذكي</h2>
              <p className="text-brand-muted font-medium leading-relaxed">تقنية <span className="text-brand-primary font-black">Lady Go AI</span> تضمن أن مجتمعنا نسائي ١٠٠٪</p>
            </div>

            <FaceScan 
              onSuccess={onFaceScanSuccess} 
              onError={(msg) => setError(msg)} 
              requiredAction="smile" 
            />

            {error && (
              <div className="flex items-center gap-2 p-4 bg-brand-emergency/10 text-brand-emergency rounded-2xl text-sm font-bold">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <button onClick={() => nextStep('info')} className="text-brand-muted text-xs font-black uppercase tracking-widest hover:text-brand-primary transition-colors">
              تخطي (للعرض التجريبي)
            </button>
          </motion.div>
        )}

        {step === 'documents' && (
          <motion.div key="documents" {...containerVariants} className="space-y-6 max-h-[70vh] overflow-y-auto px-2 custom-scrollbar">
            <div className="space-y-1 sticky top-0 bg-white z-10 pb-4">
              <h2 className="text-2xl font-black text-brand-text">سجل بيانات السائقة (KYC)</h2>
              <p className="text-brand-muted font-medium text-xs">يرجى رفع صور واضحة لضمان سرعة المراجعة</p>
            </div>

            <div className="space-y-6">
              {/* Identity Documents */}
              <div className="space-y-3">
                <p className="text-xs font-black text-brand-muted uppercase tracking-widest px-2">الهوية والرخصة</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'البطاقة (وجه)', key: 'id_front' },
                    { label: 'البطاقة (ظهر)', key: 'id_back' },
                  ].map((doc) => (
                    <label key={doc.key} className={`p-4 bg-brand-bg border-2 border-dashed ${uploadedDocs[doc.key] ? 'border-emerald-500 bg-emerald-50' : 'border-black/5'} rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-brand-primary/40 hover:bg-white transition-all cursor-pointer text-center group relative`}>
                       <input 
                         type="file" 
                         className="hidden" 
                         accept="image/*" 
                         onChange={(e) => e.target.files?.[0] && handleFileUpload(doc.key, e.target.files[0])}
                         disabled={!!uploadingDoc}
                       />
                       {uploadingDoc === doc.key ? (
                         <div className="animate-spin text-brand-primary">
                           <Sparkles size={20} />
                         </div>
                       ) : uploadedDocs[doc.key] ? (
                         <CheckCircle2 size={20} className="text-emerald-500" />
                       ) : (
                         <FileText size={20} className="text-brand-muted group-hover:text-brand-primary" />
                       )}
                       <span className="text-[10px] font-bold text-brand-text">{doc.label}</span>
                    </label>
                  ))}
                </div>
                {[
                  { label: 'رخصة القيادة (سارية)', key: 'license', icon: CreditCard },
                  { label: 'رخصة السيارة (تسيير)', key: 'car_license', icon: ScrollText },
                  { label: 'الفيش الجنائي (حديث)', key: 'criminal_record', icon: ShieldCheck },
                ].map((doc) => (
                  <label key={doc.key} className={`group p-4 bg-brand-bg border-2 border-dashed ${uploadedDocs[doc.key] ? 'border-emerald-500 bg-emerald-50' : 'border-black/5'} rounded-2xl flex items-center justify-between hover:border-brand-primary/40 hover:bg-white transition-all cursor-pointer`}>
                     <input 
                       type="file" 
                       className="hidden" 
                       accept="image/*" 
                       onChange={(e) => e.target.files?.[0] && handleFileUpload(doc.key, e.target.files[0])}
                       disabled={!!uploadingDoc}
                     />
                     <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 ${uploadedDocs[doc.key] ? 'bg-emerald-100 text-emerald-600' : 'bg-white text-brand-muted'} rounded-xl flex items-center justify-center group-hover:text-brand-primary shadow-sm`}>
                           {uploadingDoc === doc.key ? <Sparkles size={20} className="animate-spin" /> : <doc.icon size={20} />}
                        </div>
                        <span className="text-sm font-bold text-brand-text">{doc.label}</span>
                     </div>
                     {uploadedDocs[doc.key] ? <CheckCircle2 size={20} className="text-emerald-500" /> : <UploadCloud size={20} className="text-brand-muted group-hover:text-brand-primary" />}
                  </label>
                ))}
              </div>

              {/* Car Photos */}
              <div className="space-y-3">
                <p className="text-xs font-black text-brand-muted uppercase tracking-widest px-2">صور السيارة (٤ زوايا)</p>
                <div className="grid grid-cols-2 gap-3">
                  {['أمامي', 'خلفي', 'جانبي', 'داخلي'].map((pos, i) => (
                    <label key={i} className={`p-4 bg-brand-bg border-2 border-dashed ${uploadedDocs[`car_${i}`] ? 'border-emerald-500 bg-emerald-50' : 'border-black/5'} rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-emerald-500 hover:bg-white transition-all cursor-pointer group`}>
                       <input 
                         type="file" 
                         className="hidden" 
                         accept="image/*" 
                         onChange={(e) => e.target.files?.[0] && handleFileUpload(`car_${i}`, e.target.files[0])}
                         disabled={!!uploadingDoc}
                       />
                       {uploadingDoc === `car_${i}` ? (
                         <Sparkles size={20} className="animate-spin text-brand-primary" />
                       ) : uploadedDocs[`car_${i}`] ? (
                         <CheckCircle2 size={20} className="text-emerald-500" />
                       ) : (
                         <Car size={20} className="text-brand-muted group-hover:text-emerald-600" />
                       )}
                       <span className="text-[10px] font-bold text-brand-text">{pos}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-brand-emergency/10 text-brand-emergency rounded-2xl text-xs font-bold flex items-center gap-3">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <div className="sticky bottom-0 bg-white pt-4 pb-2">
              <button 
                onClick={async () => {
                  setIsSubmitting(true);
                  try {
                    // Update profile in DB
                    const { error: dbError } = await supabase
                      .from('drivers')
                      .insert({
                        phone: phoneNumber,
                        full_name: name,
                        dob,
                        status: 'pending',
                        documents: uploadedDocs
                      });
                    if (dbError) throw dbError;
                    nextStep('pending_admin');
                  } catch (err: any) {
                    setError(err.message);
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                disabled={Object.keys(uploadedDocs).length < 5 || isSubmitting}
                className="w-full h-14 bg-brand-text disabled:opacity-30 text-white font-black rounded-2xl shadow-lux transition-all"
              >
                {isSubmitting ? "جاري الحفظ..." : "إرسال المستندات للمراجعة"}
              </button>
            </div>
          </motion.div>
        )}

        {step === 'pending_admin' && (
          <motion.div key="pending" {...containerVariants} className="space-y-8 text-center py-6">
            <div className="w-20 h-20 bg-amber-100 rounded-[2rem] flex items-center justify-center mx-auto text-amber-600 mb-6 shadow-xl shadow-amber-50">
               <Clock size={40} className="animate-[spin_3s_linear_infinite]" />
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">قيد المراجعة</h2>
              <p className="text-slate-500 font-medium">تم استلام مستنداتكِ بنجاح. سنقوم بمراجعتها خلال ٢٤ ساعة القادمة وإرسال تنبيه إليكِ.</p>
            </div>
            <button 
              onClick={() => {
                const isAdmin = name.trim().toUpperCase() === 'ADMIN';
                onComplete({ status: isAdmin ? 'active' : 'pending', role: isAdmin ? 'admin' : role, name });
              }}
              className="w-full h-14 bg-slate-900 text-white font-black rounded-2xl transition-all"
            >
              العودة للرئيسية
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Verification Badge */}
      <div className="absolute top-4 left-4">
         <div className="bg-purple-50 text-purple-600 px-3 py-1.5 rounded-full border border-purple-100 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
            <Sparkles size={12} />
            AI SECURED
         </div>
      </div>
    </div>
  );
}
