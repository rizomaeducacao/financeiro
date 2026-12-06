import { useState } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@wealthfolio/ui";
import type { AddonContext } from "@wealthfolio/addon-sdk";
import type { Lancamento } from "../types";
import { linhasParaLancamentos, parseCsv, sugerirMapeamento, type CsvMapping } from "../utils/csv";

interface Props {
  ctx: AddonContext;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onImport: (l: Lancamento[]) => void;
}

const CAMPOS: { key: keyof CsvMapping; label: string }[] = [
  { key: "competencia", label: "Competência" },
  { key: "tipo", label: "Tipo" },
  { key: "categoria", label: "Categoria" },
  { key: "descricao", label: "Descrição" },
  { key: "valor", label: "Valor" },
];

export function CsvImportDialog({ ctx, open, onOpenChange, onImport }: Props) {
  const [linhas, setLinhas] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<CsvMapping | null>(null);
  const [erros, setErros] = useState<string[]>([]);
  const [carregando, setCarregando] = useState(false);

  const selecionarArquivo = async () => {
    setCarregando(true);
    try {
      const resultado = await ctx.api.files.openCsvDialog();
      if (!resultado) return;
      const primeiro = Array.isArray(resultado) ? resultado[0] : resultado;
      const texto = String(primeiro);
      const parsed = parseCsv(texto);
      if (parsed.length < 2) {
        ctx.api.toast.error("CSV vazio ou sem linhas de dados.");
        return;
      }
      setLinhas(parsed);
      setMapping(sugerirMapeamento(parsed[0]));
      setErros([]);
    } catch (err) {
      ctx.api.logger.error(`Falha ao importar CSV: ${String(err)}`);
      ctx.api.toast.error("Não foi possível ler o arquivo selecionado.");
    } finally {
      setCarregando(false);
    }
  };

  const confirmar = () => {
    if (!mapping) return;
    const { lancamentos, erros: errs } = linhasParaLancamentos(linhas, mapping);
    setErros(errs);
    if (lancamentos.length === 0) {
      ctx.api.toast.error("Nenhuma linha válida para importar.");
      return;
    }
    onImport(lancamentos);
    ctx.api.toast.success(`${lancamentos.length} lançamento(s) importado(s).`);
    fechar();
  };

  const fechar = () => {
    setLinhas([]);
    setMapping(null);
    setErros([]);
    onOpenChange(false);
  };

  const header = linhas[0] ?? [];
  const preview = linhas.slice(1, 11);

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? onOpenChange(true) : fechar())}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Importar CSV</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Button onClick={selecionarArquivo} disabled={carregando}>
            {carregando ? "Lendo..." : "Selecionar arquivo CSV"}
          </Button>
          {mapping && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {CAMPOS.map((campo) => (
                  <div key={campo.key}>
                    <Label>{campo.label}</Label>
                    <Select
                      value={String(mapping[campo.key])}
                      onValueChange={(v) => setMapping({ ...mapping, [campo.key]: Number(v) })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {header.map((h, i) => (
                          <SelectItem key={i} value={String(i)}>
                            {h || `Coluna ${i + 1}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
              <div className="border rounded-lg overflow-auto max-h-64">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {CAMPOS.map((c) => (
                        <TableHead key={c.key}>{c.label}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {preview.map((linha, i) => (
                      <TableRow key={i}>
                        {CAMPOS.map((c) => (
                          <TableCell key={c.key}>{linha[mapping[c.key]] ?? ""}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {erros.length > 0 && (
                <div className="text-xs text-amber-600 max-h-24 overflow-auto">
                  {erros.map((e, i) => (
                    <div key={i}>{e}</div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={fechar}>
            Cancelar
          </Button>
          <Button onClick={confirmar} disabled={!mapping || linhas.length < 2}>
            Confirmar importação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
