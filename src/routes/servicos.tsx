import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/components/petflow-shell";
export const Route = createFileRoute("/servicos")({
  head: () => ({
    meta: [
      { title: "PetFlow — Serviços" },
      {
        name: "description",
        content:
          "Organize os serviços e os cuidados oferecidos pelo seu banho e tosa. Seção demonstrativa do PetFlow.",
      },
      { property: "og:title", content: "PetFlow — Serviços" },
      {
        property: "og:description",
        content: "Organize os serviços e os cuidados oferecidos pelo seu banho e tosa.",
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
      title="Serviços"
      description="Organize os serviços e os cuidados oferecidos pelo seu banho e tosa."
    />
  );
}
