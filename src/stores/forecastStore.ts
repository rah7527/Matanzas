import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export interface WatershedLocation {
  id: string;
  name: string;
  subtitle: string;
  lat: number;
  lon: number;
  marineZone: 'AMZ452' | 'AMZ454';
  marineLabel: string;
}

export interface ForecastPeriod {
  number: number;
  name: string;
  isDaytime: boolean;
  temperature: number;
  temperatureUnit: string;
  windSpeed: string;
  windDirection: string;
  shortForecast: string;
  detailedForecast: string;
  precipChance: number | null;
}

export interface HourlyWindSlot {
  timeLabel: string;
  temperature: number;
  windSpeed: string;
  windDirection: string;
  shortForecast: string;
}

export interface WeatherAlert {
  id: string;
  event: string;
  headline: string;
}

export const WATERSHED_LOCATIONS: WatershedLocation[] = [
  {
    id: 'micklers',
    name: "Mickler's Landing",
    subtitle: 'Ponte Vedra Beach (North Boundary)',
    lat: 30.1616,
    lon: -81.3576,
    marineZone: 'AMZ452',
    marineLabel: 'NWS Marine Zone AMZ452 (Fernandina to St. Augustine)'
  },
  {
    id: 'guana',
    name: 'Guana River / Vilano Beach',
    subtitle: 'North-Central Estuary & Tolomato River',
    lat: 30.0258,
    lon: -81.3292,
    marineZone: 'AMZ452',
    marineLabel: 'NWS Marine Zone AMZ452 (Fernandina to St. Augustine)'
  },
  {
    id: 'staugustine',
    name: 'St. Augustine / Matanzas Bay',
    subtitle: 'Bridge of Lions & St. Augustine Inlet',
    lat: 29.8947,
    lon: -81.3124,
    marineZone: 'AMZ452',
    marineLabel: 'NWS Marine Zone AMZ452 (Fernandina to St. Augustine)'
  },
  {
    id: 'crescent',
    name: 'Crescent Beach / Route 206',
    subtitle: 'Matanzas Riverkeeper Station',
    lat: 29.7675,
    lon: -81.2560,
    marineZone: 'AMZ454',
    marineLabel: 'NWS Marine Zone AMZ454 (St. Augustine to Flagler Beach)'
  },
  {
    id: 'marineland',
    name: 'Marineland / Matanzas Inlet',
    subtitle: 'South-Central Estuary & Inlet',
    lat: 29.6697,
    lon: -81.2136,
    marineZone: 'AMZ454',
    marineLabel: 'NWS Marine Zone AMZ454 (St. Augustine to Flagler Beach)'
  },
  {
    id: 'gamble',
    name: 'Gamble Rogers State Park',
    subtitle: 'Flagler Beach (South Boundary)',
    lat: 29.4375,
    lon: -81.1102,
    marineZone: 'AMZ454',
    marineLabel: 'NWS Marine Zone AMZ454 (St. Augustine to Flagler Beach)'
  }
];

const SELECTED_LOC_KEY = 'matanzas_forecast_loc';
const POINTS_CACHE_KEY = 'matanzas_nws_points';

export const useForecastStore = defineStore('forecastStore', () => {
  const savedLocId = localStorage.getItem(SELECTED_LOC_KEY) || 'crescent';
  const selectedLocationId = ref<string>(savedLocId);

  const periods = ref<ForecastPeriod[]>([]);
  const hourlyWinds = ref<HourlyWindSlot[]>([]);
  const alerts = ref<WeatherAlert[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const currentLocation = computed<WatershedLocation>(() => {
    return (
      WATERSHED_LOCATIONS.find((loc) => loc.id === selectedLocationId.value) ??
      WATERSHED_LOCATIONS.at(3)!
    );
  });

  const marineForecastUrl = computed(() => {
    const zone = currentLocation.value.marineZone.toLowerCase();
    return 'https://' + `forecast.weather.gov/shmrn.php?mz=${zone}`;
  });

  function setLocation(id: string) {
    selectedLocationId.value = id;
    try {
      localStorage.setItem(SELECTED_LOC_KEY, id);
    } catch {
      // Ignore storage errors
    }
    fetchForecast();
  }

  async function resolveGridUrls(loc: WatershedLocation): Promise<{ forecastUrl: string; hourlyUrl: string }> {
    let cache: Record<string, { forecastUrl: string; hourlyUrl: string }> = {};
    try {
      const raw = localStorage.getItem(POINTS_CACHE_KEY);
      if (raw) cache = JSON.parse(raw);
    } catch {
      cache = {};
    }

    const existing = cache[loc.id];
    if (existing && existing.forecastUrl && existing.hourlyUrl) {
      return existing;
    }

    const pointsBase = 'https://' + `api.weather.gov/points/${loc.lat},${loc.lon}`;
    const res = await fetch(pointsBase, {
      headers: {
        'Accept': 'application/geo+json',
        'User-Agent': 'MatanzasApp/1.0 (matanzasriverkeeper.org)'
      }
    });

    if (!res.ok) {
      throw new Error(`NWS Points lookup failed (${res.status})`);
    }

    const data = await res.json();
    const resolved = {
      forecastUrl: data.properties?.forecast ?? '',
      hourlyUrl: data.properties?.forecastHourly ?? ''
    };

    if (!resolved.forecastUrl || !resolved.hourlyUrl) {
      throw new Error('NWS grid endpoints unavailable for this location.');
    }

    cache[loc.id] = resolved;
    try {
      localStorage.setItem(POINTS_CACHE_KEY, JSON.stringify(cache));
    } catch {
      // Ignore storage errors
    }

    return resolved;
  }

  async function fetchForecast() {
    isLoading.value = true;
    error.value = null;

    const loc = currentLocation.value;
    const headers = {
      'Accept': 'application/geo+json',
      'User-Agent': 'MatanzasApp/1.0 (matanzasriverkeeper.org)'
    };

    try {
      const { forecastUrl, hourlyUrl } = await resolveGridUrls(loc);
      const alertsUrl = 'https://' + `api.weather.gov/alerts/active?point=${loc.lat},${loc.lon}`;

      const [forecastRes, hourlyRes, alertsRes] = await Promise.all([
        fetch(forecastUrl, { headers }),
        fetch(hourlyUrl, { headers }),
        fetch(alertsUrl, { headers })
      ]);

      if (!forecastRes.ok) {
        throw new Error(`NWS Forecast error (${forecastRes.status})`);
      }

      const forecastJson = await forecastRes.json();
      const rawPeriods = forecastJson.properties?.periods ?? [];

      periods.value = rawPeriods.map((p: any) => ({
        number: p.number,
        name: p.name,
        isDaytime: Boolean(p.isDaytime),
        temperature: p.temperature,
        temperatureUnit: p.temperatureUnit ?? 'F',
        windSpeed: p.windSpeed ?? '',
        windDirection: p.windDirection ?? '',
        shortForecast: p.shortForecast ?? '',
        detailedForecast: p.detailedForecast ?? '',
        precipChance: p.probabilityOfPrecipitation?.value ?? null
      }));

      if (hourlyRes.ok) {
        const hourlyJson = await hourlyRes.json();
        const rawHourly = (hourlyJson.properties?.periods ?? []).slice(0, 24);
        hourlyWinds.value = rawHourly.map((h: any) => {
          const dt = new Date(h.startTime);
          const timeLabel = dt.toLocaleTimeString('en-US', {
            hour: 'numeric'
          });
          return {
            timeLabel,
            temperature: h.temperature,
            windSpeed: h.windSpeed ?? '',
            windDirection: h.windDirection ?? '',
            shortForecast: h.shortForecast ?? ''
          };
        });
      } else {
        hourlyWinds.value = [];
      }

      if (alertsRes.ok) {
        const alertsJson = await alertsRes.json();
        const features = alertsJson.features ?? [];
        alerts.value = features.map((f: any, idx: number) => ({
          id: f.id ?? String(idx),
          event: f.properties?.event ?? 'Weather Advisory',
          headline: f.properties?.headline ?? ''
        }));
      } else {
        alerts.value = [];
      }
    } catch (err: any) {
      error.value = err.message || 'Failed to load NWS forecast.';
      console.error('Forecast fetch error:', err);
    } finally {
      isLoading.value = false;
    }
  }

  return {
    selectedLocationId,
    currentLocation,
    marineForecastUrl,
    periods,
    hourlyWinds,
    alerts,
    isLoading,
    error,
    setLocation,
    fetchForecast
  };
});
