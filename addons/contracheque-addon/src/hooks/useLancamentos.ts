import { useCallback, useEffect, useState } from "react";
import type { AddonContext } from "@wealthfolio/addon-sdk";
import { STORAGE_KEY, type Lancamento } from "../types";

export function useLancamentos(ctx: AddonContext) {
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    let ativo = true;
    ctx.api.storage
      .get(STORAGE_KEY)
      .then((raw) => {
        if (!ativo) return;
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as Lancamento[];
            if (Array.isArray(parsed)) setLancamentos(parsed);
          } catch (err) {
            ctx.api.logger.error(`Falha ao ler storage: ${String(err)}`);
          }
        }
        setCarregado(true);
      })
      .catch((err) => {
        if (!ativo) return;
        ctx.api.logger.error(`Storage indisponível: ${String(err)}`);
        setCarregado(true);
      });
    return () => {
      ativo = false;
    };
  }, [ctx]);

  const persistir = useCallback(
    async (lista: Lancamento[]) => {
      setLancamentos(lista);
      await ctx.api.storage.set(STORAGE_KEY, JSON.stringify(lista));
    },
    [ctx],
  );

  const adicionar = useCallback(
    async (l: Lancamento) => {
      await persistir([...lancamentos, l]);
    },
    [lancamentos, persistir],
  );

  const atualizar = useCallback(
    async (l: Lancamento) => {
      await persistir(lancamentos.map((x) => (x.id === l.id ? l : x)));
    },
    [lancamentos, persistir],
  );

  const remover = useCallback(
    async (id: string) => {
      await persistir(lancamentos.filter((x) => x.id !== id));
    },
    [lancamentos, persistir],
  );

  const importar = useCallback(
    async (novos: Lancamento[]) => {
      await persistir([...lancamentos, ...novos]);
    },
    [lancamentos, persistir],
  );

  return { lancamentos, carregado, adicionar, atualizar, remover, importar };
}
