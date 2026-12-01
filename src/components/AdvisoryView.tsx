import React, { useEffect, useState } from 'react';
import { CloudSun, Droplet, MapPin, Navigation, Search, Wind } from 'lucide-react';
import { AdvisoryItem } from '../types/agrirent';
import { fetchLiveWeather, GeoLocation, LiveWeather, locateMeByIp } from '../services/weatherGeo';

interface AdvisoryViewProps {
  advisories: AdvisoryItem[];
}

export const AdvisoryView: React.FC<AdvisoryViewProps> = ({ advisories }) => {
  const [query, setQuery] = useState('New Delhi');
  const [weather, setWeather] = useState<LiveWeather | null>(null);
  const [geo, setGeo] = useState<GeoLocation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadWeather = async (target: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLiveWeather(target);
      setWeather(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch weather');
    } finally {
      setLoading(false);
    }
  };

  const handleLocateMe = async () => {
    setLoading(true);
    setError(null);
    try {
      const loc = await locateMeByIp();
      setGeo(loc);
      const q = loc.city || `${loc.latitude},${loc.longitude}`;
      setQuery(q);
      const w = await fetchLiveWeather(q);
      setWeather(w);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to detect IP location');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWeather('New Delhi');
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-[#1A211C]">Weather &amp; crop advisory</h1>
          <p className="text-xs text-[#555C53]">
            Real-time Weatherstack conditions, IPstack geolocation, and database agronomy articles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 h-9 text-xs">
            <Search className="w-3.5 h-3.5 text-[#70756D] mr-2" strokeWidth={1.5} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void loadWeather(query)}
              placeholder="City or lat,lon"
              className="w-36 bg-transparent text-[#1A211C] focus:outline-none"
            />
          </div>
          <button
            onClick={() => void loadWeather(query)}
            disabled={loading}
            className="h-9 px-3 rounded-lg bg-[#FFFFFF] hover:bg-[#F0F0EB] border border-[#E6E6DF] text-xs font-medium text-[#1A211C] cursor-pointer"
          >
            Check weather
          </button>
          <button
            onClick={() => void handleLocateMe()}
            disabled={loading}
            className="h-9 px-3 rounded-lg bg-[#2E5E35] hover:bg-[#254D2B] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Navigation className="w-3.5 h-3.5" strokeWidth={1.5} />
            {loading ? 'Locating...' : 'Locate me'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-[#F9EFEF] border border-[#EAD4D2] rounded-xl p-3 text-xs text-[#8C3A32]">
          {error}
        </div>
      )}

      {weather && (
        <div className="bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              {weather.iconUrl ? (
                <img src={weather.iconUrl} alt={weather.description} className="w-8 h-8 rounded-lg" />
              ) : (
                <CloudSun className="w-5 h-5 text-[#2E5E35]" strokeWidth={1.5} />
              )}
              <div>
                <div className="text-sm font-semibold text-[#1A211C]">
                  {weather.locationName}
                  {weather.region ? `, ${weather.region}` : ''}{' '}
                  {weather.country ? `(${weather.country})` : ''}
                </div>
                <div className="text-xs text-[#70756D]">
                  {weather.description} • Observed {weather.observationTime || 'now'}
                </div>
              </div>
            </div>

            {geo && (
              <div className="font-mono text-xs text-[#555C53] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#2E5E35]" strokeWidth={1.5} />
                IP {geo.ip} • {geo.city} {geo.zip ? `(${geo.zip})` : ''} • {geo.latitude.toFixed(2)},{' '}
                {geo.longitude.toFixed(2)}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#F7F7F4] border border-[#E6E6DF]">
              <div className="text-[#70756D]">Temperature</div>
              <div className="text-lg font-semibold text-[#1A211C] tabular-nums mt-0.5">
                {weather.temperature}°C (feels {weather.feelslike}°C)
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#F7F7F4] border border-[#E6E6DF]">
              <div className="text-[#70756D] flex items-center gap-1">
                <Wind className="w-3.5 h-3.5" strokeWidth={1.5} /> Wind
              </div>
              <div className="text-lg font-semibold text-[#1A211C] tabular-nums mt-0.5">
                {weather.windSpeedKmh} km/h {weather.windDir}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#F7F7F4] border border-[#E6E6DF]">
              <div className="text-[#70756D] flex items-center gap-1">
                <Droplet className="w-3.5 h-3.5" strokeWidth={1.5} /> Humidity
              </div>
              <div className="text-lg font-semibold text-[#1A211C] tabular-nums mt-0.5">
                {weather.humidity}% • Precip {weather.precipMm} mm
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#F7F7F4] border border-[#E6E6DF]">
              <div className="text-[#70756D]">Field advisory</div>
              <div
                className={`text-sm font-semibold mt-1 ${
                  weather.windSpeedKmh <= 15 && weather.precipMm === 0
                    ? 'text-[#2E5E35]'
                    : 'text-[#8A5D19]'
                }`}
              >
                {weather.windSpeedKmh <= 15 && weather.precipMm === 0
                  ? 'Clear for drone spraying'
                  : 'Delay spraying due to wind/rain'}
              </div>
            </div>
          </div>
        </div>
      )}

      {advisories.length === 0 ? (
        <div className="bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-8 text-center text-xs text-[#70756D]">
          No advisory articles stored in database yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {advisories.map((adv) => (
            <div key={adv.id} className="rounded-xl border border-[#E6E6DF] bg-[#FFFFFF] p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#70756D]">
                <span>{adv.type.replace('_', ' ')}</span>
                <span className="font-mono">{adv.date}</span>
              </div>
              <h3 className="text-sm font-semibold text-[#1A211C]">{adv.title}</h3>
              <p className="text-xs text-[#555C53] leading-relaxed">{adv.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
