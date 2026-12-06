export type TipoLancamento = "provento" | "desconto_folha" | "despesa_consumo";

export interface Lancamento {
  id: string;
  competencia: string;
  tipo: TipoLancamento;
  categoria: string;
  descricao: string;
  valor: number;
  criadoEm: string;
}

export const CATEGORIAS_DESPESA_CONSUMO = [
  "Moradia & Contas Fixas",
  "Mercado & Alimentação",
  "Transporte",
  "Lazer & Ingressos",
  "Saúde & Cuidados",
  "Outros",
] as const;

export const TIPO_LABELS: Record<TipoLancamento, string> = {
  provento: "Provento",
  desconto_folha: "Desconto em folha / Tributo",
  despesa_consumo: "Despesa de consumo",
};

export const STORAGE_KEY = "contracheque.lancamentos.v1";

export function novoId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
