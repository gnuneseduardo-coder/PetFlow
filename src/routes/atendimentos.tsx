import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/components/petflow-shell";
export const Route = createFileRoute("/atendimentos")({
  head: () => ({
    meta: [
      { title: "PetFlow — Atendimentos" },
      {
        name: "description",
        content:
          "Acompanhe cada etapa do cuidado, da chegada até a entrega. Seção demonstrativa do PetFlow.",
      },
      { property: "og:title", content: "PetFlow — Atendimentos" },
      {
        property: "og:description",
        content: "Acompanhe cada etapa do cuidado, da chegada até a entrega.",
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
      title="Atendimentos"
      description="Acompanhe cada etapa do cuidado, da chegada até a entrega."
    />
  );
}
