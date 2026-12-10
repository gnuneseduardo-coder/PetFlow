import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Scissors,
  CircleCheck,
  Wallet,
  Plus,
  ArrowUpRight,
  ChevronRight,
  Clock3,
  PawPrint,
  Users,
  ArrowRight,
  CircleAlert,
  Check,
  Sun,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/petflow-shell";
import { DemoForm, type DemoFormKind } from "@/components/demo-form";
import golden from "@/assets/golden.asset.json";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PetFlow — Visão geral do seu banho e tosa" },
      {
        name: "description",
        content:
          "Organize a rotina de banho e tosa com a visão geral PetFlow. Protótipo demonstrativo com agenda, atendimentos e resumo financeiro.",
      },
      { property: "og:title", content: "PetFlow — Visão geral" },
      {
        property: "og:description",
        content:
          "Uma rotina mais leve. Um cuidado ainda melhor. Conheça o Dashboard demonstrativo PetFlow.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});
const pets = [
  {
    time: "09:00",
    name: "Thor",
    breed: "Golden retriever",
    tutor: "Mariana Costa",
    service: "Banho e tosa",
    status: "Entregue",
    slug: "entregue",
  },
  {
    time: "09:30",
    name: "Mel",
    breed: "Shih-tzu",
    tutor: "Rafael Lima",
    service: "Banho e tosa",
    status: "Pronto",
    slug: "pronto",
  },
  {
    time: "10:00",
    name: "Bento",
    breed: "Spitz alemão",
    tutor: "Camila Alves",
    service: "Banho + hidratação",
    status: "Em atendimento",
    slug: "em-atendimento",
  },
  {
    time: "10:30",
    name: "Nina",
    breed: "Poodle",
    tutor: "Pedro Santos",
    service: "Tosa higiênica",
    status: "Recebido",
    slug: "recebido",
  },
  {
    time: "11:00",
    name: "Luna",
    breed: "Yorkshire",
    tutor: "Ana Oliveira",
    service: "Banho e tosa",
    status: "Agendado",
    slug: "agendado",
  },
];
function Dashboard() {
  const [form, setForm] = useState<DemoFormKind | null>(null);
  const [filter, setFilter] = useState(false);
  const [date, setDate] = useState("Quinta-feira, 10 de dezembro de 2026");
  useEffect(() => {
    const value = new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
    setDate(value.charAt(0).toUpperCase() + value.slice(1));
  }, []);
  const shown = filter
    ? pets.filter((p) => p.status === "Agendado" || p.status === "Recebido")
    : pets;
  return (
    <main className="page-content">
      <div className="page-heading">
        <div>
          <div className="flex items-center gap-3">
            <h1>
              Bom dia, Dani{" "}
              <Sun size={23} className="inline text-gold ml-1 mb-1" strokeWidth={1.5} />
            </h1>
          </div>
          <p>{date}</p>
        </div>
        <div className="flex items-center gap-15">
          <span className="heading-action">
            <DemoBadge />
          </span>
          <Button className="heading-action" onClick={() => setForm("appointment")}>
            <Plus />
            Novo agendamento
          </Button>
        </div>
      </div>
      <section className="welcome-band">
        <div>
          <div className="flex items-center gap-2 text-primary text-[10px] mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            CUIDADO QUE FLUI
          </div>
          <h2>Um dia organizado. Pets bem cuidados.</h2>
          <p>
            Você tem <strong>12 agendamentos</strong> para hoje.
            <br />
            Vamos fazer deste um ótimo dia, uma patinha de cada vez.
          </p>
        </div>
        <PawPrint size={47} className="welcome-paw" />
        <img
          className="welcome-photo"
          src={golden.url}
          alt="Golden retriever em um dia de cuidado"
        />
      </section>
      <div className="md:hidden mb-4">
        <DemoBadge />
      </div>
      <section className="stats-grid" aria-label="Indicadores demonstrativos do dia">
        {[
          {
            label: "Agendamentos de hoje",
            value: "12",
            note: "4 horários ainda disponíveis",
            icon: CalendarDays,
          },
          {
            label: "Pets em atendimento",
            value: "3",
            note: "Tudo fluindo por aqui",
            icon: Scissors,
          },
          {
            label: "Atendimentos concluídos",
            value: "5",
            note: "5 pets prontos para brilhar",
            icon: CircleCheck,
          },
          {
            label: "Faturamento do dia",
            value: "R$ 685,00",
            note: "R$ 560,00 já recebidos",
            icon: Wallet,
          },
        ].map((s, i) => (
          <article className="stat-card" key={s.label}>
            <div className="stat-top">
              <span>{s.label}</span>
              <span className={`stat-icon ${i === 3 ? "gold" : ""}`}>
                <s.icon size={17} strokeWidth={1.6} />
              </span>
            </div>
            <div className="stat-value">{s.value}</div>
            <p className="stat-note">
              {i === 3 ? (
                <ArrowUpRight size={12} />
              ) : (
                <span className="h-1 w-1 rounded-full bg-primary" />
              )}
              {s.note}
            </p>
          </article>
        ))}
      </section>
      <div className="dashboard-grid">
        <div>
          <section>
            <div className="section-head">
              <div>
                <h2>
                  <CalendarDays />
                  Agenda do dia <span className="count-badge">12</span>
                </h2>
                <p className="section-subtitle">Cada horário, um cuidado especial.</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                aria-pressed={filter}
                onClick={() => setFilter(!filter)}
              >
                <SlidersHorizontal size={12} />
                {filter ? "Todos os horários" : "Próximos horários"}
              </Button>
            </div>
            <div className="agenda-wrap">
              <table className="agenda-table">
                <thead>
                  <tr>
                    <th>HORÁRIO</th>
                    <th>PET</th>
                    <th>TUTOR</th>
                    <th>SERVIÇO</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((p) => (
                    <tr key={p.name}>
                      <td>{p.time}</td>
                      <td>
                        <div className="pet-cell">
                          <span className="pet-avatar">
                            {p.name === "Thor" ? (
                              <img src={golden.url} alt="" />
                            ) : (
                              <PawPrint size={16} strokeWidth={1.5} />
                            )}
                          </span>
                          <div>
                            <strong>{p.name}</strong>
                            <small>{p.breed}</small>
                          </div>
                        </div>
                      </td>
                      <td className="text-muted-foreground">{p.tutor}</td>
                      <td>{p.service}</td>
                      <td>
                        <span className={`status ${p.slug}`}>{p.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-bottom">
              <span>
                {filter ? "2 próximos horários demonstrativos" : "Mostrando 5 de 12 agendamentos"}
              </span>
              <Button variant="link" size="sm" asChild>
                <Link to="/agenda">
                  Ver agenda completa
                  <ArrowRight size={12} />
                </Link>
              </Button>
            </div>
          </section>
          <section className="section-spaced">
            <div className="section-head">
              <div>
                <h2>
                  <Scissors />
                  Fluxo de atendimentos
                </h2>
                <p className="section-subtitle">Do primeiro oi até a volta para casa.</p>
              </div>
              <Button variant="link" size="sm" asChild>
                <Link to="/atendimentos">
                  Ver todos
                  <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="workflow-grid">
              {["Agendado", "Recebido", "Em atendimento", "Pronto", "Entregue"].map((status, i) => {
                const p = pets.find((p) => p.status === status);
                return (
                  <div className="workflow-column" key={status}>
                    <div className="workflow-title">
                      {status}
                      <span>{[4, 1, 3, 1, 4][i]}</span>
                    </div>
                    {p ? (
                      <article className="workflow-pet">
                        <strong>{p.name}</strong>
                        <p>{p.service}</p>
                        <small>
                          {status === "Entregue" ? <Check size={11} /> : <Clock3 size={11} />}
                          {status === "Entregue" ? "Até a próxima!" : p.time}
                        </small>
                      </article>
                    ) : (
                      <div className="workflow-pet">
                        <p>Nenhum pet por aqui.</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
        <aside className="right-column" aria-label="Ações e resumo do dia">
          <section>
            <div className="section-head">
              <h2>Ações rápidas</h2>
            </div>
            <div className="quick-actions">
              <Button onClick={() => setForm("appointment")}>
                <Plus />
                Novo agendamento
                <ChevronRight />
              </Button>
              <Button variant="outline" onClick={() => setForm("register")}>
                <Users />
                Cadastrar tutor e pet
                <ChevronRight />
              </Button>
              <Button variant="outline" onClick={() => setForm("service")}>
                <Scissors />
                Registrar atendimento
                <ChevronRight />
              </Button>
            </div>
          </section>
          <section className="section-spaced">
            <div className="section-head">
              <h2>
                Pontos de atenção <span className="count-badge">2</span>
              </h2>
            </div>
            <div className="alert-item">
              <CircleAlert />
              <div>
                <strong>Confirmação pendente</strong>
                <p>
                  Luna · Banho e tosa
                  <br />
                  Hoje, às 14h — aguardando o tutor.
                </p>
                <Button variant="link" size="sm" asChild className="h-6 px-0 text-[10px]">
                  <Link to="/agenda">
                    Ver agendamento
                    <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="alert-item">
              <Wallet />
              <div>
                <strong>Pagamento em aberto</strong>
                <p>
                  Thor · Mariana Costa
                  <br />
                  <span className="text-gold">R$ 85,00</span> a receber.
                </p>
                <Button variant="link" size="sm" asChild className="h-6 px-0 text-[10px]">
                  <Link to="/financeiro">
                    Ver financeiro
                    <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            </div>
          </section>
          <section className="section-spaced">
            <div className="section-head">
              <h2>Seu dia em números</h2>
              <Wallet size={17} className="text-muted-foreground" />
            </div>
            <p className="finance-label">Faturamento de hoje</p>
            <div className="finance-total">R$ 685,00</div>
            <p className="finance-label">Um bom dia para o seu negócio.</p>
            <div className="finance-bar" aria-hidden="true">
              <span />
            </div>
            <div className="finance-row">
              <span>
                <i className="legend-dot" />
                Recebido
              </span>
              <strong>R$ 560,00</strong>
            </div>
            <div className="finance-row">
              <span>
                <i className="legend-dot pending" />A receber
              </span>
              <strong>R$ 125,00</strong>
            </div>
            <p className="finance-foot">Valores fictícios · Nenhum pagamento real</p>
          </section>
        </aside>
      </div>
      <footer className="page-footer">
        <span>
          Feito para cuidar de quem cuida. <PawPrint size={10} className="inline ml-1" />
        </span>
        <span>PetFlow · Todos os dados são demonstrativos</span>
      </footer>
      <DemoForm key={form ?? "closed"} kind={form} onClose={() => setForm(null)} />
    </main>
  );
}
