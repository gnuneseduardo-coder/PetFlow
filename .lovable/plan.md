# PetFlow — fundação multi-tenant

## 1. Auditoria do projeto atual

**Somente análise:** nenhum código da aplicação foi alterado, serviço provisionado ou migração executada. Implementação depende da revisão deste plano.

| Área verificada | Estado atual |
| --- | --- |
| Estrutura | TanStack Start, React 19, TypeScript, Router/Query e Tailwind. `PetFlowShell` envolve `Outlet` na raiz; sete destinos em arquivos próprios. |
| Dashboard | Interface construída com imagem, indicadores, tabela, filtro local, quadro de status, alertas e ações rápidas. |
| Dados | Cinco pets em array local. Indicadores, contagens e financeiro escritos separadamente, sem agregações reais nem reconciliação garantida. |
| Identidade | Saudação, avatar e “Studio Pet da Dani” ilustrativos, sem conta/empresa cadastrada. Data atualizada no navegador. |
| Formulários | `DemoForm` mostra sucesso local sem salvar, enviar ou atualizar agenda. Serviços e data inicial são demonstrativos. |
| Outras telas | Agenda, clientes/pets, atendimentos, financeiro, serviços e configurações usam `PlaceholderPage`, sem funções operacionais. |
| Busca/notificações | Busca filtra destinos; notificações são fictícias. Sem integrações externas. |
| Visual | Tokens em `src/styles.css`, regras desktop/mobile, foco e redução de movimento. Preservar; sem nova inspeção visual em navegador nesta análise. |
| Dados/acesso | Inventário sem integrações, migrações ou funções de negócio. Configuração informada confirma Cloud não conectado. Servidor tem erros/CSRF, não autorização operacional. |
| Testes | Um teste de resolução de `/`; sem cobertura de negócio/isolamento. Não executado nesta auditoria estática. |

Remotos locais da infraestrutura Lovable **não comprovam conexão ao GitHub oficial**. Confirmar sincronização. A regra atual de demonstração sem persistência será atualizada explicitamente apenas para módulos que se tornarem reais.

## 2. Direção recomendada

Banco relacional compartilhado no **Lovable Cloud**, empresa explícita em cada registro operacional e RLS obrigatório. Começar com uma empresa, usando a arquitetura das futuras empresas.

Separar **identidade**, **vínculo ativo** e **papel por vínculo**. Uma conta poderá participar de várias empresas com permissões diferentes. Empresa selecionada orienta a interface, não concede acesso. Dani não será administradora global do SaaS.

Fora desta fundação: cobrança SaaS, acesso global de suporte e integrações de WhatsApp/pagamentos.

## 3. Modelo relacional — detalhes técnicos

Tabelas propostas, não existentes. UUIDs, criação/atualização e autoria onde aplicável. Toda tabela operacional terá `tenant_id NOT NULL` e índices por empresa/consulta.

| Tabela | Campos e relações essenciais |
| --- | --- |
| `tenants` | Nome, fuso, ativo/arquivado. Documentos somente se necessários. |
| Identidades de autenticação | Usuários/credenciais gerenciados pelo Cloud; nenhuma tabela paralela de senhas. |
| `profiles` — condicional | `user_id` com FK à identidade e exclusão em cascata; nome/avatar/preferências se confirmados. Sem papéis; acesso inicialmente só pelo titular. |
| `tenant_memberships` | Empresa, usuário, ativo/inativo, nome profissional opcional; unicidade empresa/usuário. Nome profissional evita divulgar perfil global à equipe. |
| `tenant_member_roles` | Empresa, vínculo, papel; FK composta ao vínculo. Proposta: um papel vigente por membro. Papéis separados de perfil/metadados editáveis. |
| `tutors` | Empresa, nome, contatos mínimos confirmados, ativo/arquivado. Tutor é cliente, não login; sem unicidade global de contatos. |
| `pets` | Empresa, tutor principal, nome, espécie, raça/nascimento opcionais, observações e ativo/arquivado. Tutor único é proposta a confirmar. |
| `services` | Empresa, nome, preço-base/duração opcionais, ativo/arquivado. Valores em centavos inteiros. |
| `appointments` | Empresa, pet, tutor responsável naquela reserva, início/fim em `timestamptz`, profissional por vínculo opcional, estado e notas. |
| `appointment_items` | Empresa, reserva, serviço, quantidade e snapshots de nome/preço/duração acordados. Catálogo atualizado não muda o passado. |
| `care_sessions` | Empresa, reserva opcional/única quando presente, pet, tutor, profissional, estado, horários efetivos e notas. Proposta: até um atendimento por reserva; avulsos a confirmar. |
| `care_session_items` | Empresa, atendimento, serviço e snapshots executados; preserva diferenças entre reservado e realizado. |
| `care_session_events` | Empresa, atendimento, autor por vínculo, instante, estados anterior/novo e nota. Histórico append-only gerado junto à alteração. |
| `financial_entries` | Empresa, receita/despesa, descrição, valor, competência, vencimento opcional, atendimento/tutor opcionais, estado e autoria. Estados a confirmar. |
| `financial_settlements` — condicional | Empresa, lançamento, valor, instante e meio de pagamento opcional. Recomendado para baixas parciais; confirmar antes da migração financeira. |
| `audit_events` | Empresa, autor, ação, entidade/id e instante das alterações sensíveis. Escrita confiável sem senhas/tokens ou dados pessoais desnecessários. |

**Integridade:** pais com `UNIQUE (tenant_id, id)`; FKs compostas em todas as relações, inclusive responsáveis/itens/financeiro. Exemplo: `pets(tenant_id, tutor_id) → tutors(tenant_id, id)`. Relações opcionais exigem colunas coerentes. Conhecer um UUID não permite relacionar empresas diferentes.

`tenant_id` imutável em UPDATE; autoria confiável. Preferir arquivamento e FKs restritivas para preservar histórico; exclusão/retenção a confirmar. Instantes com timezone; “hoje” calculado no fuso da empresa.

## 4. Permissões e isolamento

### Matriz proposta, ainda não política de negócio aprovada

| Ação na própria empresa | Proprietária | Administradora | Profissional/colaboradora |
| --- | --- | --- | --- |
| Consultar operação/histórico | Todos | Todos | Equipe ou atribuídos: confirmar |
| Criar/editar tutores, pets, agenda e atendimentos | Sim | Sim | Proposta: no escopo autorizado; confirmar |
| Consultar serviços | Sim | Sim | Sim |
| Alterar serviços/preços | Sim | Sim | Negado inicialmente; confirmar |
| Consultar/alterar financeiro | Sim | Sim | Negado inicialmente; confirmar |
| Gerir equipe | Sim | Proposta: só colaboradoras; confirmar | Não |
| Transferir propriedade/encerrar empresa | Com salvaguardas | Não | Não |

**Nenhum papel acessa empresa sem vínculo ativo.** Dani terá acesso integral às consultas e registros da operação dela, respeitando integridade do histórico. Administradora de empresa não administra o SaaS.

### RLS e defesa em profundidade — detalhes técnicos

- RLS em todas as tabelas públicas; sem acesso anônimo operacional. Mesma migração: `CREATE TABLE → GRANT` mínimo para `authenticated` e necessário para `service_role → ENABLE RLS → CREATE POLICY`. Grants não substituem RLS.
- Helpers validam `auth.uid()`, empresa, vínculo ativo e papel no banco; nunca papel global. Evitar recursão com helpers limitados `SECURITY DEFINER`, caminho de busca fixo e execução revogada de `public`/`anon`.
- SELECT exige vínculo/permissão; INSERT usa `WITH CHECK`; UPDATE valida linha antiga (`USING`) e nova (`WITH CHECK`); DELETE conforme política aprovada. Unificar condições por operação/papel, sem sobreposição.
- Arquivados continuam legíveis a quem pode consultar histórico. Revogar vínculo bloqueia novas chamadas, inclusive por API direta.
- Bloquear criação de vínculo/papel próprio, autoelevação e reativação direta. Gestão de equipe/propriedade em operações autorizadas e transacionais; bloqueio concorrente impede retirada da última proprietária.
- Adesão futura cria empresa + vínculo + papel proprietária atomicamente para a pessoa autenticada, sem indicar outro proprietário arbitrariamente.
- Funções internas: `createServerFn`, `requireSupabaseAuth` e cliente da sessão sujeito a RLS. Cliente privilegiado só para exceções autorizadas, dentro do handler, nunca em consultas comuns ou para descobrir papéis.
- Rotas privadas no layout autenticado; login público fora da navegação operacional. Preservar shell e uma única `/`, sem duplicação. Proteção da página não substitui autorização do endpoint.
- Cache inclui usuário/empresa/filtros; cancelar/limpar ao sair ou trocar empresa. Respostas privadas sem cache público. Nada de autorização por `localStorage`, credenciais fixas ou email especial da Dani.

## 5. Cadastro seguro da Dani

1. Confirmar email, método de entrada, necessidade de perfil, nome/fuso da empresa; nunca pedir senha pelo chat.
2. Após autorização para implementar, ativar Cloud/provedor. Email/senha requer habilitação explícita; manter confirmação de email, sem autoconfirmação silenciosa.
3. Dani cria/verifica conta ou aceita convite; vincular pelo UUID verificado, não pelo nome.
4. Bootstrap controlado, idempotente e transacional cria empresa inicial, vínculo ativo e papel proprietária. Sem endpoint público de seed e sem dar propriedade a todo cadastro.
5. Validar com conta normal da Dani e segunda empresa: acesso integral à própria operação, nenhum acesso global.

Futuras gestoras reutilizam criação transacional e convite autorizado, sem exceção exclusiva para Dani.

## 6. Sequência de implementação e migrações

1. **Confirmações/GitHub:** resolver decisões e verificar repositório oficial/sincronização. Lovable principal; Codex como apoio de revisão, sem substituir ambiente ou alterar schema fora do fluxo gerenciado.
2. **001 — fundação:** ativar Cloud; empresas, vínculos, papéis, helpers, auditoria, grants/RLS. Perfil/trigger só se confirmado. Testar isolamento antes dos dados reais.
3. **Acesso:** entrada/saída, recuperação se email/senha, contexto de empresa e bootstrap da Dani. Não migrar mocks como registros reais.
4. **002 — cadastros:** tutores, pets e serviços com FKs/grants/RLS; substituir telas/formulários correspondentes.
5. **003 — agenda:** reservas/itens e regras aprovadas; substituir lista/indicador de agenda do dashboard preservando visual.
6. **004 — atendimentos:** sessões/itens/eventos transacionais; substituir quadro/contagens pelas fontes reais.
7. **005 — financeiro:** lançamentos/baixas se aprovadas; definir fórmulas antes de trocar resumo/pendências.
8. **Consolidação:** identidade/empresa, busca/alertas reais, testes desktop/mobile e revisão de segurança antes do uso real.

Cada etapa inclui validações, índices, testes e leitura de volta após salvar. Em módulo real, ausência vira estado vazio e falha vira erro: **nunca fallback para mocks**. Durante transição, sinalizar módulos demo, sem misturar totais reais/fictícios. Seeds só em testes/SQL explícito. Migrações versionadas, aditivas quando possível, com recuperação e sem apagar histórico automaticamente.

## 7. Confirmações necessárias

- **Perfis:** precisam armazenar nome de exibição, avatar, preferências ou outros dados de usuário? Define `profiles`; papéis ficam separados.
- **Dani/empresa:** email, login, nome real e fuso; nome atual é ilustrativo.
- **Equipe:** agenda inteira ou atribuídos; edição de cadastros/preços/financeiro; papéis que administradoras podem gerir.
- **Operação:** um/vários tutores por pet; avulsos/múltiplos atendimentos por reserva; profissionais; capacidade/sobreposição; cancelamento/falta/remarcação e transições. Os cinco status visuais não validam essas regras.
- **Financeiro:** faturamento/recebido/a receber; competência versus caixa; baixas parciais, despesas, descontos, cancelamentos/estornos e meios de pagamento. R$ 685/R$ 560/R$ 125 não definem fórmulas.
- **Dados pessoais:** contatos necessários, correção, arquivamento, exclusão e retenção.
- **GitHub:** repositório oficial e sincronização, sem presumir conexão pelos remotos locais.

## 8. Critérios de aceite

Testar duas empresas, proprietárias, colaboradora e pessoa sem vínculo: impedir SELECT/INSERT/UPDATE/DELETE cruzados, FKs cruzadas, troca de `tenant_id`, autoelevação, reativação e acesso após revogação. Testar API/funções, não só botões. Confirmar cache isolado, histórico imutável, concorrência na última proprietária e rollback composto. Dani deve cadastrar tutor/pet, agendar, registrar atendimento/lançamento e encontrar tudo novamente na interface. Nenhum dado demonstrativo vira registro real.
