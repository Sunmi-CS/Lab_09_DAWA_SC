"use client";
// =====================================================
// galeria/components/MovieModal.tsx          [CSR]
//
// JUSTIFICACIÓN CSR:
//   • useState → controla loading / error / detail
//   • useEffect → dispara fetch al cambiar imdbID
//   • useEffect → cierre con tecla Escape
//   • event handlers → backdrop click para cerrar
//   Todo esto requiere 'use client'.
// =====================================================

import { useEffect, useState, useCallback } from "react";
import { OmdbDetail, getMovieById } from "../lib/omdb";
import Image from "next/image";

interface MovieModalProps {
  imdbID: string | null;
  onClose: () => void;
}

export default function MovieModal({ imdbID, onClose }: MovieModalProps) {
  const [detail, setDetail] = useState<OmdbDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch del detalle con async/await cuando cambia el imdbID
  useEffect(() => {
    if (!imdbID) return;
    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      setDetail(null);
      try {
        const data = await getMovieById(imdbID);
        if (data.Response === "False") throw new Error(data.Error ?? "No encontrado");
        setDetail(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error desconocido");
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [imdbID]);

  // Cierre con Escape + bloqueo scroll
  const handleClose = useCallback(() => onClose(), [onClose]);
  useEffect(() => {
    if (!imdbID) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && handleClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [imdbID, handleClose]);

  if (!imdbID) return null;

  const hasPoster = detail?.Poster && detail.Poster !== "N/A";

  return (
    <div
      id="movie-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: "rgba(0,0,0,0.88)",
        backdropFilter: "blur(6px)",
        animation: "fadeIn 0.25s ease both",
      }}
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div
        id="movie-modal-content"
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl"
        style={{
          background: "#12152b",
          border: "1px solid rgba(108,99,255,0.25)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.7)",
          animation: "modalSlideIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both",
        }}
      >
        {/* Botón cerrar */}
        <button
          id="modal-close-btn"
          onClick={handleClose}
          aria-label="Cerrar"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-sm transition-transform hover:scale-110"
          style={{ background: "rgba(108,99,255,0.9)" }}
        >
          ✕
        </button>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center h-72 gap-4">
            <div
              className="w-10 h-10 rounded-full border-2 border-transparent"
              style={{
                borderTopColor: "#6c63ff",
                animation: "spin 0.8s linear infinite",
              }}
            />
            <p className="text-sm text-slate-400">Cargando detalles...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex flex-col items-center justify-center h-72 gap-3 text-center p-8">
            <span className="text-5xl">⚠️</span>
            <p className="text-red-400 font-semibold">{error}</p>
            <button
              onClick={handleClose}
              className="mt-2 px-5 py-2 rounded-full text-white text-sm font-semibold"
              style={{ background: "#6c63ff" }}
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Detalle */}
        {detail && !loading && (
          <div className="flex flex-col md:flex-row">
            {/* Poster */}
            <div
              className="relative md:w-72 shrink-0"
              style={{ minHeight: "350px" }}
            >
              {hasPoster ? (
                <Image
                  src={detail.Poster}
                  alt={detail.Title}
                  fill
                  className="object-cover rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none"
                  sizes="288px"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-6xl rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none"
                  style={{ background: "#1a1e35", minHeight: "400px" }}
                >
                  🎬
                </div>
              )}
              {/* Rating overlay */}
              <div
                className="absolute bottom-0 left-0 right-0 p-4"
                style={{
                  background: "linear-gradient(transparent, rgba(0,0,0,0.92))",
                }}
              >
                <div className="flex items-baseline gap-1">
                  <span className="text-yellow-400 text-xl">★</span>
                  <span className="text-white font-bold text-xl">
                    {detail.imdbRating}
                  </span>
                  <span className="text-slate-400 text-xs">/10</span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {detail.imdbVotes} votos
                </p>
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 p-6 md:p-8 overflow-y-auto">
              {/* Badges */}
              <div className="flex flex-wrap gap-2 mb-3">
                <span
                  className="text-xs font-bold px-3 py-1 rounded-full text-white uppercase tracking-wide"
                  style={{ background: "#6c63ff" }}
                >
                  {detail.Type === "movie" ? "🎬 Película" : "📺 Serie"}
                </span>
                <span className="text-xs px-3 py-1 rounded-full text-slate-400 bg-slate-800">
                  {detail.Year}
                </span>
                {detail.Rated && detail.Rated !== "N/A" && (
                  <span className="text-xs px-3 py-1 rounded-full text-yellow-400 bg-slate-800 font-semibold">
                    {detail.Rated}
                  </span>
                )}
              </div>

              {/* Título */}
              <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-2 leading-tight">
                {detail.Title}
              </h2>

              {/* Géneros */}
              {detail.Genre !== "N/A" && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {detail.Genre.split(", ").map((g) => (
                    <span
                      key={g}
                      className="text-xs px-2.5 py-1 rounded-full text-purple-300"
                      style={{
                        background: "rgba(108,99,255,0.15)",
                        border: "1px solid rgba(108,99,255,0.3)",
                      }}
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}

              {/* Sinopsis */}
              <p className="text-sm text-slate-400 leading-relaxed mb-5">
                {detail.Plot !== "N/A" ? detail.Plot : "Sin descripción disponible."}
              </p>

              {/* Grid info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {[
                  { label: "🎬 Director", value: detail.Director },
                  { label: "✍️ Guionista", value: detail.Writer },
                  { label: "🎭 Actores", value: detail.Actors },
                  { label: "⏱ Duración", value: detail.Runtime },
                  { label: "🌍 País", value: detail.Country },
                  { label: "🗣 Idioma", value: detail.Language },
                  { label: "📅 Estreno", value: detail.Released },
                  ...(detail.totalSeasons
                    ? [{ label: "📺 Temporadas", value: detail.totalSeasons }]
                    : []),
                ]
                  .filter(({ value }) => value && value !== "N/A")
                  .map(({ label, value }) => (
                    <div key={label} className="rounded-xl p-3 bg-slate-800/60">
                      <p className="text-xs text-slate-500 mb-0.5">{label}</p>
                      <p className="font-medium text-slate-200 leading-snug">{value}</p>
                    </div>
                  ))}
              </div>

              {/* Premios */}
              {detail.Awards && detail.Awards !== "N/A" && (
                <div
                  className="mt-4 rounded-xl p-3 flex items-start gap-3"
                  style={{
                    background: "rgba(245,197,24,0.07)",
                    border: "1px solid rgba(245,197,24,0.2)",
                  }}
                >
                  <span className="text-2xl">🏆</span>
                  <div>
                    <p className="text-xs font-semibold text-yellow-400 mb-0.5">
                      Premios
                    </p>
                    <p className="text-sm text-slate-400">{detail.Awards}</p>
                  </div>
                </div>
              )}

              {/* IMDb link */}
              <a
                href={`https://www.imdb.com/title/${detail.imdbID}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-full text-sm font-semibold transition-opacity hover:opacity-80"
                style={{ background: "#f5c518", color: "#000" }}
              >
                Ver en IMDb ↗
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
