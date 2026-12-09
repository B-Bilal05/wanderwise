'use client';
import { useEffect, useState } from 'react';

interface WeatherData {
  temp: number;
  feels_like: number;
  humidity: number;
  description: string;
  icon: string;
  wind: number;
  city: string;
}

export default function Weather({ lat, lng }: { lat: number; lng: number; city: string }) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Weather unavailable');
        return response.json() as Promise<WeatherData>;
      })
      .then(setWeather)
      .catch(error => {
        if (controller.signal.aborted || error?.name === 'AbortError') return;
        setError('Météo indisponible');
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [lat, lng]);

  if (loading) return (
    <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px', padding: '1rem', marginBottom: '1.2rem', fontSize: '13px', color: '#0369a1' }}>
      Chargement météo...
    </div>
  );

  if (error || !weather) return null;

  return (
    <div style={{ background: 'linear-gradient(135deg,#0a1628,#1a3a5c)', borderRadius: '12px', padding: '1.2rem 1.5rem', marginBottom: '1.2rem', color: '#fff' }}>
      <div style={{ fontSize: '10px', color: '#d4af37', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '10px', fontWeight: 600 }}>
        Météo actuelle · {weather.city}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`} alt="" style={{ width: '52px', height: '52px' }} />
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1 }}>{weather.temp}°C</div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', textTransform: 'capitalize' }}>{weather.description}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', marginLeft: 'auto', flexWrap: 'wrap' }}>
          {[
            ['Ressenti', `${weather.feels_like}°C`],
            ['Humidité', `${weather.humidity}%`],
            ['Vent', `${weather.wind} km/h`],
          ].map(([l, v]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', marginBottom: '2px' }}>{l}</div>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
