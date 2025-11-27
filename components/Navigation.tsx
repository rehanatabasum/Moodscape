import React from 'react';
import { ViewMode } from '../types';
import { Home, BookOpen, PlusCircle } from 'lucide-react';

interface NavigationProps {
  currentMode: ViewMode;
  onNavigate: (mode: ViewMode) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentMode, onNavigate }) => {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
      <div className="flex items-center gap-2 bg-black/50 backdrop-blur-xl px-2 py-2 rounded-full border border-white/20 shadow-2xl">
        <NavButton 
            active={currentMode === 'input'} 
            onClick={() => onNavigate('input')}
            icon={<PlusCircle className="w-5 h-5" />}
            label="New"
        />
        {/* Only show Environment button if we are in it or have a current session (handled by parent logic usually, but here simplicity) */}
        <NavButton 
            active={currentMode === 'environment'} 
            onClick={() => onNavigate('environment')}
            icon={<Home className="w-5 h-5" />}
            label="Scape"
        />
        <NavButton 
            active={currentMode === 'journal'} 
            onClick={() => onNavigate('journal')}
            icon={<BookOpen className="w-5 h-5" />}
            label="Journal"
        />
      </div>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
            active 
            ? 'bg-white text-black font-medium' 
            : 'text-white/60 hover:text-white hover:bg-white/10'
        }`}
    >
        {icon}
        <span className={`${active ? 'block' : 'hidden md:block'}`}>{label}</span>
    </button>
);

export default Navigation;