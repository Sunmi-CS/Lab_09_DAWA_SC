// =====================================================
// galeria/page.tsx — Página Principal             [SSR]
//
// JUSTIFICACIÓN SSR:
//   • Este archivo NO tiene 'use client' → es un
//     Server Component por defecto en Next.js App Router.
//   • La función es async y await, ejecutándose en el
//     servidor antes de enviar HTML al cliente.
//   • Muestra películas populares pre-renderizadas:
//     - Mejor SEO (HTML ya contiene el contenido).
//     - Carga inicial más rápida (no espera JS).
//     - Cache de 1h con revalidate en getPopularMovies().
//   • La sección de búsqueda (CSR) se importa como
//     <ClientShell />, delimitando claramente la
//     frontera servidor ↔ cliente.
// =====================================================

import { getPopularMovies } from "./lib/omdb";
import ClientShell from "./components/ClientShell";
import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CineVault — Galería de Películas y Series",
  description:
    "Descubre miles de películas y series. Búsqueda en tiempo real con la API de OMDb.",
};

// Componente de tarjeta SSR (sin onClick — solo visual)
function SSRMovieCard({
  title,
  year,
  poster,
  type,
  index,
}: {
  title: string;
  year: string;
  poster: string;
  type: string;
  index: number;
}) {
  const hasPoster = poster && poster !== "N/A";
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: "#1a1e35",
        border: "1px solid rgba(108,99,255,0.15)",
        animationDelay: `${index * 50}ms`,
        animation: "fadeInUp 0.45s ease both",
      }}
    >
      <div className="relative w-full" style={{ aspectRatio: "2/3" }}>
        {hasPoster ? (
          <Image
            src={poster}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, 14vw"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-4xl"
            style={{ background: "#12152b" }}
          >
            🎬
          </div>
        )}
        <div className="absolute top-2 left-2">
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full text-white ${
              type === "movie" ? "bg-purple-600" : "bg-blue-600"
            }`}
          >
            {type === "movie" ? "Película" : "Serie"}
          </span>
        </div>
      </div>
      <div className="p-2.5">
        <p className="text-xs font-semibold text-slate-200 line-clamp-2 leading-tight">
          {title}
        </p>
        <p className="text-[10px] text-slate-500 mt-0.5">{year}</p>
      </div>
    </div>
  );
}

export default async function GaleriaPage() {
  // ▶ SSR: fetch en el servidor, datos listos en el HTML inicial
  const popularMovies = await getPopularMovies();

  return (
    <div
      className="min-h-screen"
      style={{
        background: "linear-gradient(135deg,#0d0f1a 0%,#12152b 100%)",
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      {/* ── HEADER ──────────────────────────────────────── */}
      <header
        className="sticky top-0 z-40 w-full px-6 py-4"
        style={{
          background: "rgba(13,15,26,0.85)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(108,99,255,0.15)",
        }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
              style={{ background: "linear-gradient(135deg,#6c63ff,#a78bfa)" }}
            >
              🎬
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-white leading-none">
                CineVault
              </h1>
              <p className="text-[10px] text-slate-500 leading-none">
                Galería de Películas y Series
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="text-xs px-3 py-1 rounded-full font-semibold"
              style={{ background: "rgba(16,185,129,0.15)", color: "#34d399" }}
            >
              ● SSR + CSR
            </span>
            <span
              className="hidden sm:inline text-xs px-3 py-1 rounded-full"
              style={{
                background: "rgba(108,99,255,0.15)",
                color: "#a78bfa",
              }}
            >
              OMDb API
            </span>
          </div>
        </div>
      </header>

      {/* ── HERO ────────────────────────────────────────── */}
      <section className="px-6 pt-12 pb-8 text-center max-w-3xl mx-auto">
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-5"
          style={{
            background: "rgba(108,99,255,0.15)",
            border: "1px solid rgba(108,99,255,0.3)",
            color: "#a78bfa",
          }}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{
              background: "#6c63ff",
              animation: "pulse 2s cubic-bezier(0.4,0,0.6,1) infinite",
            }}
          />
          Renderizado Híbrido · Next.js App Router
        </div>
        <h2
          className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight"
          style={{ letterSpacing: "-0.02em" }}
        >
          Descubre el mejor
          <br />
          <span
            style={{
              background: "linear-gradient(90deg,#6c63ff,#a78bfa,#60a5fa)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            cine y televisión
          </span>
        </h2>
        <p className="text-slate-400 text-base max-w-lg mx-auto leading-relaxed">
          Búsqueda en tiempo real · Detalles completos · Más de 500,000 títulos
        </p>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-14">

        {/* ── SECCIÓN SSR: Películas Populares ─────────── */}
        <section id="populares">
          <div className="flex items-center gap-3 mb-5">
            <div
              className="flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold"
              style={{
                background: "rgba(16,185,129,0.15)",
                border: "1px solid rgba(16,185,129,0.3)",
                color: "#34d399",
              }}
            >
              ⚡ SSR
            </div>
            <h2 className="text-xl font-bold text-white">
              Películas Populares
            </h2>
            <span className="text-xs text-slate-500">
              — renderizadas en el servidor
            </span>
          </div>

          {/* Justificación visible */}
          <div
            className="mb-5 rounded-xl p-4 text-sm"
            style={{
              background: "rgba(16,185,129,0.06)",
              border: "1px solid rgba(16,185,129,0.15)",
            }}
          >
            <p className="text-emerald-400 font-semibold mb-1">
              ✅ ¿Por qué SSR aquí?
            </p>
            <p className="text-slate-400 leading-relaxed">
              Los datos se obtienen con{" "}
              <code className="text-emerald-300">async/await</code> en el
              servidor antes de enviar el HTML. Esto permite{" "}
              <strong className="text-slate-300">SEO óptimo</strong> (los
              buscadores ven el contenido) y{" "}
              <strong className="text-slate-300">carga inicial rápida</strong>{" "}
              sin esperar JavaScript del cliente. Se usa{" "}
              <code className="text-emerald-300">revalidate: 3600</code> para
              cachear 1 hora.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-3">
            {popularMovies.map((m, i) => (
              <SSRMovieCard
                key={m.imdbID}
                title={m.Title}
                year={m.Year}
                poster={m.Poster}
                type={m.Type}
                index={i}
              />
            ))}
          </div>
        </section>

        {/* ── DIVISOR ─────────────────────────────────── */}
        <div
          className="flex items-center gap-4"
          style={{ borderTop: "1px solid rgba(108,99,255,0.15)" }}
        />

        {/* ── SECCIÓN CSR: Búsqueda ───────────────────── */}
        <section id="busqueda">
          <div className="flex items-center gap-3 mb-5">
            <div
              className="flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold"
              style={{
                background: "rgba(59,130,246,0.15)",
                border: "1px solid rgba(59,130,246,0.3)",
                color: "#60a5fa",
              }}
            >
              ⚙️ CSR
            </div>
            <h2 className="text-xl font-bold text-white">Búsqueda Avanzada</h2>
            <span className="text-xs text-slate-500">
              — interactiva en el cliente
            </span>
          </div>

          {/* Justificación visible */}
          <div
            className="mb-5 rounded-xl p-4 text-sm"
            style={{
              background: "rgba(59,130,246,0.06)",
              border: "1px solid rgba(59,130,246,0.15)",
            }}
          >
            <p className="text-blue-400 font-semibold mb-1">
              ✅ ¿Por qué CSR aquí?
            </p>
            <p className="text-slate-400 leading-relaxed">
              La búsqueda requiere{" "}
              <strong className="text-slate-300">interactividad total</strong>:
              maneja <code className="text-blue-300">useState</code> para el
              input y resultados, y{" "}
              <code className="text-blue-300">useEffect</code> con debounce para
              buscar en tiempo real al escribir{" "}
              <strong className="text-slate-300">
                sin recargar la página
              </strong>
              . El modal de detalles también usa{" "}
              <code className="text-blue-300">useEffect</code> para fetchear el
              detalle completo al seleccionar una tarjeta.
            </p>
          </div>

          {/* ClientShell contiene SearchSection + MovieModal */}
          <ClientShell />
        </section>

        {/* ── TABLA COMPARATIVA SSR vs CSR ─────────────── */}
        <section id="comparativa">
          <h2 className="text-xl font-bold text-white mb-5">
            📊 Comparativa SSR vs CSR en esta app
          </h2>
          <div
            className="rounded-2xl overflow-hidden"
            style={{ border: "1px solid rgba(108,99,255,0.2)" }}
          >
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "rgba(108,99,255,0.15)" }}>
                  {["Característica", "SSR (Populares)", "CSR (Búsqueda + Modal)"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-5 py-3 text-left font-semibold text-slate-300"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {[
                  ["Renderizado", "Servidor (async/await)", "Cliente (useEffect)"],
                  ["'use client'", "❌ No necesario", "✅ Requerido"],
                  ["SEO", "✅ Excelente", "⚠️ Limitado"],
                  ["Carga inicial", "✅ Rápida (HTML listo)", "⏳ Requiere JS"],
                  ["Interactividad", "❌ Estática", "✅ Tiempo real"],
                  ["Recarga de página", "✅ Necesaria para actualizar", "❌ Sin recarga"],
                  ["Hooks React", "❌ No disponibles", "✅ useState / useEffect"],
                  ["Caché", "✅ revalidate: 3600s", "❌ cache: no-store"],
                ].map(([feature, ssr, csr], i) => (
                  <tr
                    key={feature}
                    style={{
                      background: i % 2 === 0 ? "#1a1e35" : "#12152b",
                      borderTop: "1px solid rgba(108,99,255,0.08)",
                    }}
                  >
                    <td className="px-5 py-3 font-medium text-slate-300">
                      {feature}
                    </td>
                    <td className="px-5 py-3 text-emerald-400">{ssr}</td>
                    <td className="px-5 py-3 text-blue-400">{csr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* ── FOOTER ──────────────────────────────────────── */}
      <footer
        className="text-center py-6 text-xs text-slate-600"
        style={{ borderTop: "1px solid rgba(108,99,255,0.1)" }}
      >
        CineVault · Datos de{" "}
        <a
          href="https://www.omdbapi.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-purple-500 hover:text-purple-400 transition-colors"
        >
          OMDb API
        </a>{" "}
        · Next.js App Router · SSR + CSR
      </footer>

      {/* Animaciones CSS globales para esta página */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes shimmer {
          0%   { background-position: -200% 0; }
          100% { background-position:  200% 0; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes modalSlideIn {
          from { opacity: 0; transform: scale(0.93) translateY(-12px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: .4; }
        }
      `}</style>
    </div>
  );
}
