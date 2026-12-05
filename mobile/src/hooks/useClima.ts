import { useEffect } from "react";
import { useClimaStore } from "@/store/climaStore";

/** Clima de Recife vindo do backend (que lê o Neon da pipeline de dados). */
export const useClima = (auto = true) => {
  const { clima, loading, error, fetchClima } = useClimaStore();

  useEffect(() => {
    if (auto) fetchClima();
  }, [auto, fetchClima]);

  return { clima: clima ?? undefined, loading, error, refetch: fetchClima };
};
