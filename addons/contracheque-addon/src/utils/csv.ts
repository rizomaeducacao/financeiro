import type { Lancamento, TipoLancamento } from "../types";
import { criarLancamento, tipoValido } from "./finance";

export function detectarDelimitador(primeiraLinha: string): string {
  const pontoVirgula = (primeiraLinha.match(/;/g) ?? []).length;
  const virgula = (primeiraLinha.match(/,/g) ?? []).length;
  return pontoVirgula >= virgula ? ";" : ",";
}

export function parseCsv(texto: string): string[][] {
  const linhas = texto
    .replace(/^﻿/, "")
    .split(/\r?\n/)
    .filter((l) => l.trim() !== "");
  if (linhas.length === 0) return [];
  const delimitador = detectarDelimitador(linhas[0]);
  return linhas.map((linha) => separarLinha(linha, delimitador));
}

function separarLinha(linha: string, delimitador: string): string[] {
  const campos: string[] = [];
  let atual = "";
  let dentroAspas = false;
  for (let i = 0; i < linha.length; i++) {
    const ch = linha[i];
    if (ch === '"') {
      if (dentroAspas && linha[i + 1] === '"') {
        atual += '"';
        i++;
      } else {
        dentroAspas = !dentroAspas;
      }
    } else if (ch === delimitador && !dentroAspas) {
      campos.push(atual.trim());
      atual = "";
    } else {
      atual += ch;
    }
  }
  campos.push(atual.trim());
  return campos;
}

export function parseValorMonetario(raw: string): number | null {
  if (!raw) return null;
  let s = raw.trim().replace(/[R$\s]/g, "");
  const temVirgula = s.includes(",");
  const temPonto = s.includes(".");
  if (temVirgula && temPonto) {
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else {
      s = s.replace(/,/g, "");
    }
  } else if (temVirgula) {
    s = s.replace(",", ".");
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function formatarValorCsv(valor: number): string {
  return valor.toFixed(2).replace(".", ",");
}

export interface CsvMapping {
  competencia: number;
  tipo: number;
  categoria: number;
  descricao: number;
  valor: number;
}

const SINONIMOS: Record<keyof CsvMapping, string[]> = {
  competencia: ["competencia", "mes", "periodo", "data"],
  tipo: ["tipo", "natureza"],
  categoria: ["categoria", "grupo", "rubrica"],
  descricao: ["descricao", "historico", "item", "lancamento"],
  valor: ["valor", "quantia", "amount", "total"],
};

function normalizarTexto(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export function sugerirMapeamento(header: string[]): CsvMapping {
  const mapa: CsvMapping = {
    competencia: 0,
    tipo: 1,
    categoria: 2,
    descricao: 3,
    valor: header.length - 1,
  };
  const usados = new Set<number>();
  (Object.keys(SINONIMOS) as (keyof CsvMapping)[]).forEach((campo) => {
    const idx = header.findIndex(
      (h, i) => !usados.has(i) && SINONIMOS[campo].includes(normalizarTexto(h)),
    );
    if (idx >= 0) {
      mapa[campo] = idx;
      usados.add(idx);
    }
  });
  return mapa;
}

export function normalizarTipo(raw: string): TipoLancamento {
  const s = normalizarTexto(raw);
  if (
    s.includes("desconto") ||
    s.includes("tributo") ||
    s.includes("imposto") ||
    s.includes("irrf") ||
    s.includes("inss")
  ) {
    return "desconto_folha";
  }
  if (s.includes("despesa") || s.includes("gasto") || s.includes("consumo")) {
    return "despesa_consumo";
  }
  return "provento";
}

function normalizarCompetencia(raw: string): string | null {
  const s = raw.trim();
  const m1 = s.match(/^(\d{4})[-/](\d{1,2})$/);
  if (m1) return `${m1[1]}-${m1[2].padStart(2, "0")}`;
  const m2 = s.match(/^(\d{1,2})[-/](\d{4})$/);
  if (m2) return `${m2[2]}-${m2[1].padStart(2, "0")}`;
  return null;
}

export function linhasParaLancamentos(
  linhas: string[][],
  mapping: CsvMapping,
): { lancamentos: Lancamento[]; erros: string[] } {
  const corpo = linhas.slice(1);
  const lancamentos: Lancamento[] = [];
  const erros: string[] = [];
  corpo.forEach((linha, i) => {
    const cel = (idx: number) => (idx >= 0 && idx < linha.length ? linha[idx] : "");
    const valor = parseValorMonetario(cel(mapping.valor));
    const competenciaRaw = cel(mapping.competencia).trim();
    const competencia = /^\d{4}-\d{2}$/.test(competenciaRaw)
      ? competenciaRaw
      : normalizarCompetencia(competenciaRaw);
    if (valor === null || valor === 0) {
      erros.push(`Linha ${i + 2}: valor inválido "${cel(mapping.valor)}"`);
      return;
    }
    if (!competencia) {
      erros.push(`Linha ${i + 2}: competência inválida "${competenciaRaw}"`);
      return;
    }
    const tipoRaw = cel(mapping.tipo);
    lancamentos.push(
      criarLancamento({
        competencia,
        tipo: tipoValido(tipoRaw) ? tipoRaw : normalizarTipo(tipoRaw),
        categoria: cel(mapping.categoria) || "Outros",
        descricao: cel(mapping.descricao) || cel(mapping.categoria) || "Lançamento",
        valor: Math.abs(valor),
      }),
    );
  });
  return { lancamentos, erros };
}

export function lancamentosParaCsv(lancamentos: Lancamento[]): string {
  const cabecalho = "competencia;tipo;categoria;descricao;valor";
  const linhas = lancamentos
    .slice()
    .sort(
      (a, b) =>
        a.competencia.localeCompare(b.competencia) || a.descricao.localeCompare(b.descricao),
    )
    .map((l) =>
      [l.competencia, l.tipo, l.categoria, l.descricao, formatarValorCsv(l.valor)]
        .map((c) => (c.includes(";") || c.includes('"') ? `"${c.replace(/"/g, '""')}"` : c))
        .join(";"),
    );
  return [cabecalho, ...linhas].join("\n");
}
