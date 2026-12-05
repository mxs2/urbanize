import { Pool } from "pg";
import { env } from "../config/env";
import { AppError } from "../utils/appError";

/**
 * Clima de Recife lido da camada prata da pipeline de dados (branch squad/dados):
 * API pública do Radar Meteorológico → MongoDB (bronze) → transformação → Neon (prata).
 *
 * O backend só lê a tabela `recife` do Neon; nunca chama a API do Radar diretamente.
 */

export interface LeituraClima {
  atualizadoEm: string;
  temperatura: number | null;
  temperaturaMaxima: number | null;
  temperaturaMinima: number | null;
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
  /**
   * Chuva relevante na leitura mais recente (2 mm ou mais no dia, ou condição de chuva ou
   * temporal): o gestor pode esperar demandas de alagamento e buracos.
   */
  alertaChuva: boolean;
  /** Horas desde a leitura mais recente. Mostra se a pipeline está rodando. */
  horasDesdeUltimaLeitura: number;
}

const HISTORICO = 12;
const CACHE_MS = 5 * 60 * 1000;
/**
 * `chuva_mm` é a chuva do dia (acumulada/prevista), como a API do Radar entrega: até dias
 * de céu limpo vêm com ~1 mm. Abaixo do limiar é garoa, que não costuma gerar demanda.
 */
const LIMIAR_CHUVA_MM = 2;
const CONDICAO_DE_CHUVA = /chuva|temporal|tempestade|trovoada/i;

let pool: Pool | null = null;
let cache: { expira: number; dados: ResumoClima } | null = null;

const getPool = () => {
  if (!env.climaDatabaseUrl) {
    throw new AppError(
      "Dados de clima indisponíveis: CLIMA_DATABASE_URL não está configurada no backend.",
      503,
      "CLIMA_INDISPONIVEL"
    );
  }
  if (!pool) {
    pool = new Pool({
      // O pg trata sslmode=require como verify-full e avisa no log a cada conexão;
      // pedir verify-full explicitamente mantém o mesmo comportamento sem o aviso.
      connectionString: env.climaDatabaseUrl.replace(/sslmode=(require|prefer|verify-ca)/, "sslmode=verify-full"),
      max: 3,
      idleTimeoutMillis: 30_000,
    });
    // Sem isso, uma conexão ociosa derrubada pelo Neon encerraria o processo.
    pool.on("error", (error) => console.error("[clima] conexão com o Neon caiu:", error.message));
  }
  return pool;
};

const numero = (valor: unknown) => (valor === null || valor === undefined ? null : Number(valor));
const arredonda = (valor: unknown) => {
  const n = numero(valor);
  return n === null ? null : Math.round(n * 10) / 10;
};

const paraLeitura = (linha: Record<string, unknown>): LeituraClima => ({
  atualizadoEm: (linha.atualizado_em as Date).toISOString(),
  temperatura: numero(linha.temperatura),
  temperaturaMaxima: numero(linha.temperatura_maxima),
  temperaturaMinima: numero(linha.temperatura_minima),
  chuvaMm: numero(linha.chuva_mm),
  condicao: (linha.condicao as string | null) ?? null,
});

const consultar = async (): Promise<ResumoClima> => {
  const db = getPool();
  const [recentes, periodo] = await Promise.all([
    db.query(
      `SELECT nome, uf, fonte, atualizado_em, temperatura, temperatura_maxima,
              temperatura_minima, chuva_mm, condicao
         FROM recife
        ORDER BY atualizado_em DESC
        LIMIT $1`,
      [HISTORICO]
    ),
    db.query(
      `SELECT COUNT(*)::int                    AS leituras,
              MIN(atualizado_em)               AS inicio,
              MAX(atualizado_em)               AS fim,
              AVG(temperatura)                 AS media,
              MAX(temperatura_maxima)          AS maxima,
              MIN(temperatura_minima)          AS minima,
              COUNT(*) FILTER (WHERE chuva_mm >= $1 OR condicao ~* $2)::int AS com_chuva
         FROM recife`,
      [LIMIAR_CHUVA_MM, CONDICAO_DE_CHUVA.source]
    ),
  ]);

  if (recentes.rows.length === 0) {
    throw new AppError("Ainda não há leituras de clima no banco. Rode a pipeline de dados.", 503, "CLIMA_SEM_DADOS");
  }

  const [maisRecente] = recentes.rows;
  const resumo = periodo.rows[0];
  const atual = paraLeitura(maisRecente);

  return {
    cidade: maisRecente.nome ?? "Recife",
    uf: maisRecente.uf ?? "PE",
    fonte: maisRecente.fonte ?? "Radar Meteorológico",
    atual,
    historico: recentes.rows.map(paraLeitura).reverse(),
    periodo: {
      leituras: resumo.leituras,
      inicio: (resumo.inicio as Date).toISOString(),
      fim: (resumo.fim as Date).toISOString(),
      temperaturaMedia: arredonda(resumo.media),
      maximaRegistrada: numero(resumo.maxima),
      minimaRegistrada: numero(resumo.minima),
      leiturasComChuva: resumo.com_chuva,
    },
    alertaChuva: (atual.chuvaMm ?? 0) >= LIMIAR_CHUVA_MM || CONDICAO_DE_CHUVA.test(atual.condicao ?? ""),
    horasDesdeUltimaLeitura: Math.floor((Date.now() - new Date(atual.atualizadoEm).getTime()) / 3_600_000),
  };
};

export const climaService = {
  /** Resumo do clima. Fica 5 minutos em memória para não consultar o Neon a cada tela aberta. */
  async resumo(): Promise<ResumoClima> {
    if (cache && cache.expira > Date.now()) return cache.dados;
    try {
      const dados = await consultar();
      cache = { expira: Date.now() + CACHE_MS, dados };
      return dados;
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error("[clima] falha ao consultar o Neon:", error);
      throw new AppError("Não foi possível consultar os dados de clima agora.", 503, "CLIMA_INDISPONIVEL");
    }
  },

  /** Usado nos testes. */
  limparCache() {
    cache = null;
  },
};
