import React, { useState } from 'react';

interface BookingRecommendationsProps {
  bookingData: any;
  formData: any;
}

const BookingRecommendations: React.FC<BookingRecommendationsProps> = ({ bookingData, formData }) => {
  const [activeTab, setActiveTab] = useState<'hotels' | 'flights' | 'transportation' | 'activities'>('hotels');

  const getTabButtonClass = (tab: string) => {
    const isActive = activeTab === tab;
    return `px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all duration-500 flex items-center gap-2 ${isActive
      ? 'bg-gray-900 text-white shadow-2xl scale-110 z-10'
      : 'bg-white/50 text-gray-400 hover:text-emerald-600 hover:bg-white hover:shadow-lg'
      }`;
  };

  const renderHotels = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fadeIn">
      {bookingData.hotels?.map((hotel: any, index: number) => (
        <div key={index} className="hyper-glass group rounded-[2.5rem] border border-white/40 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
          {/* Cover Image Placeholder */}
          <div className="h-48 bg-gray-100 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
            <img
              src={`https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80&sig=${index}`}
              alt={hotel.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
            <div className="absolute top-4 right-4 z-20 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full border border-white/30 text-white text-[10px] font-black uppercase tracking-widest">
              Available Now
            </div>
          </div>

          <div className="p-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="text-2xl font-black text-gray-900 tracking-tighter mb-1">{hotel.name}</h4>
                <p className="text-xs font-bold text-emerald-600 tracking-tight flex items-center gap-1">📍 {hotel.location}</p>
              </div>
              <div className="text-right">
                <div className="text-xl font-black text-gray-900">{hotel.priceRange}</div>
                <div className="flex items-center gap-0.5 mt-1 justify-end">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className={`text-xs ${i < hotel.rating ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
                  ))}
                </div>
              </div>
            </div>

            <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-2">{hotel.description}</p>

            <div className="flex flex-wrap gap-2 mb-8">
              {hotel.amenities?.map((amenity: string, i: number) => (
                <span key={i} className="px-3 py-1 bg-gray-50 border border-gray-100 text-gray-400 text-[10px] font-black uppercase tracking-widest rounded-lg">
                  {amenity}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-gray-100">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-gray-300 mb-1">Partner</div>
                <div className="text-xs font-bold text-gray-900">{hotel.bookingUrl}</div>
              </div>
              <button className="px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all duration-300 font-bold text-xs">
                Reserve Key 🔑
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderFlights = () => (
    <div className="space-y-6 animate-fadeIn">
      {bookingData.flights?.map((flight: any, index: number) => (
        <div key={index} className="hyper-glass p-8 rounded-[2.5rem] border border-white/40 flex flex-col md:flex-row gap-8 items-center group hover:shadow-2xl transition-all duration-500">
          <div className="flex-1 w-full">
            <div className="flex items-center justify-between mb-8">
              <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center text-xl">✈️</div>
              <div className="text-right">
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1">Estimated Flux</div>
                <div className="text-3xl font-black text-gray-900 tracking-tighter">{flight.priceRange}</div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 mb-8">
              <div className="text-center">
                <div className="text-2xl font-black text-gray-900">{formData.departure.split(',')[0]}</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">Origin</div>
              </div>
              <div className="flex-1 flex flex-col items-center gap-2 px-8">
                <div className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">{flight.duration}</div>
                <div className="w-full h-[1px] bg-gray-100 relative">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-emerald-500 shadow-lg shadow-emerald-200" />
                </div>
                <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest animate-pulse">Non-Stop</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black text-gray-900">{formData.destination.split(',')[0]}</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">Arrival</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-2xl">
                <div className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Tactical Insights</div>
                <ul className="space-y-1">
                  {flight.bookingTips?.slice(0, 2).map((tip: string, i: number) => (
                    <li key={i} className="text-[10px] font-bold text-gray-600 flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-emerald-400" /> {tip}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-4 bg-emerald-50/50 rounded-2xl flex flex-col justify-center">
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1">Top Carrier</div>
                <div className="text-xs font-black text-emerald-800">{flight.airlines?.[0]}</div>
              </div>
            </div>
          </div>
          <div className="shrink-0 flex flex-col gap-3 w-full md:w-auto">
            <button className="neon-btn !py-4 !px-8 !text-xs !rounded-2xl">Execute Search</button>
            <button className="px-8 py-4 border border-gray-100 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-colors">Alert Protocol</button>
          </div>
        </div>
      ))}
    </div>
  );

  const renderTransportation = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
      {bookingData.transportation?.map((transport: any, index: number) => (
        <div key={index} className="hyper-glass p-8 rounded-[2rem] border border-white/40 hover:shadow-2xl transition-all duration-500 text-center">
          <div className="text-4xl mb-6">{transport.type === 'Train' ? '🚄' : transport.type === 'Bus' ? '🚌' : transport.type === 'Car Rental' ? '🚗' : '🚕'}</div>
          <h4 className="text-xl font-black text-gray-900 tracking-tighter mb-2">{transport.type}</h4>
          <p className="text-xs font-bold text-gray-400 mb-6">{transport.route}</p>

          <div className="flex flex-col gap-2 mb-8">
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
              <span className="text-gray-300">Flux</span>
              <span className="text-emerald-600">{transport.cost}</span>
            </div>
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
              <span className="text-gray-300">Tempo</span>
              <span className="text-gray-900">{transport.duration}</span>
            </div>
          </div>

          <button className="w-full py-4 bg-gray-50 hover:bg-emerald-50 text-gray-900 hover:text-emerald-700 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 border border-transparent hover:border-emerald-100">
            Procure Ticket
          </button>
        </div>
      ))}
    </div>
  );

  const renderActivities = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fadeIn">
      {bookingData.activities?.map((activity: any, index: number) => (
        <div key={index} className="hyper-glass p-8 rounded-[2.5rem] border border-white/40 flex gap-8 items-start group hover:shadow-2xl transition-all duration-500">
          <div className="w-20 h-20 shrink-0 bg-white rounded-3xl shadow-xl flex items-center justify-center text-3xl transform group-hover:rotate-12 transition-transform duration-500">
            {activity.type === 'Tour' ? '🚶‍♂️' : activity.type === 'Museum' ? '🏛️' : '🎭'}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-2xl font-black text-gray-900 tracking-tight">{activity.name}</h4>
              <div className="text-lg font-black text-emerald-600">{activity.price}</div>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-2">{activity.description}</p>
            <div className="flex items-center gap-4 mb-8">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{activity.duration}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{activity.type}</span>
              </div>
            </div>
            <button className="w-full py-4 bg-gray-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all">Enroll Expedition</button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-12 animate-fadeInUp">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h2 className="text-4xl premium-heading text-gray-900 tracking-tighter mb-2">
            Logistics <span className="gradient-text italic">& Bookings</span>
          </h2>
          <p className="text-gray-500 font-medium tracking-tight">Optimized transit and dwelling protocols for your next jump.</p>
        </div>

        {/* Premium Tabs */}
        <div className="flex flex-wrap items-center bg-gray-100/50 p-2 rounded-[2rem] gap-2 border border-gray-100">
          <button onClick={() => setActiveTab('hotels')} className={getTabButtonClass('hotels')}>Hotels</button>
          <button onClick={() => setActiveTab('flights')} className={getTabButtonClass('flights')}>Flights</button>
          <button onClick={() => setActiveTab('transportation')} className={getTabButtonClass('transportation')}>Transit</button>
          <button onClick={() => setActiveTab('activities')} className={getTabButtonClass('activities')}>Exp</button>
        </div>
      </div>

      <div className="min-h-[500px]">
        {activeTab === 'hotels' && renderHotels()}
        {activeTab === 'flights' && renderFlights()}
        {activeTab === 'transportation' && renderTransportation()}
        {activeTab === 'activities' && renderActivities()}
      </div>
    </div>
  );
};

export default BookingRecommendations;
