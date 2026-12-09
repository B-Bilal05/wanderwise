import { NextResponse } from "next/server";
import { z } from "zod";

const coordinatesSchema = z.object({
  lat: z.coerce.number().finite().min(-90).max(90),
  lon: z.coerce.number().finite().min(-180).max(180),
});

const weatherResponseSchema = z.object({
  cod: z.union([z.number(), z.string()]),
  name: z.string().min(1),
  main: z.object({
    temp: z.number().finite(),
    feels_like: z.number().finite(),
    humidity: z.number().int().min(0).max(100),
  }),
  weather: z.array(z.object({
    description: z.string(),
    icon: z.string().regex(/^[0-9]{2}[dn]$/),
  })).min(1),
  wind: z.object({ speed: z.number().finite().min(0) }),
});

export async function GET(request: Request) {
  const coordinates = coordinatesSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!coordinates.success) {
    return NextResponse.json({ error: "Coordonnées invalides." }, { status: 400 });
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Service météo non configuré." }, { status: 503 });
  }

  const { lat, lon } = coordinates.data;
  const url = new URL("https://api.openweathermap.org/data/2.5/weather");
  url.search = new URLSearchParams({ lat: String(lat), lon: String(lon), appid: apiKey, units: "metric" }).toString();

    try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8_000), next: { revalidate: 600 } });
    if (!response.ok) {
      console.error("[weather] OpenWeather a répondu", response.status, await response.text().catch(() => ""));
      return NextResponse.json({ error: "Météo indisponible." }, { status: 502 });
    }
    const result = weatherResponseSchema.safeParse(await response.json());
    if (!result.success) {
      console.error("[weather] schéma invalide", result.error.issues);
      return NextResponse.json({ error: "Réponse météo invalide." }, { status: 502 });
    }

    const weather = result.data;
    return NextResponse.json({
      temp: Math.round(weather.main.temp),
      feels_like: Math.round(weather.main.feels_like),
      humidity: weather.main.humidity,
      description: weather.weather[0].description,
      icon: weather.weather[0].icon,
      wind: Math.round(weather.wind.speed * 3.6),
      city: weather.name,
    }, { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=300" } });
  } catch (error) {
    console.error("[weather] échec du fetch :", error);
    return NextResponse.json({ error: "Météo indisponible." }, { status: 502 });
  }
}
