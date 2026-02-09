import React, { useEffect, useState } from 'react';
import { TeacherProfile } from '../types';
import { generateAIPersona } from '../services/geminiService';
import { QrCode, Cpu, ShieldCheck, Download } from 'lucide-react';

interface TicketProps {
  profile: TeacherProfile;
}

const Ticket: React.FC<TicketProps> = ({ profile }) => {
  const [persona, setPersona] = useState<string>("Loading Persona...");

  useEffect(() => {
    generateAIPersona(profile.fullName, profile.option).then(setPersona);
  }, [profile]);

  return (
    <div className="relative w-full max-w-md mx-auto perspective-1000 animate-slide-up">
      {/* Printable Area Wrapper */}
      <div className="printable-area relative bg-black/90 border border-cyber-primary/50 backdrop-blur-xl p-6 rounded-2xl shadow-[0_0_40px_rgba(0,240,255,0.2)] overflow-hidden group hover:shadow-[0_0_60px_rgba(0,240,255,0.4)] transition-all duration-500">
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 p-4 opacity-50">
          <Cpu className="w-12 h-12 text-cyber-primary animate-spin-slow" style={{ animationDuration: '10s' }} />
        </div>
        <div className="absolute -left-10 top-1/2 w-20 h-40 bg-cyber-primary/20 blur-xl rounded-full"></div>
        
        {/* Header */}
        <div className="border-b border-cyber-primary/30 pb-4 mb-4 flex justify-between items-end">
          <div>
            <h3 className="font-orbitron text-cyber-primary text-xl tracking-wider">ADMISSION PASS</h3>
            <p className="text-gray-400 text-xs tracking-[0.2em] uppercase">InnoTeach AI 2026</p>
          </div>
          <div className="text-right">
             <span className="inline-block px-2 py-1 bg-cyber-primary/20 text-cyber-primary text-xs rounded border border-cyber-primary/30 font-bold">
               CONFIRMED
             </span>
          </div>
        </div>

        {/* Content - Removed Avatar Image */}
        <div className="mb-6">
           <div className="w-full">
              <p className="text-cyber-secondary text-xs uppercase tracking-widest mb-1">Agent Name</p>
              <h2 className="text-2xl font-bold text-white font-rajdhani truncate leading-tight mb-2">{profile.fullName}</h2>
              <p className="text-sm text-cyber-primary/80 italic border-l-2 border-cyber-primary pl-3">{persona}</p>
           </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 p-2 rounded border border-white/10">
               <p className="text-gray-500 text-[10px] uppercase mb-1">School Base</p>
               <p className="text-white font-medium truncate text-sm">{profile.schoolName}</p>
            </div>
            <div className="bg-white/5 p-2 rounded border border-white/10">
               <p className="text-gray-500 text-[10px] uppercase mb-1">Specialization</p>
               <p className="text-white font-medium text-sm">{profile.option}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 bg-cyber-dark/50 p-3 rounded border border-gray-800">
             <ShieldCheck className="w-5 h-5 text-green-400" />
             <div className="flex-1">
               <p className="text-xs text-gray-400">Eligibility Verified</p>
               <p className="text-xs text-white">3-5 Years Experience • Committed</p>
             </div>
          </div>
        </div>

        {/* Footer / QR */}
        <div className="mt-6 pt-4 border-t border-dashed border-gray-700 flex justify-between items-center">
           <div className="flex flex-col">
             <span className="text-[10px] text-gray-500 uppercase">Valid Until</span>
             <span className="text-cyber-accent font-orbitron">13 FEB 2026</span>
           </div>
           <QrCode className="w-16 h-16 text-white bg-white p-1 rounded-sm text-black" />
        </div>
      </div>
      
      {/* Actions - Hidden when printing */}
      <div className="mt-8 text-center no-print">
        <button 
          className="flex items-center justify-center gap-2 mx-auto bg-cyber-primary text-black px-6 py-3 rounded-full font-bold hover:bg-white hover:scale-105 transition-all shadow-[0_0_20px_rgba(0,240,255,0.4)]" 
          onClick={() => window.print()}
        >
          <Download className="w-4 h-4" />
          <span className="font-orbitron">Simpan sebagai PDF / Cetak</span>
        </button>
        <p className="mt-2 text-xs text-gray-500">Nota: Pilih 'Save as PDF' dalam tetingkap cetakan.</p>
      </div>
    </div>
  );
};

export default Ticket;