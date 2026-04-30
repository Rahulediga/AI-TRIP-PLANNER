
import React, { useState, useEffect } from 'react';

interface HeaderProps {
  showNav?: boolean;
  onNavigate?: (section: string) => void;
}

const Header: React.FC<HeaderProps> = ({ showNav = true, onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-6xl">
      <div
        className={`hyper-glass py-3 px-6 rounded-full flex items-center justify-between transition-all duration-500 border border-white/40 shadow-[0_8px_32px_rgba(0,0,0,0.1)] ${scrolled ? 'py-2 px-8 scale-[0.98]' : 'py-4 px-6'
          }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 group cursor-pointer" onClick={() => onNavigate?.('home')}>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-lg shadow-lg shadow-emerald-500/20 group-hover:rotate-[360deg] transition-all duration-700">
            🌿
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-black tracking-tight text-gray-900 leading-none">
              AI-TRIP
            </h1>
            <p className="text-[8px] text-emerald-600 font-bold tracking-[0.2em] uppercase">
              Premium Planner
            </p>
          </div>
        </div>

        {/* Navigation */}
        {showNav && (
          <nav className="hidden md:flex items-center gap-2">
            {[
              { label: 'Destinations', section: 'destinations' },
              { label: 'Map', section: 'map' },
              { label: 'Itinerary', section: 'itinerary' },
            ].map(item => (
              <button
                key={item.section}
                onClick={() => onNavigate?.(item.section)}
                className="px-4 py-1.5 rounded-full text-xs font-bold text-gray-600 hover:text-emerald-600 hover:bg-emerald-50/50 transition-all duration-300"
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}

        {/* Right side */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate?.('plan')}
            className="neon-btn !py-2 !px-6 !text-xs !rounded-full"
          >
            Start Planning
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
