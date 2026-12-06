import { AmountDisplay, Card, CardContent } from "@wealthfolio/ui";
import type { ResumoContracheque, ResumoDestinacao } from "../utils/finance";

interface Props {
  resumo: ResumoContracheque;
  destinacao: ResumoDestinacao;
}

function formatarPct(v: number): string {
  return `${v.toFixed(1).replace(".", ",")}%`;
}

export function SummaryCards({ resumo, destinacao }: Props) {
  const cards = [
    {
      titulo: "Salário Bruto",
      sub: "soma dos proventos",
      valor: resumo.totalBruto,
      extra: null as string | null,
    },
    {
      titulo: "Impostos & Descontos em Folha",
      sub: "retido na fonte",
      valor: resumo.totalRetido,
      extra: `${formatarPct(resumo.aliquotaEfetivaTotal)} do bruto`,
    },
    {
      titulo: "Salário Líquido",
      sub: "bruto - retido",
      valor: resumo.salarioLiquido,
      extra: null,
    },
    {
      titulo: "Gastos Pessoais",
      sub: "despesas de consumo",
      valor: destinacao.totalGasto,
      extra: `${formatarPct(destinacao.comprometimentoLiquido)} do líquido`,
    },
    {
      titulo: "Sobra p/ Investimento",
      sub: "potencial de aporte",
      valor: destinacao.sobraLiquida,
      extra: `poupança real ${formatarPct(destinacao.taxaPoupancaReal)}`,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      {cards.map((c) => (
        <Card key={c.titulo}>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{c.titulo}</p>
            <div className="text-lg font-semibold">
              <AmountDisplay value={c.valor} currency="BRL" colorFormat />
            </div>
            <p className="text-xs text-muted-foreground mt-1">{c.extra ?? c.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
