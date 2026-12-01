import React, { useEffect, useState } from 'react';
import { CloudSun, Droplet, MapPin, Navigation, Wind } from 'lucide-react';
import { AdvisoryItem, Language, Order } from '../types/agrirent';
import { TRANSLATIONS } from '../data/i18n';
import { NavTab } from './Sidebar';
import { fetchLiveWeather, GeoLocation, LiveWeather, locateMeByIp } from '../services/weatherGeo';

interface FarmerDashboardProps {
  orders: Order[];
  advisories: AdvisoryItem[];
  lang: Language;
  onNavigate: (tab: NavTab) => void;
}

export const FarmerDashboard: React.FC<FarmerDashboardProps> = ({
  orders,
  advisories,
  lang,
  onNavigate,
}) => {
  const t = TRANSLATIONS[lang];
  const [weather, setWeather] = useState<LiveWeather | null>(null);
  const [geo, setGeo] = useState<GeoLocation | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const loadWeather = async (query: string) => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const data = await fetchLiveWeather(query);
      setWeather(data);
    } catch (err) {
      setWeatherError(err instanceof Error ? err.message : 'Weather unavailable');
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleLocateMe = async () => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const loc = await locateMeByIp();
      setGeo(loc);
      const q = loc.city || `${loc.latitude},${loc.longitude}`;
      const w = await fetchLiveWeather(q);
      setWeather(w);
    } catch (err) {
      setWeatherError(err instanceof Error ? err.message : 'Unable to locate');
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    void loadWeather('New Delhi');
  }, []);

  const activeOrders = orders.filter((o) => o.status !== 'CANCELLED' && o.status !== 'CLOSED');
  const totalAcres = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((acc, o) => acc + o.landSizeAcres, 0);
  const totalSpend = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((acc, o) => acc + o.price, 0);
  const completedCount = orders.filter(
    (o) => o.status === 'COMPLETED' || o.status === 'CLOSED'
  ).length;

  const spraySafe = weather ? weather.windSpeedKmh <= 15 && weather.precipMm === 0 : null;

  return (
    <div className="space-y-6">
      {/* Row 1: Relevant Farmer KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => onNavigate('catalog')}
          className="text-left rounded-xl bg-[#FFFFFF] border border-[#E6E6DF] hover:border-[#C9CEC2] p-5 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <span className="text-xs font-medium text-[#70756D]">Booked area</span>
          <div>
            <div className="text-2xl font-semibold text-[#1A211C] tabular-nums tracking-tight">
              {totalAcres} Acres
            </div>
            <div className="text-xs text-[#70756D] mt-1">Across {orders.length} bookings</div>
          </div>
        </button>

        <button
          onClick={() => onNavigate('orders')}
          className="text-left rounded-xl bg-[#FFFFFF] border border-[#E6E6DF] hover:border-[#C9CEC2] p-5 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <span className="text-xs font-medium text-[#70756D]">{t.totalCrop}</span>
          <div>
            <div className="text-2xl font-semibold text-[#1A211C] tabular-nums tracking-tight">
              {activeOrders.length}
            </div>
            <div className="text-xs text-[#70756D] mt-1">Live database orders</div>
          </div>
        </button>

        <button
          onClick={() => onNavigate('orders')}
          className="text-left rounded-xl bg-[#FFFFFF] border border-[#E6E6DF] hover:border-[#C9CEC2] p-5 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <span className="text-xs font-medium text-[#70756D]">Completed jobs</span>
          <div>
            <div className="text-2xl font-semibold text-[#1A211C] tabular-nums tracking-tight">
              {completedCount}
            </div>
            <div className="text-xs text-[#2E5E35] mt-1">Verified completions</div>
          </div>
        </button>

        <button
          onClick={() => onNavigate('orders')}
          className="text-left rounded-xl bg-[#FFFFFF] border border-[#E6E6DF] hover:border-[#C9CEC2] p-5 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <span className="text-xs font-medium text-[#70756D]">{t.totalRevenue}</span>
          <div>
            <div className="text-2xl font-semibold text-[#1A211C] tabular-nums tracking-tight">
              ₹{totalSpend.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-[#70756D] mt-1">Estimated order total</div>
          </div>
        </button>
      </div>

      {/* Row 2: Live Weather & IPstack Locate Me */}
      <div className="bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-[#2E5E35]" strokeWidth={1.5} />
            <h2 className="text-sm font-semibold text-[#1A211C]">Live field weather</h2>
            {weather && (
              <span className="text-xs text-[#70756D] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} />
                {weather.locationName}
                {weather.region ? `, ${weather.region}` : ''}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => void handleLocateMe()}
              disabled={weatherLoading}
              className="h-8 px-3 rounded-lg bg-[#2E5E35] hover:bg-[#254D2B] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Navigation className="w-3.5 h-3.5" strokeWidth={1.5} />
              {weatherLoading ? 'Locating...' : 'Locate me'}
            </button>
            <button
              onClick={() => onNavigate('advisory')}
              className="h-8 px-3 rounded-lg bg-[#F7F7F4] hover:bg-[#ECECE6] border border-[#E6E6DF] text-xs font-medium text-[#1A211C] cursor-pointer"
            >
              Full forecast
            </button>
          </div>
        </div>

        {weatherError && (
          <div className="text-xs text-[#8C3A32] bg-[#F9EFEF] border border-[#EAD4D2] rounded-lg px-3 py-2">
            {weatherError}
          </div>
        )}

        {weather && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
            <div className="p-3 rounded-lg bg-[#F7F7F4] border border-[#E6E6DF]">
              <div className="text-[11px] text-[#70756D]">Temperature</div>
              <div className="text-xl font-semibold text-[#1A211C] tabular-nums mt-0.5">
                {weather.temperature}°C
              </div>
              <div className="text-xs text-[#555C53] mt-0.5">{weather.description}</div>
            </div>

            <div className="p-3 rounded-lg bg-[#F7F7F4] border border-[#E6E6DF]">
              <div className="text-[11px] text-[#70756D] flex items-center gap-1">
                <Wind className="w-3.5 h-3.5" strokeWidth={1.5} /> Wind speed
              </div>
              <div className="text-xl font-semibold text-[#1A211C] tabular-nums mt-0.5">
                {weather.windSpeedKmh} km/h
              </div>
              <div className="text-xs text-[#555C53] mt-0.5">Direction {weather.windDir}</div>
            </div>

            <div className="p-3 rounded-lg bg-[#F7F7F4] border border-[#E6E6DF]">
              <div className="text-[11px] text-[#70756D] flex items-center gap-1">
                <Droplet className="w-3.5 h-3.5" strokeWidth={1.5} /> Humidity
              </div>
              <div className="text-xl font-semibold text-[#1A211C] tabular-nums mt-0.5">
                {weather.humidity}%
              </div>
              <div className="text-xs text-[#555C53] mt-0.5">Cloud cover {weather.cloudcover}%</div>
            </div>

            <div className="p-3 rounded-lg bg-[#F7F7F4] border border-[#E6E6DF]">
              <div className="text-[11px] text-[#70756D]">Drone spray window</div>
              <div
                className={`text-sm font-semibold mt-1 ${
                  spraySafe ? 'text-[#2E5E35]' : 'text-[#8A5D19]'
                }`}
              >
                {spraySafe ? 'Suitable for spraying' : 'High wind / rain caution'}
              </div>
              {geo && (
                <div className="font-mono text-[11px] text-[#70756D] mt-1">
                  PIN {geo.zip || 'N/A'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Row 3: Live Scheduled Jobs + Live Advisories */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#1A211C]">{t.tasks}</h2>
            <button
              onClick={() => onNavigate('catalog')}
              className="text-xs font-medium text-[#2E5E35] hover:underline cursor-pointer"
            >
              Book service
            </button>
          </div>
          {orders.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#70756D]">
              No bookings in database yet. Open Book equipment to schedule a job.
            </div>
          ) : (
            <div className="divide-y divide-[#ECECE6]">
              {orders.slice(0, 5).map((o) => (
                <button
                  key={o.id}
                  onClick={() => onNavigate('orders')}
                  className="w-full text-left py-2.5 first:pt-1 last:pb-0 hover:bg-[#F7F7F4] rounded-lg px-2 -mx-2 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#1A211C] truncate">
                      {o.productName}
                    </span>
                    <span className="font-mono text-[11px] text-[#555C53] shrink-0">
                      {o.id}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#70756D] mt-1 tabular-nums">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2E5E35]" />
                      {o.landSizeAcres} acres • {o.status.toLowerCase().replace('_', ' ')}
                    </span>
                    <span>{o.scheduledDate}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#1A211C]">Advisory feed</h2>
            <button
              onClick={() => onNavigate('advisory')}
              className="text-xs font-medium text-[#2E5E35] hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          {advisories.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#70756D]">
              No advisory articles in database yet.
            </div>
          ) : (
            <div className="divide-y divide-[#ECECE6]">
              {advisories.slice(0, 5).map((adv) => (
                <div key={adv.id} className="py-2.5 first:pt-1 last:pb-0 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#1A211C]">{adv.title}</span>
                    <span className="font-mono text-[11px] text-[#70756D]">{adv.date}</span>
                  </div>
                  <p className="text-[#555C53] mt-0.5 line-clamp-2">{adv.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
