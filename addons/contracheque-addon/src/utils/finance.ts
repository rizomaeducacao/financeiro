import type { Lancamento, TipoLancamento } from "../types";
import { novoId } from "../types";

export interface ItemRaioX {
  id: string;
  descricao: string;
  categoria: string;
  tipo: TipoLancamento;
  valor: number;
  percentualBruto: number;
}

export interface ResumoContracheque {
  totalBruto: number;
  totalRetido: number;
  aliquotaEfetivaTotal: number;
  salarioLiquido: number;
  itens: ItemRaioX[];
}

export interface CategoriaGasto {
  categoria: string;
  total: number;
  percentualLiquido: number;
  lancamentos: Lancamento[];
}

export interface ResumoDestinacao {
  totalGasto: number;
  comprometimentoLiquido: number;
  sobraLiquida: number;
  taxaPoupancaReal: number;
  porCategoria: CategoriaGasto[];
}

export interface ResumoAnual {
  ano: string;
  totalBruto: number;
  totalRetido: number;
  aliquotaEfetivaTotal: number;
  totalLiquido: number;
  totalGasto: number;
  sobraLiquida: number;
  taxaPoupancaReal: number;
  meses: number;
}

function soma(lista: Lancamento[]): number {
  return lista.reduce((acc, l) => acc + l.valor, 0);
}

export function resumoContracheque(lancamentos: Lancamento[]): ResumoContracheque {
  const proventos = lancamentos.filter((l) => l.tipo === "provento");
  const descontos = lancamentos.filter((l) => l.tipo === "desconto_folha");
  const totalBruto = soma(proventos);
  const totalRetido = soma(descontos);
  const aliquotaEfetivaTotal = totalBruto > 0 ? (totalRetido / totalBruto) * 100 : 0;

  const agregar = (lista: Lancamento[]): ItemRaioX[] => {
    const mapa = new Map<string, ItemRaioX>();
    for (const l of lista) {
      const chave = `${l.tipo}::${l.categoria}::${l.descricao}`;
      const existente = mapa.get(chave);
      if (existente) {
        existente.valor += l.valor;
      } else {
        mapa.set(chave, {
          id: l.id,
          descricao: l.descricao,
          categoria: l.categoria,
          tipo: l.tipo,
          valor: l.valor,
          percentualBruto: 0,
        });
      }
    }
    const itens = [...mapa.values()];
    for (const item of itens) {
      item.percentualBruto = totalBruto > 0 ? (item.valor / totalBruto) * 100 : 0;
    }
    return itens.sort((a, b) => b.valor - a.valor);
  };

  return {
    totalBruto,
    totalRetido,
    aliquotaEfetivaTotal,
    salarioLiquido: totalBruto - totalRetido,
    itens: [...agregar(proventos), ...agregar(descontos)],
  };
}

export function resumoDestinacao(
  lancamentos: Lancamento[],
  salarioLiquido: number,
): ResumoDestinacao {
  const despesas = lancamentos.filter((l) => l.tipo === "despesa_consumo");
  const totalGasto = soma(despesas);
  const porCategoriaMapa = new Map<string, Lancamento[]>();
  for (const l of despesas) {
    const lista = porCategoriaMapa.get(l.categoria) ?? [];
    lista.push(l);
    porCategoriaMapa.set(l.categoria, lista);
  }
  const porCategoria: CategoriaGasto[] = [...porCategoriaMapa.entries()]
    .map(([categoria, lista]) => {
      const total = soma(lista);
      return {
        categoria,
        total,
        percentualLiquido: salarioLiquido > 0 ? (total / salarioLiquido) * 100 : 0,
        lancamentos: lista.sort((a, b) => b.valor - a.valor),
      };
    })
    .sort((a, b) => b.total - a.total);

  const sobraLiquida = salarioLiquido - totalGasto;
  return {
    totalGasto,
    comprometimentoLiquido: salarioLiquido > 0 ? (totalGasto / salarioLiquido) * 100 : 0,
    sobraLiquida,
    taxaPoupancaReal: salarioLiquido > 0 ? (sobraLiquida / salarioLiquido) * 100 : 0,
    porCategoria,
  };
}

export function consolidadoAnual(lancamentos: Lancamento[], ano: string): ResumoAnual {
  const doAno = lancamentos.filter((l) => l.competencia.startsWith(ano));
  const resumo = resumoContracheque(doAno);
  const destinacao = resumoDestinacao(doAno, resumo.salarioLiquido);
  const meses = new Set(doAno.map((l) => l.competencia)).size;
  return {
    ano,
    totalBruto: resumo.totalBruto,
    totalRetido: resumo.totalRetido,
    aliquotaEfetivaTotal: resumo.aliquotaEfetivaTotal,
    totalLiquido: resumo.salarioLiquido,
    totalGasto: destinacao.totalGasto,
    sobraLiquida: destinacao.sobraLiquida,
    taxaPoupancaReal: destinacao.taxaPoupancaReal,
    meses,
  };
}

export function competenciaAtual(): string {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  return `${agora.getFullYear()}-${mes}`;
}

export function competenciasDisponiveis(lancamentos: Lancamento[]): string[] {
  const set = new Set<string>([competenciaAtual()]);
  for (const l of lancamentos) set.add(l.competencia);
  return [...set].sort((a, b) => b.localeCompare(a));
}

export function rotuloCompetencia(competencia: string): string {
  const [ano, mes] = competencia.split("-");
  const meses = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
  ];
  const nomeMes = meses[Number(mes) - 1] ?? mes;
  return `${nomeMes} ${ano}`;
}

export function tipoValido(valor: string): valor is TipoLancamento {
  return valor === "provento" || valor === "desconto_folha" || valor === "despesa_consumo";
}

export function criarLancamento(dados: Omit<Lancamento, "id" | "criadoEm">): Lancamento {
  return { ...dados, id: novoId(), criadoEm: new Date().toISOString() };
}
