"use client";
import { useEffect, useState } from "react";
import Image from "next/image";

type Img = { url: string; credit: string; license: string; page: string };

export default function CityHero({ city }: { city: string }) {
  const [images, setImages] = useState<Img[]>([]);
  const [i, setI] = useState(0);

  useEffect(() => {
    fetch(`/api/city-images?city=${encodeURIComponent(city)}`)
      .then((r) => r.json())
      .then((d) => setImages(d.images ?? []))
      .catch(() => setImages([]));
  }, [city]);

  const img = images[i];

  return (
    <section className="relative h-72 w-full overflow-hidden rounded-2xl bg-slate-800 md:h-96">
      {img && (
        <Image
          src={img.url}
          alt={`Photo de ${city}`}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
      <h1 className="absolute bottom-6 left-6 text-4xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] md:text-5xl">
        {city}
      </h1>
      {images.length > 1 && (
        <button
          onClick={() => setI((i + 1) % images.length)}
          className="absolute bottom-6 right-6 rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-white"
        >
          Photo suivante
        </button>
      )}
      {img && (
        <a
          href={img.page}
          target="_blank"
          rel="noreferrer"
          className="absolute right-3 top-3 rounded bg-black/60 px-2 py-1 text-xs text-white"
        >
          {img.credit || "Wikimedia Commons"} · {img.license}
        </a>
      )}
    </section>
  );
}