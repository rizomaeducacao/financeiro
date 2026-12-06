import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@wealthfolio/ui";
import type { Lancamento, TipoLancamento } from "../types";
import { CATEGORIAS_DESPESA_CONSUMO, TIPO_LABELS } from "../types";
import { parseValorMonetario } from "../utils/csv";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  competenciaPadrao: string;
  lancamento?: Lancamento | null;
  onSave: (l: Lancamento) => void;
}

const TIPOS: TipoLancamento[] = ["provento", "desconto_folha", "despesa_consumo"];

export function LancamentoFormDialog({
  open,
  onOpenChange,
  competenciaPadrao,
  lancamento,
  onSave,
}: Props) {
  const [competencia, setCompetencia] = useState(competenciaPadrao);
  const [tipo, setTipo] = useState<TipoLancamento>("provento");
  const [categoria, setCategoria] = useState("");
  const [descricao, setDescricao] = useState("");
  const [valorRaw, setValorRaw] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (open) {
      setCompetencia(lancamento?.competencia ?? competenciaPadrao);
      setTipo(lancamento?.tipo ?? "provento");
      setCategoria(lancamento?.categoria ?? "");
      setDescricao(lancamento?.descricao ?? "");
      setValorRaw(lancamento ? lancamento.valor.toFixed(2).replace(".", ",") : "");
      setErro("");
    }
  }, [open, lancamento, competenciaPadrao]);

  const salvar = () => {
    if (!/^\d{4}-\d{2}$/.test(competencia)) {
      setErro("Competência deve estar no formato AAAA-MM (ex.: 2026-12).");
      return;
    }
    if (!descricao.trim()) {
      setErro("Informe a descrição.");
      return;
    }
    if (!categoria.trim()) {
      setErro("Informe a categoria.");
      return;
    }
    const valor = parseValorMonetario(valorRaw);
    if (valor === null || valor <= 0) {
      setErro("Valor inválido. Use formato 1.234,56 ou 1234.56.");
      return;
    }
    onSave({
      id: lancamento?.id ?? "",
      competencia,
      tipo,
      categoria: categoria.trim(),
      descricao: descricao.trim(),
      valor,
      criadoEm: lancamento?.criadoEm ?? new Date().toISOString(),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{lancamento ? "Editar lançamento" : "Novo lançamento"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Competência (AAAA-MM)</Label>
            <Input
              value={competencia}
              onChange={(e) => setCompetencia(e.target.value)}
              placeholder="2026-12"
            />
          </div>
          <div>
            <Label>Tipo</Label>
            <Select value={tipo} onValueChange={(v) => setTipo(v as TipoLancamento)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIPOS.map((t) => (
                  <SelectItem key={t} value={t}>
                    {TIPO_LABELS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Categoria</Label>
            {tipo === "despesa_consumo" ? (
              <Select value={categoria} onValueChange={(v) => setCategoria(v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a categoria" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIAS_DESPESA_CONSUMO.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                placeholder="Ex.: IRRF, INSS, Salário base"
              />
            )}
          </div>
          <div>
            <Label>Descrição</Label>
            <Input
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex.: Salário base, Supermercado"
            />
          </div>
          <div>
            <Label>Valor (R$)</Label>
            <Input
              value={valorRaw}
              onChange={(e) => setValorRaw(e.target.value)}
              placeholder="1.234,56"
            />
          </div>
          {erro && <p className="text-sm text-red-600">{erro}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={salvar}>{lancamento ? "Salvar" : "Adicionar"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
