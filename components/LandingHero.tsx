
import React, { useState, useEffect } from 'react';

interface LandingHeroProps {
  onStartPlanning: () => void;
}

const DESTINATIONS = ['Tokyo', 'Paris', 'Bali', 'New York', 'Santorini', 'Dubai', 'Kyoto', 'Barcelona'];

const LandingHero: React.FC<LandingHeroProps> = ({ onStartPlanning }) => {
  const [currentDestIndex, setCurrentDestIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [tripCount, setTripCount] = useState(0);

  useEffect(() => {
    setIsVisible(true);
    const target = 15420; // Updated target
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        setTripCount(target);
        clearInterval(timer);
      } else {
        setTripCount(Math.floor(current));
      }
    }, 16);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDestIndex(prev => (prev + 1) % DESTINATIONS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#fafafa]">
      {/* Premium Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 via-white to-green-50/50 animate-gradientShift" />

      {/* Floating Glass Shards (Decorative) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[15%] left-[10%] w-32 h-32 hyper-glass rounded-3xl rotate-12 animate-floatSlow opacity-40" />
        <div className="absolute top-[60%] right-[12%] w-48 h-48 hyper-glass rounded-[3rem] -rotate-12 animate-float opacity-30" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-[10%] left-[20%] w-24 h-24 hyper-glass rounded-2xl rotate-45 animate-floatSlow opacity-20" style={{ animationDelay: '1s' }} />
      </div>

      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: 'radial-gradient(circle, #10b981 1.5px, transparent 1.5px)',
        backgroundSize: '32px 32px'
      }} />

      <div className={`relative z-10 text-center px-6 max-w-6xl mx-auto transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        {/* Elite Badge */}
        <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full hyper-glass border border-emerald-100 shadow-xl mb-12 animate-fadeInDown">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-800">Next-Gen AI Itineraries</span>
        </div>

        {/* Epic Title */}
        <h1 className="text-6xl md:text-8xl lg:text-9xl premium-heading text-gray-900 mb-8 leading-[0.95] tracking-tighter">
          Explore the
          <br />
          <span className="relative inline-block mt-4">
            Unseen in{' '}
            <span className="relative inline-block px-4">
              <span
                key={currentDestIndex}
                className="gradient-text animate-fadeInUp inline-block italic"
                style={{ animationDuration: '0.6s' }}
              >
                {DESTINATIONS[currentDestIndex]}
              </span>
              <div className="absolute -bottom-1 left-0 right-0 h-2 bg-emerald-500/20 blur-sm rounded-full" />
            </span>
          </span>
        </h1>

        <p className="text-xl md:text-2xl text-gray-500/80 max-w-3xl mx-auto mb-14 leading-relaxed font-medium">
          The only AI travel companion that thinks like a local.
          Get hyper-personalized, eco-conscious routes in under 10 seconds.
        </p>

        {/* Premium CTAs */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center mb-24">
          <button
            onClick={onStartPlanning}
            className="neon-btn group !px-10 !py-5 !text-xl !rounded-[2rem]"
          >
            <span className="relative z-10 flex items-center justify-center gap-3">
              Craft My Journey 🌿
            </span>
          </button>
          <button
            onClick={() => document.getElementById('explore-map')?.scrollIntoView({ behavior: 'smooth' })}
            className="px-10 py-5 hyper-glass !bg-white/40 border-2 border-transparent hover:border-emerald-200 text-gray-800 rounded-[2rem] font-bold text-xl transition-all duration-300 hover:shadow-2xl hover:bg-white"
          >
            See Map
          </button>
        </div>

        {/* Stats Section with Glass Effects */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
          {[
            { icon: '✨', value: tripCount.toLocaleString() + '+', label: 'AI Routes' },
            { icon: '🌏', value: '180+', label: 'Countries' },
            { icon: '💎', value: '4.98', label: 'User Satisfaction' },
            { icon: '🛰️', value: 'v2.5', label: 'Gemini Engine' },
          ].map((stat, i) => (
            <div
              key={i}
              className="glass-card !p-5 text-center animate-fadeInUp"
              style={{ animationDelay: `${400 + i * 100}ms` }}
            >
              <div className="text-3xl mb-2">{stat.icon}</div>
              <div className="text-2xl font-black text-gray-900 leading-tight">{stat.value}</div>
              <div className="text-[10px] text-emerald-700 font-bold uppercase tracking-widest">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Modern Scroll Indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 opacity-40">
        <div className="w-[1px] h-12 bg-gradient-to-b from-gray-300 to-transparent" />
        <span className="text-[9px] font-black uppercase tracking-[0.5em] text-gray-400 rotate-90 origin-left ml-2 translate-y-6">Discovery</span>
      </div>
    </section>
  );
};

export default LandingHero;
