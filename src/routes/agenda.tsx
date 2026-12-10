import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/components/petflow-shell";
export const Route = createFileRoute("/agenda")({
  head: () => ({
    meta: [
      { title: "PetFlow — Agenda" },
      {
        name: "description",
        content:
          "Seus horários e agendamentos vão encontrar um lugar especial aqui. Seção demonstrativa do PetFlow.",
      },
      { property: "og:title", content: "PetFlow — Agenda" },
      {
        property: "og:description",
        content: "Seus horários e agendamentos vão encontrar um lugar especial aqui.",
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
      title="Agenda"
      description="Seus horários e agendamentos vão encontrar um lugar especial aqui."
    />
  );
}
