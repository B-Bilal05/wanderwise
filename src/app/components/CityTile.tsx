"use client";
import { useEffect, useState } from "react";

type Img = { url: string; credit: string; license: string; page: string };
const cache = new Map<string, Promise<Img | null>>();

function firstImage(query: string): Promise<Img | null> {
  const q = query.slice(0, 80);
  let p = cache.get(q);
  if (!p) {
    p = fetch(`/api/city-images?city=${encodeURIComponent(q)}`)
      .then((r) => (r.ok ? r.json() : { images: [] }))
      .then((d) => (d.images?.[0] as Img | undefined) ?? null)
      .catch(() => null);
    cache.set(q, p);
  }
  return p;
}

function usePhoto(query: string) {
  const [img, setImg] = useState<Img | null>(null);
  useEffect(() => {
    let alive = true;
    firstImage(query).then((i) => { if (alive) setImg(i); });
    return () => { alive = false; };
  }, [query]);
  return img;
}

export function PlacePhoto({ query, size = 88 }: { query: string; size?: number }) {
  const img = usePhoto(query);
  const credit = img ? `${img.credit || "Wikimedia Commons"} · ${img.license}` : "";
  return (
    <div style={{ width: size, height: size, flexShrink: 0, borderRadius: 12, overflow: "hidden", background: "linear-gradient(135deg,#0a1628,#1e3a5f)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img.url} alt={query} title={credit} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : "📍"}
    </div>
  );
}

export default function CityTile({ city, onPick }: { city: string; onPick: () => void }) {
  const img = usePhoto(city);
  return (
    <button type="button" onClick={onPick} aria-label={`Explorer ${city}`}
      style={{ position: "relative", height: 84, borderRadius: 12, overflow: "hidden", border: "1px solid rgba(255,255,255,0.3)", padding: 0, cursor: "pointer", background: "linear-gradient(135deg,#1a3a5c,#0f2744)" }}>
      {img && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img.url} alt="" loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      )}
      <span style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.1))" }} />
      <span style={{ position: "absolute", left: 10, right: 10, bottom: 8, color: "#fff", fontWeight: 700, fontSize: 14, textAlign: "start", textShadow: "0 1px 4px rgba(0,0,0,0.9)" }}>{city}</span>
    </button>
  );
}
