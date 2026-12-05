import { ComponentProps } from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme";
import { LeituraClima, ResumoClima } from "@/types/clima";
import { Card } from "./Card";

type Icone = ComponentProps<typeof Ionicons>["name"];

const iconeDaCondicao = (condicao: string | null): Icone => {
  const c = (condicao ?? "").toLowerCase();
  if (/trovoada|tempestade|temporal/.test(c)) return "thunderstorm-outline";
  if (/chuva|garoa|chuvisco/.test(c)) return "rainy-outline";
  if (/parcialmente|poucas nuvens/.test(c)) return "partly-sunny-outline";
  if (/nublado|nuvens|encoberto|neblina/.test(c)) return "cloudy-outline";
  return "sunny-outline";
};

const graus = (valor: number | null) => (valor === null ? "–" : `${Math.round(valor)}°`);

const tempoDesde = (horas: number) => {
  if (horas < 1) return "há menos de 1 hora";
  if (horas < 24) return `há ${horas} h`;
  const dias = Math.floor(horas / 24);
  return `há ${dias} ${dias === 1 ? "dia" : "dias"}`;
};

const dataCurta = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Recife" }).format(new Date(iso));

/** Barras com a temperatura das últimas leituras, escaladas entre a menor e a maior. */
function HistoricoTemperatura({ historico }: { historico: LeituraClima[] }) {
  const temps = historico.map((l) => l.temperatura).filter((t): t is number => t !== null);
  if (temps.length < 2) return null;
  const min = Math.min(...temps);
  const amplitude = Math.max(...temps) - min || 1;

  return (
    <View className="gap-1">
      <Text className="text-xs text-ink-muted">Últimas {historico.length} leituras</Text>
      <View className="h-12 flex-row items-end gap-1" accessibilityLabel={`Temperaturas: ${temps.join(", ")} graus`}>
        {historico.map((leitura) => {
          const t = leitura.temperatura;
          const altura = t === null ? 0 : 20 + ((t - min) / amplitude) * 80;
          return (
            <View
              key={leitura.atualizadoEm}
              className="flex-1 rounded-sm"
              style={{ height: `${altura}%`, backgroundColor: colors.warning, opacity: 0.75 }}
            />
          );
        })}
      </View>
      <View className="flex-row justify-between">
        <Text className="text-[11px] text-ink-muted">{dataCurta(historico[0].atualizadoEm)}</Text>
        <Text className="text-[11px] text-ink-muted">{dataCurta(historico[historico.length - 1].atualizadoEm)}</Text>
      </View>
    </View>
  );
}

interface ClimaCardProps {
  clima?: ResumoClima;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  /** O gestor vê também o alerta de chuva e o resumo do período. */
  modo?: "cidadao" | "gestor";
}

/**
 * Clima de Recife da pipeline de dados do grupo:
 * API Radar Meteorológico → MongoDB (bronze) → Neon (prata) → backend → app.
 */
export function ClimaCard({ clima, loading, error, onRetry, modo = "cidadao" }: ClimaCardProps) {
  if (!clima) {
    if (loading) {
      return (
        <Card testID="clima-card">
          <Text className="text-sm text-ink-muted">Carregando o clima de Recife…</Text>
        </Card>
      );
    }
    if (error) {
      return (
        <Pressable testID="clima-card" onPress={onRetry} className="flex-row items-center gap-2 rounded-lg border border-line bg-surface p-3">
          <Ionicons name="cloud-offline-outline" size={16} color={colors.textMuted} />
          <Text className="flex-1 text-xs text-ink-muted">Clima indisponível: {error}</Text>
          {onRetry ? <Text className="text-xs font-semibold text-brand-600">Tentar de novo</Text> : null}
        </Pressable>
      );
    }
    return null;
  }

  const { atual, periodo } = clima;
  const desatualizado = clima.horasDesdeUltimaLeitura >= 24;

  return (
    <Card testID="clima-card" className="gap-4">
      <View className="flex-row items-center gap-4">
        <View className="h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: `${colors.warning}1f` }}>
          <Ionicons name={iconeDaCondicao(atual.condicao)} size={30} color={colors.warning} />
        </View>
        <View className="flex-1">
          <Text className="text-[13px] text-ink-muted">
            Clima em {clima.cidade} - {clima.uf}
          </Text>
          <View className="flex-row items-end gap-2">
            <Text testID="clima-temperatura" className="text-[32px] font-bold leading-9 text-ink">
              {graus(atual.temperatura)}
            </Text>
            <Text className="mb-1 flex-1 text-sm text-ink">{atual.condicao ?? "Sem condição informada"}</Text>
          </View>
        </View>
      </View>

      <View className="flex-row flex-wrap gap-x-5 gap-y-1">
        <Text className="text-[13px] text-ink-muted">
          Máx <Text className="font-semibold text-ink">{graus(atual.temperaturaMaxima)}</Text>
        </Text>
        <Text className="text-[13px] text-ink-muted">
          Mín <Text className="font-semibold text-ink">{graus(atual.temperaturaMinima)}</Text>
        </Text>
        <Text className="text-[13px] text-ink-muted">
          Chuva no dia <Text className="font-semibold text-ink">{atual.chuvaMm ?? 0} mm</Text>
        </Text>
      </View>

      {modo === "gestor" && clima.alertaChuva ? (
        <View testID="clima-alerta-chuva" role="alert" className="flex-row items-start gap-2 rounded-md bg-brand-50 p-3">
          <Ionicons name="water-outline" size={18} color={colors.brand[600]} />
          <Text className="flex-1 text-[13px] text-brand-800">
            Chuva em Recife: espere mais demandas de alagamento, buracos e iluminação nas próximas horas.
          </Text>
        </View>
      ) : null}

      {modo === "gestor" ? (
        <View className="gap-3">
          <HistoricoTemperatura historico={clima.historico} />
          <Text className="text-xs text-ink-muted">
            {periodo.leituras} leituras desde {dataCurta(periodo.inicio)} · média {graus(periodo.temperaturaMedia)} · máxima{" "}
            {graus(periodo.maximaRegistrada)} · {periodo.leiturasComChuva} com chuva
          </Text>
        </View>
      ) : null}

      <View className="flex-row items-center gap-1">
        <Ionicons
          name={desatualizado ? "time-outline" : "checkmark-circle-outline"}
          size={13}
          color={desatualizado ? colors.warning : colors.textMuted}
        />
        <Text className="flex-1 text-[11px] text-ink-muted">
          Atualizado {tempoDesde(clima.horasDesdeUltimaLeitura)} · Radar Meteorológico, via pipeline de dados do Urbanize
        </Text>
      </View>
    </Card>
  );
}
