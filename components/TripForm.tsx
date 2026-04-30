
import React, { useState, useEffect } from 'react';
import { FormData, Budget, Companion, TripType } from '../types';
import { BUDGET_OPTIONS, COMPANION_OPTIONS, LANGUAGE_OPTIONS } from '../constants';

interface TripFormProps {
  onSubmit: (formData: FormData) => void;
  isLoading: boolean;
  prefilledDestination?: string;
}

const TripForm: React.FC<TripFormProps> = ({ onSubmit, isLoading, prefilledDestination }) => {
  const [formData, setFormData] = useState<FormData>({
    departure: '',
    destination: prefilledDestination || '',
    duration: 7,
    budget: Budget.Medium,
    tripType: TripType.Solo,
    numberOfMembers: 1,
    sustainability: false,
    companions: [Companion.Adventure],
    language: 'English'
  });

  useEffect(() => {
    if (prefilledDestination) {
      setFormData(prev => ({ ...prev, destination: prefilledDestination }));
    }
  }, [prefilledDestination]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleCompanionChange = (companion: Companion) => {
    setFormData(prev => ({
      ...prev,
      companions: prev.companions.includes(companion)
        ? prev.companions.filter(c => c !== companion)
        : [...prev.companions, companion]
    }));
  };

  const handleTripTypeChange = (tripType: TripType) => {
    setFormData(prev => ({
      ...prev,
      tripType,
      numberOfMembers: getDefaultMembersForTripType(tripType)
    }));
  };

  const getDefaultMembersForTripType = (tripType: TripType): number => {
    switch (tripType) {
      case TripType.Solo: return 1;
      case TripType.Couple: return 2;
      case TripType.Family: return 4;
      case TripType.Friends: return 4;
      case TripType.Business: return 1;
      default: return 1;
    }
  };

  return (
    <div className="hyper-glass p-10 rounded-[2.5rem] border border-white/40 shadow-2xl relative overflow-hidden group">
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[80px] -mr-32 -mt-32 rounded-full group-hover:bg-emerald-500/10 transition-colors duration-1000" />

      <div className="relative z-10">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-white rounded-2xl shadow-xl flex items-center justify-center text-3xl mx-auto mb-6 transform -rotate-6 group-hover:rotate-0 transition-transform duration-500">
            🌳
          </div>
          <h2 className="text-4xl premium-heading text-gray-900 mb-4 tracking-tighter">
            Where to <span className="gradient-text italic">Next?</span>
          </h2>
          <p className="text-gray-500 font-medium">Fine-tune your next masterpiece journey.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          {/* Destination & Departure Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fadeInUp">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-800 ml-1">Departure</label>
              <input
                type="text"
                value={formData.departure}
                onChange={(e) => setFormData(prev => ({ ...prev, departure: e.target.value }))}
                className="w-full bg-white/50 border border-gray-100 px-6 py-4 rounded-2xl focus:bg-white focus:ring-4 focus:ring-emerald-50 focus:border-emerald-500 outline-none transition-all duration-300 font-medium placeholder:text-gray-300"
                placeholder="From..."
                required
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-800 ml-1">Destination</label>
              <input
                type="text"
                value={formData.destination}
                onChange={(e) => setFormData(prev => ({ ...prev, destination: e.target.value }))}
                className="w-full bg-white/50 border border-gray-100 px-6 py-4 rounded-2xl focus:bg-white focus:ring-4 focus:ring-emerald-50 focus:border-emerald-500 outline-none transition-all duration-300 font-medium placeholder:text-gray-300"
                placeholder="To..."
                required
              />
            </div>
          </div>

          {/* Trip Type Selector */}
          <div className="space-y-4 animate-fadeInUp delay-100">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-800 ml-1">Vibe & Velocity</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {Object.values(TripType).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleTripTypeChange(type)}
                  className={`py-6 px-2 rounded-2xl border transition-all duration-500 flex flex-col items-center gap-2 ${formData.tripType === type
                      ? 'bg-gray-900 border-gray-900 text-white shadow-2xl scale-[1.05]'
                      : 'bg-white/50 border-gray-100 text-gray-400 hover:border-emerald-200 hover:bg-white hover:text-emerald-600'
                    }`}
                >
                  <span className="text-xl">
                    {type === TripType.Solo && '🧘'}
                    {type === TripType.Couple && '🕯️'}
                    {type === TripType.Family && '🎒'}
                    {type === TripType.Friends && '🍻'}
                    {type === TripType.Business && '💼'}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-widest">{type}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Configuration Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fadeInUp delay-200">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-800 ml-1">Duration (Days)</label>
              <input
                type="number"
                value={formData.duration}
                min="1"
                max="30"
                onChange={(e) => setFormData(prev => ({ ...prev, duration: parseInt(e.target.value) || 1 }))}
                className="w-full bg-white/50 border border-gray-100 px-6 py-4 rounded-2xl focus:bg-white focus:ring-4 focus:ring-emerald-50 focus:border-emerald-500 outline-none transition-all duration-300 font-bold"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-800 ml-1">Travelers</label>
              <input
                type="number"
                value={formData.numberOfMembers}
                min="1"
                onChange={(e) => setFormData(prev => ({ ...prev, numberOfMembers: parseInt(e.target.value) || 1 }))}
                className="w-full bg-white/50 border border-gray-100 px-6 py-4 rounded-2xl focus:bg-white focus:ring-4 focus:ring-emerald-50 focus:border-emerald-500 outline-none transition-all duration-300 font-bold"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-800 ml-1">Budget Flow</label>
              <select
                value={formData.budget}
                onChange={(e) => setFormData(prev => ({ ...prev, budget: e.target.value as Budget }))}
                className="w-full bg-white/50 border border-gray-100 px-6 py-4 rounded-2xl focus:bg-white focus:ring-4 focus:ring-emerald-50 focus:border-emerald-500 outline-none transition-all duration-300 font-bold appearance-none cursor-pointer"
              >
                <option value={Budget.Low}>Essential ($)</option>
                <option value={Budget.Medium}>Premium ($$)</option>
                <option value={Budget.High}>Elite ($$$)</option>
              </select>
            </div>
          </div>

          {/* AI Companion Chips */}
          <div className="space-y-4 animate-fadeInUp delay-300">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-800 ml-1">AI Intelligence Layers</label>
            <div className="flex flex-wrap gap-2">
              {COMPANION_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleCompanionChange(opt.value)}
                  className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-300 flex items-center gap-2 ${formData.companions.includes(opt.value)
                      ? 'bg-emerald-100 text-emerald-800 border-2 border-emerald-300 translate-y-[-2px] shadow-lg shadow-emerald-200/50'
                      : 'bg-white border-2 border-gray-50 text-gray-400 hover:border-emerald-100'
                    }`}
                >
                  <span>{opt.label}</span>
                  {formData.companions.includes(opt.value) && <span className="animate-pulse">✨</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Sustainability Toggle */}
          <div className="animate-fadeInUp delay-400">
            <label className={`flex items-center justify-between p-5 rounded-[1.5rem] border-2 transition-all duration-500 cursor-pointer ${formData.sustainability
                ? 'bg-emerald-950 border-emerald-600 text-white'
                : 'bg-white border-gray-50 text-gray-500 hover:border-emerald-100'
              }`}>
              <div className="flex items-center gap-4">
                <span className="text-2xl">{formData.sustainability ? '🔋' : '🌱'}</span>
                <div>
                  <div className="text-xs font-black uppercase tracking-widest leading-none mb-1">Eco-Conscious Filter</div>
                  <div className="text-[10px] opacity-60">Prioritize carbon-neutral stays and green logistics</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={formData.sustainability}
                onChange={(e) => setFormData(prev => ({ ...prev, sustainability: e.target.checked }))}
                className="sr-only"
              />
              <div className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${formData.sustainability ? 'bg-emerald-500' : 'bg-gray-200'}`}>
                <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 ${formData.sustainability ? 'translate-x-6' : ''}`} />
              </div>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || !formData.destination.trim()}
            className="neon-btn w-full !py-6 !text-2xl !rounded-[2rem] disabled:grayscale disabled:opacity-50 animate-fadeInUp delay-500"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-4">
                <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                Processing Routes...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-3">
                Initialize Planning <span className="animate-float">🗺️</span>
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TripForm;
