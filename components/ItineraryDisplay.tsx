
import React, { useState } from 'react';
import { Itinerary, Activity } from '../types';
import { formatCurrencyDisplay, formatINR, formatUSD } from '../services/currencyService';
import { exportToPDF, exportAsHTML } from '../services/pdfExportService';
import { saveTrip } from '../services/saveLoadService';
import { saveTripToCloud, isCloudStorageAvailable } from '../services/supabaseService';
import { completeTrip } from '../services/loyaltyService';
import { sendItineraryEmail, shareItineraryWithFriend } from '../services/emailService';
import { getCurrentUser } from '../services/authService';

interface ItineraryDisplayProps {
  itinerary: Itinerary | null;
  formData?: any;
}

const ActivityTypeIcon: React.FC<{ type: Activity['type'] }> = ({ type }) => {
  const icons: Record<Activity['type'], React.ReactNode> = {
    Attraction: <span title="Attraction">🏛️</span>,
    Activity: <span title="Activity">🚶‍♂️</span>,
    Food: <span title="Food">🍴</span>,
    Accommodation: <span title="Accommodation">🏨</span>,
  };
  return icons[type] || null;
};

const ItineraryDisplay: React.FC<ItineraryDisplayProps> = ({ itinerary, formData }) => {
  const [openDay, setOpenDay] = useState<number | null>(1);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveNotes, setSaveNotes] = useState('');
  const [saveTags, setSaveTags] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveLocation, setSaveLocation] = useState<'local' | 'cloud'>('local');
  const [isCloudAvailable, setIsCloudAvailable] = useState(true);
  const [isEmailing, setIsEmailing] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  const [shareMessage, setShareMessage] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [shareStatus, setShareStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  console.log('ItineraryDisplay: Received props:', { itinerary, formData });
  console.log('ItineraryDisplay: Itinerary type:', typeof itinerary);
  console.log('ItineraryDisplay: Itinerary keys:', itinerary ? Object.keys(itinerary) : 'null');

  if (!itinerary) {
    console.log('ItineraryDisplay: Itinerary is null/undefined, returning null');
    return null;
  }

  if (!itinerary.tripTitle || !itinerary.destination || !itinerary.dailyPlans) {
    console.log('ItineraryDisplay: Missing required properties:', {
      hasTitle: !!itinerary.tripTitle,
      hasDestination: !!itinerary.destination,
      hasDailyPlans: !!itinerary.dailyPlans,
      dailyPlansLength: itinerary.dailyPlans?.length
    });
    return <div className="bg-red-100 p-4 rounded-lg">Error: Invalid itinerary data</div>;
  }

  const toggleDay = (day: number) => {
    setOpenDay(openDay === day ? null : day);
  };

  const handleSaveTrip = async () => {
    if (!formData) return;

    setIsSaving(true);
    try {
      const tags = saveTags.split(',').map(tag => tag.trim()).filter(tag => tag);

      if (saveLocation === 'cloud') {
        const savedTrip = await saveTripToCloud(itinerary, saveNotes, tags);
        if (savedTrip) {
          alert('Trip saved to cloud successfully!');
        } else {
          alert('Error saving to cloud. Please try again.');
          return;
        }
      } else {
        await saveTrip(itinerary, saveNotes, tags);
        alert('Trip saved locally successfully!');
      }

      setShowSaveModal(false);
      setSaveNotes('');
      setSaveTags('');
    } catch (error) {
      alert('Error saving trip. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCompleteTrip = () => {
    if (!formData) return;

    const updatedProfile = completeTrip(itinerary, formData);
    alert(`Trip completed! You earned ${itinerary.pointsEarned} points. Your total points: ${updatedProfile.totalPoints}`);
  };

  const handleExportPDF = () => {
    exportToPDF(itinerary);
  };

  const handleExportHTML = () => {
    exportAsHTML(itinerary);
  };

  const handleEmailTrip = async () => {
    const user = await getCurrentUser();
    const email = user?.email || prompt('Enter the email address to send the itinerary to:');
    if (!email) return;

    setIsEmailing(true);
    try {
      const result = await sendItineraryEmail(itinerary, email);
      if (result.success) {
        alert(`✅ Itinerary PDF sent to ${email}!`);
      } else {
        alert(`❌ Failed: ${result.message}`);
      }
    } catch (error) {
      alert('An error occurred while sending the email.');
    } finally {
      setIsEmailing(false);
    }
  };

  const handleShareTrip = async () => {
    if (!shareEmail) return;
    setIsSharing(true);
    setShareStatus(null);
    try {
      const user = await getCurrentUser();
      const senderName = user?.user_metadata?.display_name || user?.email || 'A fellow traveler';
      const result = await shareItineraryWithFriend(itinerary, shareEmail, senderName, shareMessage || undefined);
      if (result.success) {
        setShareStatus({ type: 'success', text: `Trip shared with ${shareEmail}!` });
        setShareEmail('');
        setShareMessage('');
        setTimeout(() => { setShowShareModal(false); setShareStatus(null); }, 2500);
      } else {
        setShareStatus({ type: 'error', text: result.message });
      }
    } catch {
      setShareStatus({ type: 'error', text: 'Something went wrong.' });
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="space-y-12 animate-fadeInUp">
      {/* Premium Header Section */}
      <div className="hyper-glass p-10 rounded-[3rem] border border-white/40 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[100px] -mr-48 -mt-48 rounded-full" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
              ✨ Adventure Blueprint
            </div>
            <h2 className="text-5xl premium-heading text-gray-900 mb-6 leading-tight tracking-tighter">
              {itinerary.tripTitle || 'Your Expedition'}
            </h2>
            <p className="text-xl text-gray-500 font-medium leading-relaxed">
              Mapped journey through <span className="text-gray-900 border-b-2 border-emerald-500/30">{itinerary.destination}</span>, curated specifically for your {formData?.tripType?.toLowerCase()} vibe.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={() => setShowSaveModal(true)} className="px-6 py-4 bg-gray-900 text-white rounded-2xl hover:bg-black transition-all duration-300 font-bold text-sm shadow-xl hover:scale-[1.02] active:scale-95">
              💾 Archive Trip
            </button>
            <button onClick={handleExportPDF} className="px-6 py-4 bg-white border border-gray-100 text-gray-900 rounded-2xl hover:border-emerald-500 transition-all duration-300 font-bold text-sm shadow-md hover:scale-[1.02] active:scale-95">
              📄 Dossier (PDF)
            </button>
            <button
              onClick={handleEmailTrip}
              disabled={isEmailing}
              className="px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-bold text-sm shadow-xl hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isEmailing ? '📧 Sending...' : '📧 Email PDF'}
            </button>
            <button
              onClick={() => setShowShareModal(true)}
              className="px-6 py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-2xl hover:from-purple-700 hover:to-violet-700 transition-all duration-300 font-bold text-sm shadow-xl hover:scale-[1.02] active:scale-95"
            >
              🔗 Share Trip
            </button>
            <button onClick={handleCompleteTrip} className="neon-btn !px-8 !py-4 !rounded-2xl !text-sm">
              Initialize Completion 🚀
            </button>
          </div>
        </div>

        {/* Dynamic Metric Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 relative z-10">
          {[
            { label: 'Timeline', value: `${itinerary.duration} Days`, icon: '📅', color: 'bg-blue-50 text-blue-700' },
            { label: 'Estimated Flux', value: formatCurrencyDisplay(itinerary.totalEstimatedCost, itinerary.totalEstimatedCostINR || 0), icon: '💰', color: 'bg-emerald-50 text-emerald-700' },
            { label: 'Burn Rate', value: formatCurrencyDisplay(itinerary.dailyAverageCost || 0, itinerary.dailyAverageCostINR || 0), icon: '⚡', color: 'bg-purple-50 text-purple-700' },
            { label: 'Exp Points', value: `+${itinerary.pointsEarned}`, icon: '💎', color: 'bg-orange-50 text-orange-700' },
          ].map((metric, i) => (
            <div key={i} className="bg-white/40 backdrop-blur-md border border-white/60 p-5 rounded-[2rem] hover:bg-white/60 transition-colors duration-500">
              <div className="flex items-center gap-3 mb-3">
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm ${metric.color}`}>
                  {metric.icon}
                </span>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{metric.label}</span>
              </div>
              <div className="text-xl font-black text-gray-900 tracking-tight">{metric.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Vertical Timeline Itinerary */}
      <div className="relative pl-8 md:pl-12 space-y-16">
        {/* Continuous Timeline Line */}
        <div className="absolute left-[15px] md:left-[23px] top-4 bottom-4 w-[2px] bg-gradient-to-b from-emerald-500/50 via-gray-200 to-transparent" />

        {itinerary.dailyPlans.map((dayPlan, idx) => (
          <div key={dayPlan.day} className="relative group">
            {/* Timeline Node */}
            <div className={`absolute left-[-25px] md:left-[-33px] top-0 w-4 h-4 rounded-full border-4 border-white shadow-lg transition-all duration-500 z-20 ${openDay === dayPlan.day ? 'bg-emerald-500 scale-150 shadow-emerald-200' : 'bg-gray-300'
              }`} />

            <div className={`transition-all duration-700 ${openDay === dayPlan.day ? 'scale-100 opacity-100' : 'scale-[0.98] opacity-90'}`}>
              <button
                onClick={() => toggleDay(dayPlan.day)}
                className="w-full text-left bg-white border border-gray-100 rounded-[2.5rem] p-8 md:p-10 shadow-sm hover:shadow-2xl hover:border-emerald-100 transition-all duration-500 relative overflow-hidden group"
              >
                {/* Day Badge */}
                <div className="absolute top-0 right-0 px-8 py-3 bg-gray-900 text-white rounded-bl-[2rem] text-[10px] font-black uppercase tracking-[0.3em]">
                  Day {dayPlan.day.toString().padStart(2, '0')}
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                  <div>
                    <h3 className="text-3xl font-black text-gray-900 mb-2 tracking-tighter">
                      {dayPlan.title}
                    </h3>
                    <p className="text-gray-500 font-medium max-w-2xl line-clamp-2 md:line-clamp-none">
                      {dayPlan.summary}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-full border border-emerald-100">
                    <span className="text-xs">💰</span>
                    <span className="text-xs font-bold text-emerald-800">
                      {formatCurrencyDisplay(dayPlan.estimatedDailyCost, dayPlan.estimatedDailyCostINR || 0)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full border border-gray-100">
                    <span className="text-xs">🎯</span>
                    <span className="text-xs font-bold text-gray-600">
                      {dayPlan.activities.length} Waypoints
                    </span>
                  </div>
                  <div className={`ml-auto w-10 h-10 rounded-full flex items-center justify-center transition-transform duration-500 ${openDay === dayPlan.day ? 'rotate-180 bg-emerald-500 text-white' : 'bg-gray-50 text-gray-400'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </button>

              {/* Expanded Activities */}
              {openDay === dayPlan.day && (
                <div className="mt-6 ml-4 md:ml-8 space-y-4 animate-fadeIn">
                  {dayPlan.activities.map((activity, aIdx) => (
                    <div key={aIdx} className="hyper-glass p-6 md:p-8 rounded-[2rem] border border-white/60 shadow-lg flex flex-col md:flex-row gap-6 hover:translate-x-2 transition-transform duration-300">
                      <div className="w-14 h-14 bg-white rounded-2xl shadow-xl flex items-center justify-center text-2xl shrink-0">
                        <ActivityTypeIcon type={activity.type} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-xl font-bold text-gray-900 tracking-tight">{activity.name}</h4>
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                            {formatCurrencyDisplay(activity.estimatedCost || 0, activity.estimatedCostINR || 0)}
                          </span>
                        </div>
                        <p className="text-gray-500 text-sm leading-relaxed mb-4">
                          {activity.description}
                        </p>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-black uppercase tracking-widest bg-gray-100 text-gray-500 px-3 py-1 rounded-lg">
                            {activity.type}
                          </span>
                          {activity.location && (
                            <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                              📍 {activity.location.address}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Save Trip Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Save Your Trip</h3>

            {/* Storage Location Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Save Location
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setSaveLocation('local')}
                  className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${saveLocation === 'local'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                  💾 Local Storage
                </button>
                <button
                  onClick={() => setSaveLocation('cloud')}
                  className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${saveLocation === 'cloud'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                  ☁️ Cloud Storage
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {saveLocation === 'local'
                  ? 'Saved on this device only'
                  : 'Saved in the cloud - accessible from anywhere'
                }
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (optional)
              </label>
              <textarea
                value={saveNotes}
                onChange={(e) => setSaveNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Add any notes about this trip..."
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={saveTags}
                onChange={(e) => setSaveTags(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., family, adventure, summer"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSaveModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveTrip}
                disabled={isSaving}
                className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 disabled:bg-emerald-300"
              >
                {isSaving ? 'Saving...' : `Save to ${saveLocation === 'local' ? 'Local' : 'Cloud'}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Trip Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeInUp">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full mx-4 border border-purple-100">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-violet-600 shadow-lg shadow-purple-500/20 mb-4 text-3xl">
                🔗
              </div>
              <h3 className="text-2xl font-extrabold text-gray-900">Share with a Friend</h3>
              <p className="text-gray-500 text-sm mt-1">Send the itinerary PDF to anyone!</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Friend's Email *</label>
                <input
                  type="email"
                  required
                  value={shareEmail}
                  onChange={(e) => setShareEmail(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="friend@example.com"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Personal Message (Optional)</label>
                <textarea
                  value={shareMessage}
                  onChange={(e) => setShareMessage(e.target.value)}
                  rows={3}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                  placeholder="Hey! Check out this amazing trip plan..."
                />
              </div>

              {shareStatus && (
                <div className={`px-4 py-3 rounded-xl text-sm font-medium ${shareStatus.type === 'success'
                    ? 'bg-green-50 border border-green-200 text-green-700'
                    : 'bg-red-50 border border-red-200 text-red-700'
                  }`}>
                  {shareStatus.type === 'success' ? '✅' : '❌'} {shareStatus.text}
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowShareModal(false); setShareStatus(null); setShareEmail(''); setShareMessage(''); }}
                className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleShareTrip}
                disabled={isSharing || !shareEmail}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl hover:from-purple-700 hover:to-violet-700 font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20"
              >
                {isSharing ? '🔄 Sending...' : '🚀 Share Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItineraryDisplay;
