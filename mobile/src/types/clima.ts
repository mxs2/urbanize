/** Uma leitura do clima de Recife, como a pipeline de dados gravou no Neon. */
export interface LeituraClima {
  atualizadoEm: string;
  temperatura: number | null;
  temperaturaMaxima: number | null;
  temperaturaMinima: number | null;
  /** Chuva do dia em mm. */
  chuvaMm: number | null;
  condicao: string | null;
}

export interface ResumoClima {
  cidade: string;
  uf: string;
  fonte: string;
  atual: LeituraClima;
  /** Leituras mais recentes, da mais antiga para a mais nova. */
  historico: LeituraClima[];
  periodo: {
    leituras: number;
    inicio: string;
    fim: string;
    temperaturaMedia: number | null;
    maximaRegistrada: number | null;
    minimaRegistrada: number | null;
    leiturasComChuva: number;
  };
  alertaChuva: boolean;
  horasDesdeUltimaLeitura: number;
}
