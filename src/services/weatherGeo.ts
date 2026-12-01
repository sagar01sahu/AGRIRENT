const WEATHERSTACK_KEY = '';
const IPSTACK_KEY = '';

export interface LiveWeather {
  locationName: string;
  region: string;
  country: string;
  temperature: number;
  feelslike: number;
  humidity: number;
  windSpeedKmh: number;
  windDir: string;
  cloudcover: number;
  precipMm: number;
  description: string;
  iconUrl?: string;
  observationTime: string;
}

export interface GeoLocation {
  ip: string;
  city: string;
  regionName: string;
  countryName: string;
  zip: string;
  latitude: number;
  longitude: number;
}

export async function fetchLiveWeather(query: string): Promise<LiveWeather> {
  const q = query.trim() || 'New Delhi';
  const res = await fetch(
    `/weatherstack/current?access_key=${WEATHERSTACK_KEY}&query=${encodeURIComponent(q)}&units=m`
  );
  if (!res.ok) {
    throw new Error(`Weather service error (${res.status})`);
  }
  const data = await res.json();
  if (data?.error) {
    throw new Error(data.error.info || 'Unable to fetch weather');
  }
  return {
    locationName: data.location?.name || q,
    region: data.location?.region || '',
    country: data.location?.country || '',
    temperature: data.current?.temperature ?? 0,
    feelslike: data.current?.feelslike ?? 0,
    humidity: data.current?.humidity ?? 0,
    windSpeedKmh: data.current?.wind_speed ?? 0,
    windDir: data.current?.wind_dir || '',
    cloudcover: data.current?.cloudcover ?? 0,
    precipMm: data.current?.precip ?? 0,
    description: (data.current?.weather_descriptions || [])[0] || 'Clear',
    iconUrl: (data.current?.weather_icons || [])[0],
    observationTime: data.current?.observation_time || '',
  };
}

export async function locateMeByIp(): Promise<GeoLocation> {
  const res = await fetch(`/ipstack/check?access_key=${IPSTACK_KEY}`);
  if (!res.ok) {
    throw new Error(`Geolocation service error (${res.status})`);
  }
  const data = await res.json();
  if (data?.error) {
    throw new Error(data.error.info || 'Unable to detect location');
  }
  return {
    ip: data.ip || '',
    city: data.city || '',
    regionName: data.region_name || '',
    countryName: data.country_name || '',
    zip: data.zip || '',
    latitude: data.latitude ?? 0,
    longitude: data.longitude ?? 0,
  };
}
