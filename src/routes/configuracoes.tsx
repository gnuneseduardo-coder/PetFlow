import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/components/petflow-shell";
export const Route = createFileRoute("/configuracoes")({
  head: () => ({
    meta: [
      { title: "PetFlow — Configurações" },
      {
        name: "description",
        content:
          "As preferências do seu espaço estarão reunidas aqui. Seção demonstrativa do PetFlow.",
      },
      { property: "og:title", content: "PetFlow — Configurações" },
      {
        property: "og:description",
        content: "As preferências do seu espaço estarão reunidas aqui.",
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
      title="Configurações"
      description="As preferências do seu espaço estarão reunidas aqui."
    />
  );
}
