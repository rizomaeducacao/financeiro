import {
  AmountDisplay,
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@wealthfolio/ui";
import type { ResumoContracheque } from "../utils/finance";
import { TIPO_LABELS } from "../types";

interface Props {
  resumo: ResumoContracheque;
}

function formatarPct(v: number): string {
  return `${v.toFixed(1).replace(".", ",")}%`;
}

export function PayslipBreakdown({ resumo }: Props) {
  const maxPct = Math.max(...resumo.itens.map((i) => i.percentualBruto), 0.01);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Raio-X do Contracheque</CardTitle>
      </CardHeader>
      <CardContent>
        {resumo.itens.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhum provento ou desconto nesta competência.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="text-right">% do bruto</TableHead>
                <TableHead className="w-[30%]">Impacto</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {resumo.itens.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="font-medium">{item.descricao}</div>
                    <div className="text-xs text-muted-foreground">{item.categoria}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.tipo === "provento" ? "default" : "destructive"}>
                      {TIPO_LABELS[item.tipo]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <AmountDisplay
                      value={item.tipo === "desconto_folha" ? -item.valor : item.valor}
                      currency="BRL"
                      colorFormat
                    />
                  </TableCell>
                  <TableCell className="text-right">{formatarPct(item.percentualBruto)}</TableCell>
                  <TableCell>
                    <Progress value={(item.percentualBruto / maxPct) * 100} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
