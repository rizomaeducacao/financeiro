import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { AddonContext } from "@wealthfolio/addon-sdk";
import {
  AmountDisplay,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@wealthfolio/ui";
import { Download, FileUp, Plus } from "lucide-react";
import { useLancamentos } from "../hooks/useLancamentos";
import {
  competenciaAtual,
  competenciasDisponiveis,
  consolidadoAnual,
  criarLancamento,
  resumoContracheque,
  resumoDestinacao,
  rotuloCompetencia,
} from "../utils/finance";
import { lancamentosParaCsv } from "../utils/csv";
import { SummaryCards } from "../components/SummaryCards";
import { PeriodSelector } from "../components/PeriodSelector";
import { PayslipBreakdown } from "../components/PayslipBreakdown";
import { AllocationBlock } from "../components/AllocationBlock";
import { LancamentoFormDialog } from "../components/LancamentoFormDialog";
import { CsvImportDialog } from "../components/CsvImportDialog";
import type { Lancamento } from "../types";

function formatarPct(v: number): string {
  return `${v.toFixed(1).replace(".", ",")}%`;
}

export function ContrachequePage({ ctx }: { ctx: AddonContext }) {
  const { lancamentos, carregado, adicionar, atualizar, remover, importar } =
    useLancamentos(ctx);
  const [modo, setModo] = useState<"mensal" | "anual">("mensal");
  const [competencia, setCompetencia] = useState<string>(competenciaAtual());
  const [formAberto, setFormAberto] = useState(false);
  const [editando, setEditando] = useState<Lancamento | null>(null);
  const [importAberto, setImportAberto] = useState(false);

  const { data: accounts = [] } = useQuery({
    queryKey: ["contracheque-accounts"],
    queryFn: () => ctx.api.accounts.getAll(),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const doMes = useMemo(
    () => lancamentos.filter((l) => l.competencia === competencia),
    [lancamentos, competencia],
  );
  const resumo = useMemo(() => resumoContracheque(doMes), [doMes]);
  const destinacao = useMemo(
    () => resumoDestinacao(doMes, resumo.salarioLiquido),
    [doMes, resumo],
  );
  const ano = competencia.slice(0, 4);
  const anual = useMemo(() => consolidadoAnual(lancamentos, ano), [lancamentos, ano]);
  const competencias = useMemo(() => competenciasDisponiveis(lancamentos), [lancamentos]);

  const salvarLancamento = (l: Lancamento) => {
    if (editando) {
      atualizar(l);
      ctx.api.toast.success("Lançamento atualizado.");
    } else {
      adicionar(criarLancamento(l));
      ctx.api.toast.success("Lançamento adicionado.");
    }
    setEditando(null);
  };

  const exportarBackup = async () => {
    const csv = lancamentosParaCsv(lancamentos);
    await ctx.api.files.openSaveDialog(csv, `contracheque-backup-${competenciaAtual()}.csv`);
    ctx.api.toast.success("Backup CSV exportado.");
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Contracheque</h1>
          <p className="text-sm text-muted-foreground">
            {modo === "mensal" ? rotuloCompetencia(competencia) : `Consolidado anual de ${ano}`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setImportAberto(true)}>
            <FileUp className="h-4 w-4 mr-1" /> Importar CSV
          </Button>
          <Button variant="outline" onClick={exportarBackup} disabled={lancamentos.length === 0}>
            <Download className="h-4 w-4 mr-1" /> Exportar Backup CSV
          </Button>
          <Button
            onClick={() => {
              setEditando(null);
              setFormAberto(true);
            }}
          >
            <Plus className="h-4 w-4 mr-1" /> Novo Lançamento
          </Button>
        </div>
      </div>

      <PeriodSelector
        modo={modo}
        onModoChange={setModo}
        competencia={competencia}
        onCompetenciaChange={setCompetencia}
        competencias={competencias}
      />

      {!carregado ? (
        <p className="text-sm text-muted-foreground">Carregando dados...</p>
      ) : modo === "mensal" ? (
        <>
          <SummaryCards resumo={resumo} destinacao={destinacao} />
          <PayslipBreakdown resumo={resumo} />
          <AllocationBlock
            destinacao={destinacao}
            accounts={accounts}
            onEdit={(l) => {
              setEditando(l);
              setFormAberto(true);
            }}
            onDelete={(id) => {
              remover(id);
              ctx.api.toast.info("Lançamento excluído.");
            }}
          />
        </>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Consolidado Anual — {anual.ano}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Métrica</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="text-right">%</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>Total bruto recebido ({anual.meses} meses)</TableCell>
                  <TableCell className="text-right">
                    <AmountDisplay value={anual.totalBruto} currency="BRL" />
                  </TableCell>
                  <TableCell className="text-right">—</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Total retido na fonte (IRRF, INSS, taxas)</TableCell>
                  <TableCell className="text-right">
                    <AmountDisplay value={anual.totalRetido} currency="BRL" />
                  </TableCell>
                  <TableCell className="text-right">
                    {formatarPct(anual.aliquotaEfetivaTotal)} do bruto
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Total líquido recebido</TableCell>
                  <TableCell className="text-right">
                    <AmountDisplay value={anual.totalLiquido} currency="BRL" />
                  </TableCell>
                  <TableCell className="text-right">—</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Total gasto em consumo</TableCell>
                  <TableCell className="text-right">
                    <AmountDisplay value={anual.totalGasto} currency="BRL" />
                  </TableCell>
                  <TableCell className="text-right">
                    {formatarPct(
                      anual.totalLiquido > 0 ? (anual.totalGasto / anual.totalLiquido) * 100 : 0,
                    )}{" "}
                    do líquido
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Poupado / aportado no ano</TableCell>
                  <TableCell className="text-right">
                    <AmountDisplay value={anual.sobraLiquida} currency="BRL" colorFormat />
                  </TableCell>
                  <TableCell className="text-right">
                    poupança real {formatarPct(anual.taxaPoupancaReal)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <LancamentoFormDialog
        open={formAberto}
        onOpenChange={(v) => {
          setFormAberto(v);
          if (!v) setEditando(null);
        }}
        competenciaPadrao={competencia}
        lancamento={editando}
        onSave={salvarLancamento}
      />
      <CsvImportDialog
        ctx={ctx}
        open={importAberto}
        onOpenChange={setImportAberto}
        onImport={importar}
      />
    </div>
  );
}
