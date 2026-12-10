import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/components/petflow-shell";
export const Route = createFileRoute("/clientes")({
  head: () => ({
    meta: [
      { title: "PetFlow — Clientes e pets" },
      {
        name: "description",
        content:
          "Cada tutor e cada pet terão seu histórico de cuidado reunido aqui. Seção demonstrativa do PetFlow.",
      },
      { property: "og:title", content: "PetFlow — Clientes e pets" },
      {
        property: "og:description",
        content: "Cada tutor e cada pet terão seu histórico de cuidado reunido aqui.",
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
      title="Clientes e pets"
      description="Cada tutor e cada pet terão seu histórico de cuidado reunido aqui."
    />
  );
}
