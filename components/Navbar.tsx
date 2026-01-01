import React from 'react';

interface NavbarProps {
  onToggleSidebar: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  return (
    <nav className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 p-4 md:hidden">
      <div className="flex items-center justify-between">
        <button 
          onClick={onToggleSidebar} 
          className="p-2 rounded-xl bg-slate-100 text-slate-700 active:scale-95 transition-transform"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16"></path>
          </svg>
        </button>
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center text-white font-black text-sm">P</div>
           <h1 className="text-slate-900 text-lg font-black tracking-tighter">PetCare</h1>
        </div>
        <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border-2 border-white shadow-sm">
           <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;