"use client";
// =====================================================
// galeria/components/SearchSection.tsx      [CSR]
//
// JUSTIFICACIÓN CSR:
//   • useState → query, resultados, página, loading
//   • useEffect + debounce → búsqueda automática al
//     escribir (450ms) sin recargar la página
//   • Filtros interactivos por tipo de contenido
//   • Paginación gestionada en el cliente
// =====================================================

import { useState, useEffect, useCallback, useRef } from "react";
import { OmdbSearchResult, searchMovies } from "../lib/omdb";
import MovieCard from "./MovieCard";

interface SearchSectionProps {
  onSelectMovie: (id: string) => void;
}

const FILTERS = [
  { label: "Todos", value: "" },
  { label: "🎬 Películas", value: "movie" },
  { label: "📺 Series", value: "series" },
];

function SkeletonCard() {
  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ border: "1px solid rgba(108,99,255,0.15)" }}
    >
      <div
        className="w-full"
        style={{
          aspectRatio: "2/3",
          background:
            "linear-gradient(90deg,#1a1e35 25%,#252945 50%,#1a1e35 75%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 1.5s infinite",
        }}
      />
      <div className="p-3 space-y-2 bg-slate-900">
        <div
          className="h-4 w-3/4 rounded"
          style={{
            background:
              "linear-gradient(90deg,#1a1e35 25%,#252945 50%,#1a1e35 75%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.5s infinite",
          }}
        />
        <div
          className="h-3 w-1/3 rounded"
          style={{
            background:
              "linear-gradient(90deg,#1a1e35 25%,#252945 50%,#1a1e35 75%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.5s infinite",
          }}
        />
      </div>
    </div>
  );
}

export default function SearchSection({ onSelectMovie }: SearchSectionProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [results, setResults] = useState<OmdbSearchResult[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Búsqueda con async/await
  const performSearch = useCallback(
    async (q: string, p: number) => {
      if (!q.trim()) {
        setResults([]);
        setTotal(0);
        setHasSearched(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const data = await searchMovies(q, p);
        if (data.Response === "False") {
          setResults([]);
          setTotal(0);
          setError(data.Error ?? "Sin resultados");
        } else {
          const filtered = filter
            ? data.Search.filter((m) => m.Type === filter)
            : data.Search;
          setResults(filtered);
          setTotal(parseInt(data.totalResults, 10));
        }
      } catch {
        setError("No se pudo conectar con la API. Intenta de nuevo.");
      } finally {
        setLoading(false);
        setHasSearched(true);
      }
    },
    [filter]
  );

  // Debounce: lanza búsqueda 450ms después del último keystroke
  useEffect(() => {
    setPage(1);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => performSearch(query, 1), 450);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, filter, performSearch]);

  // Paginación
  useEffect(() => {
    if (page > 1) performSearch(query, page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const totalPages = Math.ceil(total / 10);

  return (
    <section id="search-section" className="w-full">
      {/* Input de búsqueda */}
      <div className="relative mb-4">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl pointer-events-none">
          🔍
        </span>
        <input
          id="search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Busca películas, series, documentales..."
          className="w-full pl-12 pr-10 py-4 rounded-2xl text-base font-medium outline-none transition-all duration-200"
          style={{
            background: "#1a1e35",
            border: "1.5px solid rgba(108,99,255,0.25)",
            color: "#e8e8f0",
            caretColor: "#6c63ff",
          }}
          onFocus={(e) =>
            (e.currentTarget.style.borderColor = "#6c63ff")
          }
          onBlur={(e) =>
            (e.currentTarget.style.borderColor = "rgba(108,99,255,0.25)")
          }
        />
        {query && (
          <button
            id="clear-search-btn"
            onClick={() => setQuery("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-lg transition-colors"
            aria-label="Limpiar búsqueda"
          >
            ✕
          </button>
        )}
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            id={`filter-${f.value || "all"}`}
            onClick={() => setFilter(f.value)}
            className="px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200"
            style={{
              background: filter === f.value ? "#6c63ff" : "#1a1e35",
              color: filter === f.value ? "white" : "#8b8fa8",
              border: "1px solid rgba(108,99,255,0.25)",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Skeleton loading */}
      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Error / sin resultados */}
      {!loading && error && hasSearched && (
        <div
          className="flex flex-col items-center justify-center py-16 gap-3 text-center rounded-2xl"
          style={{
            background: "#1a1e35",
            border: "1px solid rgba(108,99,255,0.2)",
          }}
        >
          <span className="text-5xl">🎭</span>
          <p className="font-semibold text-slate-200">{error}</p>
          <p className="text-sm text-slate-500">Prueba con otro término</p>
        </div>
      )}

      {/* Prompt inicial */}
      {!loading && !hasSearched && (
        <div
          className="flex flex-col items-center justify-center py-20 gap-3 text-center rounded-2xl"
          style={{
            background: "#1a1e35",
            border: "1px solid rgba(108,99,255,0.2)",
          }}
        >
          <span className="text-6xl">🎬</span>
          <p className="font-semibold text-lg text-slate-200">
            Escribe para buscar
          </p>
          <p className="text-sm text-slate-500 max-w-xs">
            Busca cualquier película o serie en la base de datos de IMDb
          </p>
        </div>
      )}

      {/* Resultados */}
      {!loading && !error && results.length > 0 && (
        <>
          <p className="text-sm text-slate-500 mb-3">
            <span className="text-purple-400 font-semibold">
              {total.toLocaleString()}
            </span>{" "}
            resultados para{" "}
            <span className="text-purple-300">&ldquo;{query}&rdquo;</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {results.map((movie, i) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
                onSelect={onSelectMovie}
                index={i}
              />
            ))}
          </div>

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-8">
              <button
                id="prev-page-btn"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-5 py-2 rounded-full text-sm font-semibold transition-all disabled:opacity-30 hover:opacity-80"
                style={{
                  background: "#1a1e35",
                  border: "1px solid rgba(108,99,255,0.25)",
                  color: "#e8e8f0",
                }}
              >
                ← Anterior
              </button>
              <span className="text-sm text-slate-400">
                Pág.{" "}
                <strong className="text-white">{page}</strong> / {totalPages}
              </span>
              <button
                id="next-page-btn"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-5 py-2 rounded-full text-sm font-semibold transition-all disabled:opacity-30 hover:opacity-80"
                style={{ background: "#6c63ff", color: "white" }}
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
