import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AddonContext, AddonEnableFunction } from "@wealthfolio/addon-sdk";
import { ContrachequePage } from "./pages/ContrachequePage";

let addonCtx: AddonContext | undefined;

const ContrachequeRoute = () => (
  <QueryClientProvider client={addonCtx!.api.query.getClient() as QueryClient}>
    <ContrachequePage ctx={addonCtx!} />
  </QueryClientProvider>
);

const enable: AddonEnableFunction = (ctx) => {
  addonCtx = ctx;

  ctx.router.add({
    id: "contracheque",
    path: "/addons/contracheque-addon",
    component: ContrachequeRoute,
  });

  ctx.api.logger.info("Contracheque addon carregado");

  ctx.onDisable(() => {
    addonCtx = undefined;
  });
};

export default enable;
