# PetFlow — fundação de dados e permissões multi-tenant

## 1. Auditoria do projeto atual

**Somente análise e proposta:** nenhum arquivo da aplicação foi alterado, nenhum serviço foi provisionado e nenhuma migração foi executada. A implementação depende da revisão deste plano.

| Área verificada | O que existe / o que é demonstração |
| --- | --- |
| Estrutura | TanStack Start, React 19, TypeScript, Router/Query e Tailwind. Navegação compartilhada em `PetFlowShell`, envolvendo `Outlet` na raiz; sete destinos em arquivos próprios. |
| Dashboard | Interface construída, imagem, indicadores, tabela, filtro local, quadro de status, alertas e ações rápidas. |
| Dados | Cinco pets em array local. Indicadores, contagens do quadro e valores financeiros escritos separadamente; não são agregações nem necessariamente reconciliam. |
| Identidade | Saudação, avatar e “Studio Pet da Dani” ilustrativos, sem conta/empresa cadastrada. A data é atualizada no navegador. |
| Formulários | `DemoForm` mostra sucesso local, sem salvar, enviar ou atualizar agenda. Serviços e data inicial são demonstrativos. |
| Outras telas | Agenda, clientes/pets, atendimentos, financeiro, serviços e configurações usam `PlaceholderPage`, sem funcionalidades operacionais. |
| Busca/notificações | Busca filtra destinos de navegação; notificações exibem pendências fictícias, sem integrações. |
| Visual | Tokens em `src/styles.css`, regras desktop/mobile, foco e redução de movimento. Preservar; não foi repetida a inspeção visual em navegador nesta análise. |
| Dados/acesso | Inventário sem integrações, migrações ou funções de negócio. Configuração informada confirma Cloud não conectado. Servidor tem tratamento de erros e CSRF, não autenticação/autorização operacional. |
| Testes | Um teste de resolução de `/`; sem cobertura de negócio ou isolamento. Nenhum teste foi executado nesta auditoria estática. |

Os remotos locais são da infraestrutura Lovable: **não comprovam conexão ao GitHub oficial**. Confirmar sincronização antes da etapa funcional. A regra atual de demonstração sem persistência será atualizada explicitamente apenas para módulos que se tornarem reais.

## 2. Direção recomendada

Banco relacional compartilhado no **Lovable Cloud**, com empresa explícita em todos os registros operacionais e isolamento obrigatório por RLS. Começar com uma empresa, usando a mesma arquitetura das futuras empresas.

Separar identidade, vínculo ativo com empresa e papel por vínculo. Uma pessoa poderá participar de várias empresas com permissões diferentes. Empresa selecionada orienta a interface, **não concede acesso**. Dani não será administradora global do SaaS.

Ficam fora desta fundação: cobrança SaaS, acesso global de suporte e integrações de WhatsApp/pagamentos.

## 3. Modelo relacional — proposta técnica

Nomes abaixo são propostas, não tabelas existentes. UUIDs; criação/atualização e autoria onde aplicável. Toda tabela operacional terá `tenant_id NOT NULL` e índices por empresa/consulta.

| Tabela | Campos e relações principais |
| --- | --- |
| `tenants` | `id`, nome de exibição, fuso, ativo/arquivado. Documentos somente se necessários. |
| Usuários de autenticação | Identidade/credenciais gerenciadas pelo Cloud; nenhuma tabela paralela de senhas. |
| `profiles` — condicional | `user_id` ligado à identidade com exclusão em cascata; nome/avatar/preferências se confirmados. Sem papéis; leitura/edição inicialmente só pelo titular. |
| `tenant_memberships` | `id`, empresa, usuário, ativo/inativo, nome profissional opcional; unicidade empresa/usuário. Nome profissional permite mostrar equipe sem expor perfil global. |
| `tenant_member_roles` | Empresa, vínculo e papel; FK composta ao vínculo da mesma empresa. Proposta: um papel vigente por membro. Papéis separados de perfil/metadados editáveis. |
| `tutors` | Empresa, nome, contatos mínimos confirmados, ativo/arquivado. Tutor é cliente, não usuário com login; sem unicidade global de email/telefone. |
| `pets` | Empresa, tutor principal, nome, espécie, raça/nascimento opcionais, observações necessárias e ativo/arquivado. Tutor único por pet depende de confirmação. |
| `services` | Empresa, nome, preço-base/duração estimada opcionais e ativo/arquivado. Valores em centavos inteiros. |
| `appointments` | Empresa, pet, tutor responsável naquela reserva, início/fim em `timestamptz`, profissional por vínculo opcional, estado e notas. |
| `appointment_items` | Empresa, reserva, serviço, quantidade e snapshots de nome/preço/duração acordados. Catálogo atualizado não muda reservas antigas. |
| `care_sessions` | Empresa, reserva opcional e única quando presente, pet, tutor, profissional, estado, horários efetivos e notas. Proposta: até um atendimento por reserva; atendimento avulso a confirmar. |
| `care_session_items` | Empresa, atendimento, serviço e snapshots executados; registra diferenças entre reservado e realizado. |
| `care_session_events` | Empresa, atendimento, autor por vínculo, instante, estado anterior/novo e nota. Histórico append-only gerado junto à alteração, não editável pelo navegador. |
| `financial_entries` | Empresa, receita/despesa, descrição, valor, competência, vencimento opcional, atendimento/tutor opcionais, estado e autoria. Estados dependem da política financeira. |
| `financial_settlements` — a confirmar | Empresa, lançamento, valor, instante e meio de pagamento opcional. Recomendado para baixas parciais; não é integração de pagamentos. |
| `audit_events` | Empresa, autor, ação, entidade/id e instante de alterações sensíveis. Escrita confiável, sem tokens/senhas ou cópias desnecessárias de dados pessoais. |

**Integridade:** pais operacionais com `UNIQUE (tenant_id, id)`; FKs compostas em todas as relações, por exemplo `pets(tenant_id, tutor_id) → tutors(tenant_id, id)`. Aplicar a responsáveis, itens, atendimento e financeiro. Relações opcionais exigem pares coerentes, sem uma coluna preenchida e outra nula. Assim, conhecer um UUID não permite relacionar empresas diferentes.

`tenant_id` imutável em UPDATE; autoria preenchida por mecanismo confiável. Preferir arquivamento e FKs restritivas para preservar histórico; exclusão definitiva/retenção a confirmar. Instantes armazenados com timezone; “hoje” calculado no fuso da empresa.

## 4. Permissões e isolamento

### Matriz proposta, sujeita à confirmação de negócio

| Ação na própria empresa | Proprietária | Administradora | Profissional/colaboradora |
| --- | --- | --- | --- |
| Consultar operação/histórico | Todos | Todos | Equipe inteira ou atribuídos: confirmar |
| Criar/editar tutores, pets, agenda e atendimentos | Sim | Sim | Proposta: sim no escopo autorizado; confirmar |
| Consultar serviços | Sim | Sim | Sim |
| Alterar serviços/preços | Sim | Sim | Negado inicialmente; confirmar |
| Consultar/alterar financeiro | Sim | Sim | Negado inicialmente; confirmar |
| Gerir equipe | Sim | Proposta: apenas colaboradoras; confirmar | Não |
| Transferir propriedade/encerrar empresa | Sim, com salvaguardas | Não | Não |

Todos: **nenhum acesso a empresa sem vínculo ativo**. Dani será proprietária, com acesso integral às consultas e registros da operação dela, respeitando integridade do histórico. Administradora de empresa não é administradora do SaaS.

### RLS e defesa em profundidade — detalhes técnicos

- RLS em todas as tabelas públicas; dados operacionais sem acesso anônimo. Na mesma migração: `CREATE TABLE → GRANT` mínimo a `authenticated` e privilégios necessários a `service_role → ENABLE RLS → CREATE POLICY`. GRANT não substitui RLS.
- Helpers validam `auth.uid()`, empresa, vínculo ativo e papel no banco; nunca papel global. Para evitar recursão em vínculos/papéis: helpers pequenos `SECURITY DEFINER`, caminho de busca fixo, SQL limitado e execução revogada de `public`/`anon`.
- SELECT exige vínculo/permissão; INSERT usa `WITH CHECK`; UPDATE valida linha antiga com `USING` e nova com `WITH CHECK`; DELETE depende da política aprovada. Unificar condições por operação/papel, sem políticas sobrepostas.
- Arquivados continuam legíveis para quem pode consultar histórico; políticas explícitas. Revogação do vínculo bloqueia novas chamadas, inclusive por API direta.
- Ninguém pode criar seu próprio vínculo/papel, promover-se ou reativar-se diretamente. Gestão de equipe/criação de empresa/transferência em operações autorizadas e transacionais. Impedir remoção da última proprietária, inclusive em concorrência, com bloqueio transacional.
- Adesão futura cria empresa + vínculo + papel proprietária atomicamente para o usuário autenticado, sem permitir indicar outro proprietário arbitrariamente.
- Funções internas com `createServerFn`, `requireSupabaseAuth` e cliente da sessão sujeito a RLS. Cliente privilegiado somente em tarefas excepcionais autorizadas, dentro do handler; nunca em consultas comuns ou para descobrir o papel do solicitante.
- Rotas privadas no layout autenticado; login público fora da navegação operacional. Preservar shell e uma única rota `/`, sem duplicação pública/privada. Proteção da página não substitui autorização do endpoint.
- Cache inclui usuário + empresa + filtros; cancelar/limpar ao sair ou trocar empresa. Respostas privadas sem cache público. Nada de autorização por `localStorage`, credenciais fixas ou email especial da Dani.

## 5. Cadastro seguro da Dani

1. Confirmar email, método de entrada, necessidade de perfil, nome/fuso da empresa; nunca pedir senha pelo chat.
2. Após autorização para implementar, ativar Cloud e provedor escolhido. Email/senha exige habilitação explícita; manter confirmação de email, sem autoconfirmação silenciosa.
3. Dani cria/verifica conta ou aceita convite. Vincular pelo UUID verificado da identidade, não por nome digitado.
4. Bootstrap controlado, idempotente e transacional cria empresa inicial, vínculo ativo e papel proprietária. Sem endpoint público de seed e sem dar esse papel a todo novo cadastro.
5. Validar acesso com conta normal da Dani e testar segunda empresa: acesso integral à própria operação, nenhum acesso global.

Futuras gestoras usam o mesmo fluxo transacional de criação e convite autorizado; não uma exceção exclusiva para Dani.

## 6. Implementação e migrações, em ordem

1. **Confirmações e código:** resolver itens abaixo e conferir GitHub oficial/sincronização. Lovable principal; Codex como apoio de revisão, sem substituir ambiente ou alterar schema fora do fluxo gerenciado.
2. **Migração 001 — fundação:** ativar Cloud; empresas, vínculos, papéis, helpers, auditoria, grants e RLS. Perfil/trigger só se confirmado. Testar isolamento antes dos dados reais.
3. **Acesso:** entrada/saída, recuperação se email/senha, contexto de empresa e bootstrap da Dani. Não migrar mocks como dados reais.
4. **Migração 002 — cadastros:** tutores, pets e serviços, com FKs/grants/RLS; substituir telas e formulários correspondentes.
5. **Migração 003 — agenda:** reservas/itens e regras aprovadas; trocar lista/indicador de agenda do dashboard preservando visual.
6. **Migração 004 — atendimentos:** sessões/itens/eventos e alterações transacionais; substituir quadro/contagens com fontes reais.
7. **Migração 005 — financeiro:** lançamentos e baixas se aprovadas; definir fórmulas antes de trocar resumo/pendências financeiras.
8. **Consolidação:** identidade/empresa dinâmicas, busca/alertas reais, testes desktop/mobile e revisão de segurança antes do uso real.

Cada etapa inclui validações, índices, testes e leitura de volta após salvar. Em módulo real, ausência vira estado vazio e falha vira erro: **nunca fallback para mocks**. Durante transição, sinalizar módulos demo separadamente, sem misturar totais reais/fictícios. Seeds só em testes e SQL explícito. Migrações versionadas, preferencialmente aditivas, com recuperação e sem apagar histórico automaticamente.

## 7. Confirmações necessárias antes das etapas correspondentes

- **Perfis:** precisam armazenar nome de exibição, avatar, preferências ou outros dados de usuário? Define criar ou não `profiles`; papéis ficam separados.
- **Dani/empresa:** email, método de login, nome real e fuso. O nome atual do negócio é ilustrativo.
- **Equipe:** agenda inteira ou atribuídos; edição de cadastros/preços/financeiro; quais papéis administradoras podem gerir.
- **Operação:** um/vários tutores por pet; atendimentos avulsos ou múltiplos por reserva; profissionais por reserva; capacidade/sobreposição; cancelamento/falta/remarcação e transições de status. Os cinco status visuais não validam essas regras.
- **Financeiro:** significado de faturamento/recebido/a receber; competência versus caixa; baixas parciais, despesas, descontos, cancelamentos/estornos e meios de pagamento. R$ 685/R$ 560/R$ 125 não definem fórmulas.
- **Dados pessoais:** contatos necessários, correção, arquivamento, exclusão e retenção de histórico.
- **GitHub:** repositório oficial e sincronização habilitada, sem presumir conexão pelos remotos locais.

## 8. Critérios de aceite

Testar duas empresas, proprietárias diferentes, colaboradora e pessoa sem vínculo: impedir SELECT/INSERT/UPDATE/DELETE cruzados, FKs cruzadas, troca de empresa no registro, autoelevação, reativação indevida e acesso após revogação. Testar API/funções, não só botões. Confirmar isolamento de cache, histórico imutável, proteção concorrente da última proprietária e rollback de operações compostas. Depois, Dani cadastra tutor/pet, agenda, registra atendimento/lançamento e encontra os registros novamente na interface. Nenhum dado demonstrativo vira registro real.
