// =====================================================
// galeria/lib/omdb.ts — Capa de acceso a la API OMDb
//
// JUSTIFICACIÓN DE RENDERIZADO:
//   • getPopularMovies() → solo llamado desde el servidor
//     (app/galeria/page.tsx — SSR). Usa revalidate para
//     cache y SEO óptimo.
//   • searchMovies() / getMovieById() → llamados desde
//     componentes cliente (CSR) vía useEffect. Permiten
//     búsqueda y detalle en tiempo real sin recargar.
// =====================================================
const API_KEY = process.env.NEXT_PUBLIC_OMDB_API_KEY;
const BASE_URL = process.env.NEXT_PUBLIC_OMDB_BASE_URL;

// ── Tipos ─────────────────────────────────────────────

export interface OmdbSearchResult {
  Title: string;
  Year: string;
  imdbID: string;
  Type: "movie" | "series" | "episode";
  Poster: string;
}

export interface OmdbSearchResponse {
  Search: OmdbSearchResult[];
  totalResults: string;
  Response: "True" | "False";
  Error?: string;
}

export interface OmdbDetail {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Poster: string;
  imdbRating: string;
  imdbVotes: string;
  imdbID: string;
  Type: string;
  totalSeasons?: string;
  Response: "True" | "False";
  Error?: string;
}

// ── Funciones ─────────────────────────────────────────

/**
 * [SSR] Películas populares para la Home. Se ejecuta
 * exclusivamente en el servidor — cache de 1 hora.
 */
export async function getPopularMovies(): Promise<OmdbSearchResult[]> {
  const queries = ["avengers", "inception", "interstellar", "matrix", "dune"];
  const results = await Promise.all(
    queries.map(async (q) => {
      const res = await fetch(
        `${BASE_URL}/?apikey=${API_KEY}&s=${encodeURIComponent(q)}&type=movie`,
        { next: { revalidate: 3600 } }
      );
      if (!res.ok) return [];
      const data: OmdbSearchResponse = await res.json();
      return data.Response === "True" ? data.Search.slice(0, 2) : [];
    })
  );
  return results.flat();
}

/**
 * [CSR] Búsqueda por término — llamado desde useEffect.
 */
export async function searchMovies(
  query: string,
  page = 1
): Promise<OmdbSearchResponse> {
  const res = await fetch(
    `${BASE_URL}/?apikey=${API_KEY}&s=${encodeURIComponent(query)}&page=${page}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error("Error al conectar con OMDb");
  return res.json();
}

/**
 * [CSR] Detalle completo por imdbID — llamado al abrir modal.
 */
export async function getMovieById(id: string): Promise<OmdbDetail> {
  const res = await fetch(
    `${BASE_URL}/?apikey=${API_KEY}&i=${id}&plot=full`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error("Error al obtener el detalle");
  return res.json();
}
