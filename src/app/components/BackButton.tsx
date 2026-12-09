"use client";
import { useRouter } from "next/navigation";

export default function BackButton({ label = "Retour", fallback = "/" }) {
  const router = useRouter();
  return (
    <button
      onClick={() =>
        window.history.length > 1 ? router.back() : router.push(fallback)
      }
      className="mb-4 inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
    >
      <span aria-hidden>←</span> {label}
    </button>
  );
}