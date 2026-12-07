"use client";

import Link from "next/link";
import { useRecommendations } from "../hooks/useRecommendations";

export default function RecommendationSection() {
  const { recommendations, hasHistory } = useRecommendations();
  if (recommendations.length === 0) return null;

  return (
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">WanderWise</p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">Pour toi</h2>
        <p className="mt-1 text-sm text-slate-600">
          {hasHistory
            ? "Des idées choisies selon tes recherches, favoris et itinéraires."
            : "Quelques destinations populaires pour commencer. Tes prochaines interactions personnaliseront cette sélection."}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {recommendations.map(({ destination, reason }) => (
          <Link
            key={destination.city}
            href={`/?city=${encodeURIComponent(destination.city)}`}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 no-underline transition hover:border-amber-400 hover:bg-amber-50"
          >
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="text-2xl">{destination.flag}</span>
              <div>
                <h3 className="font-semibold text-slate-900">{destination.city}</h3>
                <p className="text-xs text-slate-500">{destination.country}</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600">{destination.description}</p>
            <p className="mt-2 text-xs font-medium text-amber-800">{reason}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
