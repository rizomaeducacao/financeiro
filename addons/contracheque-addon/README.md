# Contracheque Addon

Addon para o Wealthfolio que gerencia seu **contracheque mensal**, a carga de **impostos e descontos retidos na fonte** e a **destinação do salário líquido** em gastos e aportes.

## Arquitetura em 2 camadas

1. **Apuração do contracheque (bruto → líquido):** proventos (`provento`) menos descontos em folha/tributos (`desconto_folha`: IRRF, INSS, previdência complementar, sindicato, coparticipação etc.). Métricas: total bruto, total retido na fonte, alíquota efetiva total e por tributo, salário líquido.
2. **Destinação do salário líquido:** despesas de consumo (`despesa_consumo`) pagas com o líquido, agrupadas por categoria. Métricas: total gasto no mês, comprometimento do líquido, sobra líquida (potencial de aporte) e taxa de poupança real. Impostos nunca entram na camada 2.

## Recursos

- Filtro por competência (mês/ano) e visão **Consolidado Anual**.
- 5 cards de resumo: bruto, impostos/descontos em folha, líquido, gastos pessoais e sobra para investimento.
- Raio-X do contracheque: cada provento/desconto com valor e impacto % sobre o bruto.
- Destinação do líquido por categoria de gasto + contas de investimento cadastradas (via `accounts.getAll`).
- Importação de CSV (`;` ou `,`, valores `1.234,56` ou `1234.56`) com pré-visualização e mapeamento ajustável de colunas.
- Edição manual (novo/editar/excluir) e exportação de backup CSV.
- Persistência exclusiva via `ctx.api.storage` (sem `localStorage`).

## Desenvolvimento

```bash
# o pnpm-workspace.yaml local isola o addon do monorepo e permite o build do esbuild
pnpm install
pnpm dev:server   # http://localhost:3001 com hot reload
pnpm type-check
pnpm bundle       # gera o pacote .zip para instalar no Wealthfolio
```

Se o pnpm ainda resolver o workspace da raiz, force o isolamento com a flag:

```bash
pnpm install --ignore-workspace
pnpm bundle --ignore-workspace
```
