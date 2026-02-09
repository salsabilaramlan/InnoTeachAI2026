import React from 'react';

const Background: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-cyber-black">
      {/* Grid overlay */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `linear-gradient(to right, #1f2937 1px, transparent 1px), linear-gradient(to bottom, #1f2937 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          maskImage: 'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)'
        }}
      ></div>

      {/* Glowing orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-cyber-primary opacity-10 blur-[100px] rounded-full animate-pulse-fast"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-cyber-secondary opacity-10 blur-[100px] rounded-full animate-pulse-fast" style={{ animationDelay: '1s' }}></div>
      
      {/* Scanning line */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyber-primary/5 to-transparent h-[100vh] w-full animate-scan pointer-events-none" style={{ backgroundSize: '100% 3px', animation: 'scan 8s linear infinite' }}></div>
      
      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
      `}</style>
    </div>
  );
};

export default Background;