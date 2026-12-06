import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@wealthfolio/ui";
import { rotuloCompetencia } from "../utils/finance";

interface Props {
  modo: "mensal" | "anual";
  onModoChange: (m: "mensal" | "anual") => void;
  competencia: string;
  onCompetenciaChange: (c: string) => void;
  competencias: string[];
}

export function PeriodSelector({
  modo,
  onModoChange,
  competencia,
  onCompetenciaChange,
  competencias,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Tabs value={modo} onValueChange={(v) => onModoChange(v as "mensal" | "anual")}>
        <TabsList>
          <TabsTrigger value="mensal">Mensal</TabsTrigger>
          <TabsTrigger value="anual">Consolidado Anual</TabsTrigger>
        </TabsList>
      </Tabs>
      <Select value={competencia} onValueChange={(v) => { if (v) onCompetenciaChange(v); }}>
        <SelectTrigger className="w-[220px]">
          <SelectValue placeholder="Competência" />
        </SelectTrigger>
        <SelectContent>
          {competencias.map((c) => (
            <SelectItem key={c} value={c}>
              {rotuloCompetencia(c)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
