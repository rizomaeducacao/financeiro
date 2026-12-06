import { useState } from "react";
import {
  AmountDisplay,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Progress,
} from "@wealthfolio/ui";
import { ChevronDown, Pencil, Trash2 } from "lucide-react";
import type { Account } from "@wealthfolio/addon-sdk";
import type { ResumoDestinacao } from "../utils/finance";
import type { Lancamento } from "../types";

interface Props {
  destinacao: ResumoDestinacao;
  accounts: Account[];
  onEdit: (l: Lancamento) => void;
  onDelete: (id: string) => void;
}

function formatarPct(v: number): string {
  return `${v.toFixed(1).replace(".", ",")}%`;
}

export function AllocationBlock({ destinacao, accounts, onEdit, onDelete }: Props) {
  const [abertas, setAbertas] = useState<Set<string>>(new Set());
  const toggle = (cat: string) => {
    setAbertas((prev) => {
      const novo = new Set(prev);
      if (novo.has(cat)) novo.delete(cat);
      else novo.add(cat);
      return novo;
    });
  };
  const contasAtivas = accounts.filter((a) => a.isActive !== false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Destinação do Salário Líquido</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {destinacao.porCategoria.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma despesa de consumo nesta competência.
            </p>
          ) : (
            destinacao.porCategoria.map((cat) => (
              <Collapsible
                key={cat.categoria}
                open={abertas.has(cat.categoria)}
                onOpenChange={() => toggle(cat.categoria)}
              >
                <div className="border rounded-lg p-3">
                  <CollapsibleTrigger asChild>
                    <button className="w-full flex items-center justify-between text-left">
                      <div className="flex-1 mr-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium">{cat.categoria}</span>
                          <span>
                            <AmountDisplay value={cat.total} currency="BRL" /> ·{" "}
                            {formatarPct(cat.percentualLiquido)} do líquido
                          </span>
                        </div>
                        <Progress value={Math.min(cat.percentualLiquido, 100)} />
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform ${abertas.has(cat.categoria) ? "rotate-180" : ""}`}
                      />
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="mt-3 space-y-2">
                      {cat.lancamentos.map((l) => (
                        <div
                          key={l.id}
                          className="flex items-center justify-between text-sm border-b pb-1"
                        >
                          <div>
                            <span>{l.descricao}</span>
                            <Badge variant="outline" className="ml-2">
                              {l.competencia}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <AmountDisplay value={l.valor} currency="BRL" />
                            <Button variant="ghost" size="icon" onClick={() => onEdit(l)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => onDelete(l.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            ))
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Contas de Investimento</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-muted-foreground mb-2">
            Sobra líquida:{" "}
            <AmountDisplay value={destinacao.sobraLiquida} currency="BRL" colorFormat />
          </p>
          {contasAtivas.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma conta cadastrada no Wealthfolio.
            </p>
          ) : (
            contasAtivas.map((a) => (
              <div key={a.id} className="border rounded-lg p-3">
                <div className="font-medium text-sm">{a.name}</div>
                <div className="text-xs text-muted-foreground">
                  {a.accountType} · {a.currency}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
