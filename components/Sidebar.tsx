import React from 'react';
import { NavLink } from 'react-router-dom';
import { Pet } from '../types';
import Select from './Select';
import Button from './Button';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  pets: Pet[];
  selectedPetId: string | undefined;
  onSelectPet: (id: string) => void;
  onAddPet: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, pets, selectedPetId, onSelectPet, onAddPet }) => {
  const sidebarClasses = `fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 text-slate-100 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-out shadow-2xl md:shadow-none border-r border-slate-800`;

  const petOptions = pets.map(pet => ({ value: pet.id, label: pet.name }));

  const navLinks = [
    { to: '/', icon: 'grid-view', emoji: '🏠', label: 'Dashboard' },
    { to: '/pet-profile', icon: 'person', emoji: '🐾', label: 'Perfil' },
    { to: '/health-vet', icon: 'medical', emoji: '🩺', label: 'Salud' },
    { to: '/nutrition', icon: 'restaurant', emoji: '🍖', label: 'Nutrición' },
    { to: '/activity', icon: 'run', emoji: '🏃', label: 'Actividad' },
    { to: '/risks', icon: 'warning', emoji: '⚠️', label: 'Riesgos' },
    { to: '/ai-assistant', icon: 'chat', emoji: '🤖', label: 'Asistente IA' },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30 md:hidden"
          onClick={onClose}
        />
      )}
      
      <div className={sidebarClasses}>
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="p-8 pb-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center text-white text-xl font-black shadow-lg shadow-violet-500/30">
                P
              </div>
              <h2 className="text-xl font-black tracking-tighter text-white">PETCARE HUB</h2>
            </div>
            
            <div className="space-y-4">
              <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700">
                <p className="text-[10px] uppercase font-bold text-slate-500 mb-2 tracking-widest">Mascota Activa</p>
                <Select
                  id="pet-selector"
                  options={petOptions}
                  value={selectedPetId || ''}
                  onChange={(e) => onSelectPet(e.target.value)}
                  className="!bg-slate-900 !border-slate-700 !text-white !mb-0"
                />
              </div>
              <Button onClick={onAddPet} variant="outline" size="sm" className="w-full !border-slate-700 !text-slate-300 hover:!bg-slate-800">
                <span>➕</span> Añadir Mascota
              </Button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 overflow-y-auto">
            <p className="px-4 text-[10px] uppercase font-bold text-slate-500 mb-4 tracking-widest">Menú Principal</p>
            <ul className="space-y-1">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                        isActive 
                        ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20' 
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                      }`
                    }
                  >
                    <span className="text-lg">{link.emoji}</span>
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer Info */}
          <div className="p-6 border-t border-slate-800">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-4 rounded-xl">
              <p className="text-xs font-bold text-slate-300">Premium Plan 👑</p>
              <p className="text-[10px] text-slate-500 mt-1">Acceso ilimitado a telemedicina</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;