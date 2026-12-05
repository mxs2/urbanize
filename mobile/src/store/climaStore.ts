import { create } from "zustand";
import { api } from "@/services/api";
import { ResumoClima } from "@/types/clima";
import { errorMessage } from "@/utils/errorMessage";

interface ClimaState {
  clima: ResumoClima | null;
  loading: boolean;
  error?: string;
  fetchClima: () => Promise<void>;
}

/** Clima de Recife vindo do backend, que lê o Neon gravado pela pipeline de dados. */
export const useClimaStore = create<ClimaState>((set) => ({
  clima: null,
  loading: false,
  async fetchClima() {
    set({ loading: true, error: undefined });
    try {
      set({ clima: await api.getClima(), loading: false });
    } catch (err) {
      set({ error: errorMessage(err, "Não foi possível carregar o clima."), loading: false });
    }
  },
}));
