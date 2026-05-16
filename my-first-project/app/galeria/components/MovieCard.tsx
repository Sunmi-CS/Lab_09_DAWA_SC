"use client";
// =====================================================
// galeria/components/MovieCard.tsx          [CSR]
//
// JUSTIFICACIÓN CSR: Necesita onClick para abrir el
// modal. Los event handlers requieren 'use client'.
// =====================================================

import { OmdbSearchResult } from "../lib/omdb";
import Image from "next/image";

interface MovieCardProps {
  movie: OmdbSearchResult;
  onSelect: (id: string) => void;
  index?: number;
}

const TYPE_LABELS: Record<string, string> = {
  movie: "Película",
  series: "Serie",
  episode: "Episodio",
};

export default function MovieCard({ movie, onSelect, index = 0 }: MovieCardProps) {
  const hasPoster = movie.Poster && movie.Poster !== "N/A";

  return (
    <div
      id={`card-${movie.imdbID}`}
      onClick={() => onSelect(movie.imdbID)}
      className="group relative cursor-pointer rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-2"
      style={{
        animationDelay: `${index * 60}ms`,
        animation: "fadeInUp 0.45s ease both",
        background: "#1a1e35",
        border: "1px solid rgba(108,99,255,0.2)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
      }}
    >
      {/* Poster */}
      <div className="relative w-full" style={{ aspectRatio: "2/3" }}>
        {hasPoster ? (
          <Image
            src={movie.Poster}
            alt={movie.Title}
            fill
            sizes="(max-width: 640px) 50vw, 20vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              // Si la imagen falla (404), podemos cambiar el src a un placeholder
              // o simplemente ocultarla para mostrar el div de "Sin imagen"
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              // El contenedor padre tiene el fallback de "Sin imagen" visible si esto ocurre
            }}
          />
        ) : (
          <div
            className="w-full h-full flex flex-col items-center justify-center gap-2"
            style={{ background: "#12152b" }}
          >
            <span className="text-5xl">🎬</span>
            <span className="text-xs text-slate-500">Sin imagen</span>
          </div>
        )}

        {/* Overlay hover */}
        <div
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: "rgba(108,99,255,0.75)" }}
        >
          <div className="text-white text-center">
            <div className="text-3xl mb-1">▶</div>
            <div className="text-xs font-semibold">Ver detalles</div>
          </div>
        </div>

        {/* Badge tipo */}
        <div className="absolute top-2 left-2">
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full text-white ${
              movie.Type === "movie"
                ? "bg-purple-600"
                : movie.Type === "series"
                  ? "bg-blue-600"
                  : "bg-green-600"
            }`}
          >
            {TYPE_LABELS[movie.Type] ?? movie.Type}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="font-semibold text-sm leading-tight line-clamp-2 text-slate-100 mb-1">
          {movie.Title}
        </h3>
        <p className="text-xs text-slate-500">{movie.Year}</p>
      </div>
    </div>
  );
}
