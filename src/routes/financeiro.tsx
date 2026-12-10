import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/components/petflow-shell";
export const Route = createFileRoute("/financeiro")({
  head: () => ({
    meta: [
      { title: "PetFlow — Financeiro" },
      {
        name: "description",
        content:
          "Seu caixa, recebimentos e pendências terão uma visão clara aqui. Seção demonstrativa do PetFlow.",
      },
      { property: "og:title", content: "PetFlow — Financeiro" },
      {
        property: "og:description",
        content: "Seu caixa, recebimentos e pendências terão uma visão clara aqui.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return (
    <PlaceholderPage
      title="Financeiro"
      description="Seu caixa, recebimentos e pendências terão uma visão clara aqui."
    />
  );
}
