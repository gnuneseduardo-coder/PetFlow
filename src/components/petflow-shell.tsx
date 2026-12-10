import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  PawPrint,
  LayoutDashboard,
  CalendarDays,
  Users,
  Scissors,
  Wallet,
  Settings,
  ChevronRight,
  Menu,
  Bell,
  Search,
  Store,
  X,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
export const navigation = [
  { title: "Visão geral", path: "/" as const, icon: LayoutDashboard },
  { title: "Agenda", path: "/agenda" as const, icon: CalendarDays },
  { title: "Clientes e pets", path: "/clientes" as const, icon: Users },
  { title: "Atendimentos", path: "/atendimentos" as const, icon: Scissors },
  { title: "Financeiro", path: "/financeiro" as const, icon: Wallet },
  { title: "Serviços", path: "/servicos" as const, icon: PawPrint },
  { title: "Configurações", path: "/configuracoes" as const, icon: Settings },
];
export function PetFlowShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [menu, setMenu] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const current = navigation.find((n) => n.path === pathname)?.title ?? "PetFlow";
  return (
    <>
      <div className={`mobile-shade ${menu ? "open" : ""}`} onClick={() => setMenu(false)} />
      <aside className={`app-sidebar ${menu ? "open" : ""}`} aria-label="Navegação principal">
        <Link to="/" className="brand" onClick={() => setMenu(false)}>
          <span className="brand-mark">
            <PawPrint size={24} />
          </span>
          PetFlow<span className="text-secondary text-lg">.</span>
        </Link>
        <div className="sidebar-label">ESPAÇO DE TRABALHO</div>
        <nav>
          {navigation.map((n) => (
            <Link
              key={n.path}
              to={n.path}
              className={`nav-item ${pathname === n.path ? "active" : ""}`}
              aria-current={pathname === n.path ? "page" : undefined}
              onClick={() => setMenu(false)}
            >
              <n.icon />
              <span>{n.title}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="studio">
            <span className="studio-icon">
              <Store size={18} />
            </span>
            <div>
              <strong className="text-xs">Studio Pet da Dani</strong>
              <small>Seu espaço de cuidado</small>
            </div>
          </div>
          <div className="sidebar-version">PetFlow © 2026 · Protótipo visual</div>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div className="breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label={menu ? "Fechar menu" : "Abrir menu"}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </Button>
            <span>Seu negócio</span>
            <ChevronRight size={12} />
            <strong>{current}</strong>
          </div>
          <div className="topbar-actions">
            <form
              className="search-field"
              onSubmit={(e) => {
                e.preventDefault();
                setSearchOpen(true);
              }}
            >
              <Search size={16} />
              <input
                aria-label="Buscar no PetFlow"
                placeholder="Buscar no PetFlow..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </form>
            <Button
              variant="ghost"
              size="icon"
              className="icon-notification"
              aria-label="Ver notificações"
              onClick={() => setNotifications(true)}
            >
              <Bell size={18} />
            </Button>
            <div className="h-6 border-l border-border mx-1" />
            <span className="avatar" aria-label="Avatar ilustrativo de Dani">
              D
            </span>
            <span className="profile-name text-xs">
              Dani <span className="text-muted-foreground">⌄</span>
            </span>
          </div>
        </header>
        {children}
      </div>
      <Dialog open={notifications} onOpenChange={setNotifications}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Suas notificações</DialogTitle>
            <DialogDescription>Pendências fictícias do dia de demonstração.</DialogDescription>
          </DialogHeader>
          <div className="form-note">
            Luna aguarda confirmação do horário das 14h.
            <br />O atendimento de Thor tem R$ 85,00 em aberto.
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Busca de demonstração</DialogTitle>
            <DialogDescription>Resultados para “{search || "todos os itens"}”.</DialogDescription>
          </DialogHeader>
          <div className="form-note">
            A busca completa estará disponível em uma próxima etapa. Explore as seções abaixo.
          </div>
          {navigation
            .filter(
              (n) =>
                !search ||
                n.title.toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR")),
            )
            .map((n) => (
              <Button variant="outline" asChild key={n.path}>
                <Link to={n.path} onClick={() => setSearchOpen(false)}>
                  <n.icon />
                  {n.title}
                  <ChevronRight />
                </Link>
              </Button>
            ))}
        </DialogContent>
      </Dialog>
    </>
  );
}
export function DemoBadge() {
  return (
    <span className="demo-pill">
      <span className="demo-dot" />
      Dados de demonstração
    </span>
  );
}
export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  const item = navigation.find((n) => n.title === title);
  const Icon = item?.icon ?? Sparkles;
  return (
    <main className="page-content">
      <div className="page-heading">
        <div>
          <h1>{title}</h1>
          <p>Um novo espaço para simplificar sua rotina.</p>
        </div>
        <DemoBadge />
      </div>
      <section className="empty-page">
        <span className="empty-icon">
          <Icon size={32} strokeWidth={1.5} />
        </span>
        <span className="demo-pill">Em breve no PetFlow</span>
        <h2>O cuidado está nos detalhes.</h2>
        <p>{description} Esta seção ainda não possui funcionalidades neste protótipo.</p>
        <Button asChild>
          <Link to="/">
            <ArrowLeft />
            Voltar ao Dashboard
          </Link>
        </Button>
      </section>
    </main>
  );
}
