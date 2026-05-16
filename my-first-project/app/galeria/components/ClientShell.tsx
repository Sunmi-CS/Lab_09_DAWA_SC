"use client";
// =====================================================
// galeria/components/ClientShell.tsx        [CSR]
//
// JUSTIFICACIÓN CSR: Gestiona el estado compartido
// (selectedId) entre SearchSection y MovieModal con
// useState. Actúa como puente para que page.tsx (SSR)
// no necesite conocer lógica del cliente.
// =====================================================

import { useState } from "react";
import SearchSection from "./SearchSection";
import MovieModal from "./MovieModal";

export default function ClientShell() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <>
      <SearchSection onSelectMovie={(id) => setSelectedId(id)} />
      <MovieModal imdbID={selectedId} onClose={() => setSelectedId(null)} />
    </>
  );
}
