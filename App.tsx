import React, { useState } from 'react';
import Background from './components/Background';
import { FormStep, TeacherProfile, EXPERIENCE_OPTIONS } from './types';
import { polishMotivation } from './services/geminiService';
import Ticket from './components/Ticket';
import AdminDashboard from './components/AdminDashboard';
import { 
  ChevronRight, 
  ChevronLeft, 
  BrainCircuit, 
  School, 
  User, 
  CheckCircle, 
  AlertTriangle,
  Sparkles,
  Calendar,
  Send,
  Link as LinkIcon,
  Copy,
  Lock,
  MessageSquare
} from 'lucide-react';

// URL Google Apps Script anda
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzcGvVat8RDs2jXMhjVKZxonjgc9z6wgIWxvjKXrYgXL-KCMpZEGuGP5PWtQcFmXPbi/exec";

const INITIAL_FORM_DATA: TeacherProfile = {
  fullName: '',
  icNumber: '',
  schoolName: '',
  phone: '',
  email: '',
  option: '',
  experienceYears: '',
  isConfirmed: false,
  canCommit: false,
  isInterestedInDigital: false,
  motivation: '',
  avatarUrl: ''
};

const App: React.FC = () => {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [currentStep, setCurrentStep] = useState<FormStep>(FormStep.INFO);
  const [formData, setFormData] = useState<TeacherProfile>(INITIAL_FORM_DATA);
  
  const [isPolishing, setIsPolishing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof TeacherProfile, string>>>({});
  const [copySuccess, setCopySuccess] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof TeacherProfile]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
    if (errors[name as keyof TeacherProfile]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateInfo = () => {
    const newErrors: any = {};
    if (!formData.fullName) newErrors.fullName = "Nama penuh diperlukan";
    if (!formData.icNumber) newErrors.icNumber = "No. Kad Pengenalan diperlukan";
    if (!formData.schoolName) newErrors.schoolName = "Nama sekolah diperlukan";
    if (!formData.phone) newErrors.phone = "No. Telefon diperlukan";
    if (!formData.email) newErrors.email = "Emel diperlukan";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateCriteria = () => {
    const newErrors: any = {};
    if (formData.experienceYears !== '3-5') {
       if (!formData.experienceYears) newErrors.experienceYears = "Sila pilih pengalaman mengajar";
       else newErrors.experienceYears = "Maaf, program ini khusus untuk guru berpengalaman 3-5 tahun sahaja.";
    }
    if (!formData.option) newErrors.option = "Opsyen diperlukan";
    if (!formData.isConfirmed) newErrors.isConfirmed = "Pengesahan jawatan diperlukan";
    if (!formData.canCommit) newErrors.canCommit = "Komitmen diperlukan";
    if (!formData.isInterestedInDigital) newErrors.isInterestedInDigital = "Minat pendigitalan diperlukan";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateAvatarAndMotivation = () => {
    const newErrors: any = {};
    if (!formData.avatarUrl) {
      newErrors.avatarUrl = "Sila masukkan pautan gambar avatar anda.";
    } else if (!formData.avatarUrl.startsWith('http')) {
       newErrors.avatarUrl = "Sila masukkan URL yang sah (bermula dengan http/https).";
    }

    if (!formData.motivation) {
        newErrors.motivation = "Sila nyatakan sebab anda ingin menyertai program ini.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  const handleNext = () => {
    if (currentStep === FormStep.INFO && validateInfo()) {
      setCurrentStep(FormStep.CRITERIA);
    } else if (currentStep === FormStep.CRITERIA && validateCriteria()) {
      setCurrentStep(FormStep.AVATAR);
    } else if (currentStep === FormStep.AVATAR && validateAvatarAndMotivation()) {
      setCurrentStep(FormStep.REVIEW);
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(0, prev - 1));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Logic Penyediaan Data
      const payload = { 
        ...formData
      };
      
      // Menggunakan mode 'no-cors' untuk menghantar data ke Google Apps Script
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      // Beri sedikit masa sebelum tunjuk success screen
      setTimeout(() => {
        setCurrentStep(FormStep.SUCCESS);
      }, 500);
      
    } catch (error) {
      console.error("Ralat penghantaran:", error);
      alert("Maaf, terdapat ralat semasa menghantar borang. Sila semak sambungan internet anda dan cuba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePolishMotivation = async () => {
    if (!formData.motivation) return;
    setIsPolishing(true);
    const polished = await polishMotivation(formData.motivation);
    setFormData(prev => ({ ...prev, motivation: polished }));
    setIsPolishing(false);
  };

  const handleCopyPrompt = () => {
    const prompt = `A futuristic portrait of a teacher, cyberpunk style, neon lighting, digital overlay, high tech background, professional, 8k resolution.`;
    navigator.clipboard.writeText(prompt);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleResetForm = () => {
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
    setIsSubmitting(false);
    setCurrentStep(FormStep.INFO);
  };

  return (
    <div className="min-h-screen text-gray-100 font-rajdhani relative flex flex-col items-center justify-center p-4">
      <Background />

      {isAdminMode ? (
        <AdminDashboard 
          scriptUrl={GOOGLE_SCRIPT_URL} 
          onLogout={() => setIsAdminMode(false)} 
        />
      ) : (
        <main className="w-full max-w-2xl relative z-10 flex-1 flex flex-col justify-center">
          
          {/* Header Section */}
          <div className="text-center mb-8 animate-slide-up">
            <div className="inline-flex items-center justify-center p-3 mb-4 rounded-full bg-cyber-primary/10 border border-cyber-primary/30 shadow-[0_0_15px_rgba(0,240,255,0.3)]">
              <BrainCircuit className="w-8 h-8 text-cyber-primary animate-pulse" />
            </div>
            <h1 className="text-4xl md:text-6xl font-orbitron font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-cyber-primary to-cyber-secondary mb-2">
              InnoTeach AI
            </h1>
            <p className="text-cyber-primary tracking-[0.2em] font-medium mb-1">USTP & GPGD PETALING UTAMA</p>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-400 mt-4 bg-black/40 inline-block px-4 py-1 rounded-full border border-gray-800">
              <Calendar className="w-4 h-4 text-cyber-accent" />
              <span>Tarikh Tamat: <span className="text-white font-bold">13 Februari 2026</span></span>
            </div>
          </div>

          {/* Main Card */}
          {currentStep !== FormStep.SUCCESS ? (
            <div className="bg-cyber-dark/80 backdrop-blur-md border border-gray-800 rounded-2xl shadow-2xl overflow-hidden mb-12">
              
              {/* Progress Bar */}
              <div className="h-1 w-full bg-gray-900">
                <div 
                  className="h-full bg-gradient-to-r from-cyber-primary to-cyber-secondary transition-all duration-500 ease-out"
                  style={{ width: `${(currentStep / 4) * 100}%` }}
                ></div>
              </div>

              <div className="p-6 md:p-8">
                
                {/* Step 1: Personal Info */}
                {currentStep === FormStep.INFO && (
                  <div className="space-y-6 animate-slide-up">
                    <h2 className="text-2xl font-orbitron text-white flex items-center gap-2">
                      <User className="text-cyber-primary" /> Maklumat Guru
                    </h2>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm text-cyber-primary font-bold tracking-wider">NAMA PENUH</label>
                        <input 
                          type="text" 
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-white focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none transition-all placeholder-gray-600"
                          placeholder="Nama seperti dalam KP"
                        />
                        {errors.fullName && <p className="text-red-500 text-xs">{errors.fullName}</p>}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm text-cyber-primary font-bold tracking-wider">NO. KAD PENGENALAN</label>
                        <input 
                          type="text" 
                          name="icNumber"
                          value={formData.icNumber}
                          onChange={handleInputChange}
                          className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-white focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none transition-all placeholder-gray-600"
                          placeholder="000000-00-0000"
                        />
                        {errors.icNumber && <p className="text-red-500 text-xs">{errors.icNumber}</p>}
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm text-cyber-primary font-bold tracking-wider">NAMA SEKOLAH</label>
                        <div className="relative">
                          <School className="absolute left-3 top-3.5 w-5 h-5 text-gray-500" />
                          <input 
                            type="text" 
                            name="schoolName"
                            value={formData.schoolName}
                            onChange={handleInputChange}
                            className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 pl-10 text-white focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none transition-all placeholder-gray-600"
                            placeholder="SMK / SK..."
                          />
                        </div>
                        {errors.schoolName && <p className="text-red-500 text-xs">{errors.schoolName}</p>}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm text-cyber-primary font-bold tracking-wider">NO. TELEFON</label>
                        <input 
                          type="tel" 
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-white focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none transition-all placeholder-gray-600"
                          placeholder="012-3456789"
                        />
                        {errors.phone && <p className="text-red-500 text-xs">{errors.phone}</p>}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm text-cyber-primary font-bold tracking-wider">EMEL</label>
                        <input 
                          type="email" 
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-white focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none transition-all placeholder-gray-600"
                          placeholder="nama@moe-dl.edu.my"
                        />
                        {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 2: Criteria & Eligibility */}
                {currentStep === FormStep.CRITERIA && (
                  <div className="space-y-6 animate-slide-up">
                    <h2 className="text-2xl font-orbitron text-white flex items-center gap-2">
                      <CheckCircle className="text-cyber-secondary" /> Kriteria Kelayakan
                    </h2>
                    
                    <div className="space-y-5">
                      {/* Experience Dropdown */}
                      <div className="space-y-2">
                        <label className="text-sm text-cyber-primary font-bold tracking-wider">PENGALAMAN MENGAJAR</label>
                        <select 
                          name="experienceYears"
                          value={formData.experienceYears}
                          onChange={handleInputChange}
                          className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-white focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none transition-all"
                        >
                          <option value="">Sila Pilih</option>
                          {EXPERIENCE_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value} className="bg-gray-900">{opt.label}</option>
                          ))}
                        </select>
                        {errors.experienceYears && (
                          <div className="flex items-center gap-2 text-red-400 bg-red-900/20 p-2 rounded text-sm mt-1 border border-red-900">
                            <AlertTriangle className="w-4 h-4" />
                            {errors.experienceYears}
                          </div>
                        )}
                      </div>

                      {/* Option Input */}
                      <div className="space-y-2">
                        <label className="text-sm text-cyber-primary font-bold tracking-wider">OPSYEN MATA PELAJARAN</label>
                        <input 
                          type="text" 
                          name="option"
                          value={formData.option}
                          onChange={handleInputChange}
                          className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-white focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none transition-all placeholder-gray-600"
                          placeholder="Contoh: Matematik, Sains, Bahasa Melayu"
                        />
                        {errors.option && <p className="text-red-500 text-xs">{errors.option}</p>}
                      </div>

                      {/* Checkboxes */}
                      <div className="space-y-3 bg-white/5 p-4 rounded-xl border border-white/10">
                        <label className="flex items-start gap-3 cursor-pointer group">
                          <div className="relative flex items-center">
                            <input 
                              type="checkbox" 
                              name="isConfirmed"
                              checked={formData.isConfirmed}
                              onChange={handleCheckboxChange}
                              className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-gray-500 bg-transparent transition-all checked:border-cyber-primary checked:bg-cyber-primary"
                            />
                            <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-black opacity-0 transition-opacity peer-checked:opacity-100">
                              <svg stroke="currentColor" fill="none" strokeWidth="3" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M5 13l4 4L19 7"></path></svg>
                            </div>
                          </div>
                          <span className="text-gray-300 group-hover:text-white transition-colors">Saya sudah disahkan dalam jawatan.</span>
                        </label>
                        {errors.isConfirmed && <p className="text-red-500 text-xs ml-8">{errors.isConfirmed}</p>}

                        <label className="flex items-start gap-3 cursor-pointer group">
                          <div className="relative flex items-center">
                            <input 
                              type="checkbox" 
                              name="canCommit"
                              checked={formData.canCommit}
                              onChange={handleCheckboxChange}
                              className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-gray-500 bg-transparent transition-all checked:border-cyber-primary checked:bg-cyber-primary"
                            />
                             <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-black opacity-0 transition-opacity peer-checked:opacity-100">
                              <svg stroke="currentColor" fill="none" strokeWidth="3" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M5 13l4 4L19 7"></path></svg>
                            </div>
                          </div>
                          <span className="text-gray-300 group-hover:text-white transition-colors">Saya boleh memberi komitmen sepenuhnya kepada program ini.</span>
                        </label>
                        {errors.canCommit && <p className="text-red-500 text-xs ml-8">{errors.canCommit}</p>}

                        <label className="flex items-start gap-3 cursor-pointer group">
                          <div className="relative flex items-center">
                            <input 
                              type="checkbox" 
                              name="isInterestedInDigital"
                              checked={formData.isInterestedInDigital}
                              onChange={handleCheckboxChange}
                              className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-gray-500 bg-transparent transition-all checked:border-cyber-primary checked:bg-cyber-primary"
                            />
                             <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-black opacity-0 transition-opacity peer-checked:opacity-100">
                              <svg stroke="currentColor" fill="none" strokeWidth="3" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M5 13l4 4L19 7"></path></svg>
                            </div>
                          </div>
                          <span className="text-gray-300 group-hover:text-white transition-colors">Saya berminat dengan pendigitalan pendidikan.</span>
                        </label>
                        {errors.isInterestedInDigital && <p className="text-red-500 text-xs ml-8">{errors.isInterestedInDigital}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Mission & Motivation (Avatar URL + Why Join) */}
                {currentStep === FormStep.AVATAR && (
                  <div className="space-y-6 animate-slide-up">
                    <h2 className="text-2xl font-orbitron text-white flex items-center gap-2">
                      <Sparkles className="text-cyber-accent" /> Misi: Identiti & Visi
                    </h2>
                    
                    {/* Mission: Avatar */}
                    <div className="bg-black/40 border border-cyber-primary/30 p-4 rounded-xl space-y-4">
                      <p className="text-sm text-gray-300">
                        <span className="text-cyber-primary font-bold">MISI 1:</span> Jana avatar futuristik anda menggunakan AI (Bing/Midjourney/Gemini) dan tampal pautan (URL) di sini.
                      </p>
                      
                      <div className="bg-white/5 p-3 rounded border border-white/10">
                        <div className="flex gap-2">
                           <code className="flex-1 text-xs font-mono text-green-400 bg-black p-2 rounded block truncate">
                             A futuristic portrait of a teacher, cyberpunk style, neon lighting...
                           </code>
                           <button onClick={handleCopyPrompt} className="bg-gray-700 px-2 rounded text-white" title="Salin Prompt">
                             {copySuccess ? <CheckCircle className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                           </button>
                        </div>
                      </div>

                      <div className="relative">
                        <input 
                          type="url" 
                          name="avatarUrl"
                          value={formData.avatarUrl}
                          onChange={handleInputChange}
                          className="w-full bg-black/50 border border-gray-700 rounded-lg p-2 pl-9 text-sm text-white focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none"
                          placeholder="Paste URL Avatar (https://...)"
                        />
                        <LinkIcon className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                      </div>
                      {errors.avatarUrl && <p className="text-red-500 text-xs">{errors.avatarUrl}</p>}
                    </div>

                    {/* Mission: Motivation */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-sm text-cyber-primary font-bold tracking-wider flex items-center gap-2">
                           <MessageSquare className="w-4 h-4" /> MISI 2: MOTIVASI
                        </label>
                        <button 
                          onClick={handlePolishMotivation}
                          disabled={!formData.motivation || isPolishing}
                          className="flex items-center gap-1 text-xs bg-cyber-secondary/20 hover:bg-cyber-secondary/40 text-cyber-secondary border border-cyber-secondary/50 px-2 py-1 rounded transition-colors disabled:opacity-50"
                        >
                          {isPolishing ? <Sparkles className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                          {isPolishing ? 'Sedang Diproses...' : 'AI Polish'}
                        </button>
                      </div>
                      <textarea 
                        name="motivation"
                        value={formData.motivation}
                        onChange={handleInputChange}
                        className="w-full h-24 bg-black/50 border border-gray-700 rounded-lg p-3 text-white focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none transition-all placeholder-gray-600 resize-none"
                        placeholder="Mengapa anda ingin menyertai InnoTeach AI?"
                      />
                      {errors.motivation && <p className="text-red-500 text-xs">{errors.motivation}</p>}
                    </div>
                  </div>
                )}

                {/* Step 4: Simple Review (Text Only) */}
                {currentStep === FormStep.REVIEW && (
                  <div className="space-y-6 animate-slide-up">
                    <h2 className="text-2xl font-orbitron text-white flex items-center gap-2">
                      <CheckCircle className="text-cyber-accent" /> Semakan Data
                    </h2>

                    <div className="bg-black/40 p-6 rounded-xl border border-gray-800 space-y-4">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-xs text-gray-500 uppercase tracking-widest">NAMA PENUH</span>
                          <p className="text-lg font-bold text-white border-b border-gray-800 pb-1">{formData.fullName}</p>
                        </div>
                        
                        <div className="space-y-1">
                          <span className="text-xs text-gray-500 uppercase tracking-widest">SEKOLAH</span>
                          <p className="text-lg font-bold text-cyber-primary border-b border-gray-800 pb-1">{formData.schoolName}</p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-xs text-gray-500 uppercase tracking-widest">OPSYEN</span>
                          <p className="text-white border-b border-gray-800 pb-1">{formData.option}</p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-xs text-gray-500 uppercase tracking-widest">PENGALAMAN</span>
                          <p className="text-white border-b border-gray-800 pb-1">{formData.experienceYears === '3-5' ? '3 - 5 Tahun' : formData.experienceYears}</p>
                        </div>
                      </div>

                      <div className="pt-2">
                        <p className="text-xs text-gray-600 italic">
                          * Pastikan maklumat di atas adalah tepat sebelum menghantar permohonan.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between mt-8 pt-6 border-t border-gray-800">
                  <button 
                    onClick={handleBack}
                    disabled={currentStep === 0 || isSubmitting}
                    className={`flex items-center gap-2 px-6 py-2 rounded-lg font-rajdhani font-bold tracking-wider transition-all
                      ${currentStep === 0 
                        ? 'text-gray-600 cursor-not-allowed' 
                        : 'text-gray-300 hover:text-white hover:bg-white/5'}`}
                  >
                    <ChevronLeft className="w-5 h-5" /> KEMBALI
                  </button>

                  {currentStep === FormStep.REVIEW ? (
                     <button 
                     onClick={handleSubmit}
                     disabled={isSubmitting}
                     className={`flex items-center gap-2 px-8 py-2 rounded-lg bg-cyber-primary text-black font-orbitron font-bold tracking-wider hover:shadow-[0_0_20px_rgba(0,240,255,0.6)] hover:scale-105 transition-all
                      ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                   >
                     {isSubmitting ? 'SEDANG HANTAR...' : 'HANTAR'} <Send className="w-4 h-4" />
                   </button>
                  ) : (
                    <button 
                      onClick={handleNext}
                      className="flex items-center gap-2 px-8 py-2 rounded-lg bg-cyber-secondary/80 text-white font-orbitron font-bold tracking-wider hover:bg-cyber-secondary hover:shadow-[0_0_20px_rgba(112,0,255,0.6)] transition-all"
                    >
                      SETERUSNYA <ChevronRight className="w-5 h-5" />
                    </button>
                  )}
                </div>

              </div>
            </div>
          ) : (
            <div className="animate-slide-up text-center mb-12">
              <h2 className="text-3xl font-orbitron text-white mb-2">PENDAFTARAN BERJAYA!</h2>
              <p className="text-gray-400 mb-8">Terima kasih kerana menyertai revolusi pendidikan masa hadapan.</p>
              <Ticket profile={formData} />
              <button 
                onClick={handleResetForm} 
                className="mt-12 text-gray-500 hover:text-white underline text-sm no-print"
              >
                Daftar Peserta Lain
              </button>
            </div>
          )}

          {/* Footer with Admin Login */}
          <footer className="mt-auto py-6 text-center text-xs text-gray-600 relative z-20 no-print">
            <p>InnoTeach AI &copy; 2026. USTP & GPGD Petaling Utama.</p>
            <button 
              onClick={() => setIsAdminMode(true)}
              className="mt-2 text-gray-700 hover:text-cyber-primary transition-colors flex items-center gap-1 mx-auto"
            >
              <Lock className="w-3 h-3" /> Admin Login
            </button>
          </footer>

        </main>
      )}
    </div>
  );
};

export default App;