# PetFlow — fundação de dados e permissões multi-tenant

## 1. Escopo e resultado da auditoria

**Esta entrega é somente análise e proposta.** Não foram alterados arquivos da aplicação, ativado Lovable Cloud, criadas contas ou executadas migrações. A implantação fica condicionada à revisão deste plano e às confirmações abaixo.

| Área verificada | Estado atual |
| --- | --- |
| Aplicação | TanStack Start, React 19, TypeScript, TanStack Router/Query e Tailwind; configuração de implantação gerenciada pelo Lovable. |
| Navegação | `PetFlowShell` envolve `Outlet` na raiz; sete destinos próprios: visão geral, agenda, clientes e pets, atendimentos, financeiro, serviços e configurações. |
| Dashboard | Interface construída com imagem, indicadores, tabela, filtro local, quadro de status, alertas e ações rápidas. |
| Dados do dashboard | Cinco pets em um array local; indicadores, contagens do quadro e valores financeiros escritos separadamente no código. Não são agregações de registros reais nem precisam reconciliar entre si nesta demonstração. |
| Data e identidade | Data ajustada no navegador; saudação, avatar e “Studio Pet da Dani” são ilustrativos, não sessão ou empresa cadastrada. |
| Formulários | `DemoForm` apenas impede envio e mostra sucesso local. Não salva, não envia e não atualiza a agenda. Data inicial e opções de serviços são demonstrativas. |
| Demais telas | As seis páginas usam `PlaceholderPage`, sem cadastros, consultas ou fluxo operacional implementados. |
| Busca e notificações | Busca filtra destinos de navegação; notificações exibem pendências fictícias. Não há busca nos registros nem comunicação externa. |
| Base visual | Tokens em `src/styles.css`, regras desktop/mobile, foco visível e redução de movimento. Preservar; esta auditoria não repete a verificação visual em navegador. |
| Dados e acesso | Não há integrações de dados, migrações, funções de negócio ou autenticação no inventário lido. A configuração informada do projeto confirma que Cloud não está conectado. |
| Servidor existente | Tratamento de erros e proteção CSRF, sem autenticação ou autorização de negócio. CSRF não substitui isolamento por empresa. |
| Testes | Um teste verifica resolução da rota `/`; não cobre regras operacionais, permissões ou isolamento. Não foram executados testes nesta análise estática. |

O repositório local tem remotos da infraestrutura Lovable; isso **não comprova conexão com um repositório GitHub oficial**. Confirmar essa conexão antes da primeira etapa funcional. O código contém instruções para manter demonstrações não persistentes: essa restrição será atualizada explicitamente apenas para os módulos que passarem a reais.

## 2. Direção recomendada

Um banco relacional compartilhado no **Lovable Cloud**, com empresa explícita em cada registro operacional e RLS como barreira obrigatória. Começar com uma empresa, sem atalhos exclusivos para Dani. Uma conta poderá participar de várias empresas com papéis distintos.

Separar três conceitos:
- **Identidade:** quem entrou no sistema.
- **Vínculo:** de quais empresas essa pessoa é membro ativo.
- **Papel por vínculo:** o que pode fazer dentro daquela empresa.

A empresa selecionada orienta a interface, mas nunca concede acesso. Não haverá administrador global, acesso de suporte a todas as empresas, cobrança SaaS ou integrações nesta fundação.

## 3. Modelo relacional proposto — detalhes técnicos

Nomes abaixo são propostas de schema, não tabelas existentes. UUIDs para identificadores; datas de criação/atualização e autoria onde aplicável. Em todas as tabelas da operação: `tenant_id NOT NULL` e índice adequado.

| Tabela | Campos e relações principais |
| --- | --- |
| `tenants` | `id`, nome de exibição, fuso horário, estado ativo/arquivado. Nome legal/documentos só se necessários. |
| Usuários de autenticação | Identidade gerenciada pelo Cloud; email/credenciais ficam no sistema de autenticação, sem tabela paralela de senhas. |
| `profiles` — condicional | `user_id` ligado à identidade com exclusão em cascata; nome de exibição/avatar apenas se confirmados. Sem papéis. Perfil global inicialmente visível/editável só pelo titular. |
| `tenant_memberships` | `id`, `tenant_id`, `user_id`, estado ativo/inativo, nome profissional opcional; unicidade `(tenant_id, user_id)`. Nome profissional permite exibir a equipe sem divulgar perfil global. |
| `tenant_member_roles` | `tenant_id`, `membership_id`, papel; FK composta ao vínculo da mesma empresa. Proposta inicial: um papel vigente por membro. Papéis nunca em `profiles`, metadados editáveis ou armazenamento do navegador. |
| `tutors` | `id`, `tenant_id`, nome, contatos mínimos confirmados, ativo/arquivado. Tutor é cliente da empresa, **não usuário com login**. Sem unicidade global de telefone/email. |
| `pets` | `id`, `tenant_id`, `tutor_id`, nome, espécie, raça opcional, nascimento opcional, observações necessárias, ativo/arquivado. Um tutor principal por pet é proposta a confirmar. |
| `services` | `id`, `tenant_id`, nome, duração estimada e preço-base opcionais, ativo/arquivado. Preços em centavos inteiros, nunca ponto flutuante. |
| `appointments` | `id`, `tenant_id`, `pet_id`, `tutor_id`, início/fim em `timestamptz`, responsável por vínculo opcional, estado e observações. Tutor registra o responsável daquela reserva, preservando contexto histórico. |
| `appointment_items` | `tenant_id`, agendamento, serviço, quantidade, nome/preço/duração acordados como snapshot. Permite vários serviços sem reescrever reservas quando o catálogo mudar. |
| `care_sessions` | `id`, `tenant_id`, `appointment_id` opcional e único quando presente, pet, tutor, profissional responsável, estado operacional, horários efetivos e notas. Proposta: no máximo um atendimento por reserva; permitir atendimento sem reserva depende de confirmação. |
| `care_session_items` | `tenant_id`, atendimento, serviço e snapshots executados; registra diferenças entre o reservado e o realizado sem alterar o passado. |
| `care_session_events` | `id`, `tenant_id`, atendimento, autor por vínculo, instante, estado anterior/novo e nota. Histórico append-only gerado junto à mudança; não editável pelo navegador. |
| `financial_entries` | `id`, `tenant_id`, natureza receita/despesa, descrição, valor em centavos, data de competência, vencimento opcional, atendimento/tutor opcionais, estado e autoria. Vocabulário de estados depende da política financeira. |
| `financial_settlements` | `id`, `tenant_id`, lançamento, valor, instante e meio de pagamento opcional. Recomendado se houver recebimentos/pagamentos parciais; confirmar antes da migração financeira. Não representa integração de pagamentos. |
| `audit_events` | Empresa, autor, ação, entidade/id e instante para alterações sensíveis. Escrita confiável, sem senhas/tokens nem cópias desnecessárias de dados pessoais. |

**Integridade:** cada pai operacional terá `UNIQUE (tenant_id, id)`; referências usarão FKs compostas, por exemplo `pets(tenant_id, tutor_id) → tutors(tenant_id, id)`. Aplicar a mesma regra a responsáveis, itens, atendimentos e financeiro. Se uma relação opcional tiver múltiplas colunas, garantir ambas preenchidas ou ambas nulas. Isso bloqueia vínculos cruzados mesmo quando alguém conhece um UUID válido.

`tenant_id` não pode ser transferido por UPDATE. Campos de autoria são preenchidos por mecanismo confiável. Preferir arquivamento e FKs restritivas para preservar histórico; exclusão definitiva/retenção dependem de política aprovada. Timestamps armazenam instantes; o “dia” usa o fuso da empresa, ainda a confirmar.

## 4. Isolamento e permissões

### Matriz proposta, não regra de negócio aprovada

| Ação na própria empresa | Proprietária | Administradora | Profissional/colaboradora |
| --- | --- | --- | --- |
| Consultar operação e histórico | Todos | Todos | Escopo de equipe ou atribuídos: confirmar |
| Cadastrar/atualizar tutores, pets, agenda e atendimentos | Sim | Sim | Proposta: sim no escopo autorizado; confirmar |
| Consultar catálogo de serviços | Sim | Sim | Sim |
| Alterar serviços/preços | Sim | Sim | Negado inicialmente; confirmar |
| Consultar/alterar financeiro | Sim | Sim | Negado inicialmente; confirmar necessidade |
| Gerir equipe | Sim | Proposta: apenas colaboradoras; confirmar | Não |
| Transferir propriedade/encerrar empresa | Sim, com salvaguardas | Não | Não |

Todos os papéis: **nenhum acesso a empresas sem vínculo ativo**. Dani será proprietária da empresa inicial, com acesso integral aos registros e consultas, sujeito às mesmas salvaguardas de histórico e segurança. Administradora não significa administradora do SaaS.

### RLS e defesa em profundidade — detalhes técnicos

- RLS em todas as tabelas públicas. Nenhuma política/grant anônimo para dados operacionais; tabelas sem políticas permissivas ficam inacessíveis por padrão.
- Na mesma migração: `CREATE TABLE → GRANT` mínimo para `authenticated` e privilégios necessários de `service_role → ENABLE ROW LEVEL SECURITY → CREATE POLICY`. GRANT não substitui RLS.
- Helpers de membro/papel sempre recebem empresa e validam `auth.uid()` com vínculo ativo no banco; nunca uma checagem global de papel. Para evitar recursão em vínculos/papéis: funções pequenas `SECURITY DEFINER`, caminho de busca fixo, SQL limitado e execução revogada de `public`/`anon`.
- SELECT exige vínculo e permissão; INSERT usa `WITH CHECK`; UPDATE valida linha antiga (`USING`) e nova (`WITH CHECK`); DELETE depende da política aprovada. Unificar condições por operação/papel para evitar políticas sobrepostas.
- Arquivados continuam legíveis para quem tem direito ao histórico; visibilidade e leitura própria precisam ser explícitas. Revogar vínculo bloqueia novas consultas e alterações, inclusive por API direta.
- Membros não podem criar vínculo/papel para si, promover-se ou reativar-se. Gestão de equipe, criação de empresa e transferência passam por operações transacionais autorizadas. Impedir retirada da última proprietária, inclusive em concorrência, com bloqueio transacional.
- A criação futura de empresa cria empresa + vínculo + papel proprietária atomicamente para o usuário autenticado, sem permitir escolher outro proprietário arbitrariamente.
- Funções internas autenticadas usam `createServerFn`, `requireSupabaseAuth` e cliente da sessão sujeito a RLS. Cliente privilegiado só em tarefas excepcionais autorizadas, carregado dentro do handler; nunca para consultas comuns nem para descobrir o papel do solicitante.
- Rotas privadas sob layout autenticado; login público fora da navegação operacional. Preservar o shell compartilhado e uma única rota `/`, sem duplicá-la entre público e privado.
- Cache de consultas inclui usuário + empresa + filtros; cancelar/limpar dados ao sair ou trocar empresa. Respostas privadas não usam cache público. Nada de autorização por `localStorage` ou email fixo da Dani.

## 5. Cadastro seguro da Dani

1. Confirmar email, método de entrada, dados de perfil e nome/fuso da empresa; não pedir senha pelo chat.
2. Após autorização para implementar, ativar Cloud e o provedor escolhido. Se email/senha, habilitar explicitamente e manter confirmação de email; não ativar confirmação automática silenciosamente.
3. Dani cria/verifica sua conta ou aceita convite. Vincular pelo UUID verificado da identidade, não por nome digitado.
4. Bootstrap controlado, idempotente e transacional cria a empresa inicial, vínculo ativo e papel proprietária. Não expor endpoint público de seed nem atribuir esse papel a todo novo cadastro.
5. Dani entra com conta normal e valida cadastro, consulta, edição, histórico e financeiro. Uma segunda empresa de teste comprova que seu acesso não é global.

Para futuras gestoras, reutilizar o fluxo transacional de criação de empresa e de convite autorizado; não reaproveitar uma permissão especial para Dani.

## 6. Sequência de implementação e migrações

1. **Decisões e código:** confirmar itens abaixo e GitHub oficial/sincronização. Lovable permanece principal; Codex revisa mudanças pontuais, sem substituir o ambiente nem alterar schema fora do fluxo gerenciado.
2. **Fundação:** ativar Cloud; migração 001 de empresas, vínculos, papéis, helpers, RLS e auditoria; perfil/trigger somente se confirmado. Testar isolamento antes de inserir dados reais.
3. **Acesso:** implementar entrada/saída, recuperação se email/senha, contexto de empresa e bootstrap da Dani. Não migrar dados fictícios como registros reais.
4. **Cadastros:** migração 002 de tutores, pets e serviços com FKs/grants/RLS; substituir os respectivos formulários e telas.
5. **Agenda:** migração 003 de agendamentos/itens e regras de agenda aprovadas; primeiro substituir a lista do dashboard e seu indicador, preservando layout.
6. **Atendimentos:** migração 004 de sessões/itens/eventos; fluxo de status e histórico transacionais. Substituir quadro e contagens pelas mesmas fontes reais.
7. **Financeiro:** migração 005 de lançamentos e, se aprovado, baixas; definir agregações antes de trocar indicadores/pendências financeiras.
8. **Consolidação:** identidade/empresa dinâmicas, busca e alertas derivados dos registros; testes ponta a ponta desktop/mobile e revisão de segurança antes de uso real.

Cada etapa inclui validações, índices por empresa/consulta, testes e leitura de volta após salvar. Em módulo real, ausência de dados mostra estado vazio e falha mostra erro: **nunca fallback para números fictícios**. Enquanto houver módulos demo, identificá-los separadamente sem misturar totais demo/reais. Seeds só em ambiente de teste e SQL explícito. Migrações versionadas, preferencialmente aditivas, com plano de recuperação e sem apagar histórico automaticamente.

## 7. Confirmações realmente necessárias

- **Perfis:** precisam armazenar nome de exibição, avatar, preferências ou outros dados de usuário? Isso define criar ou não `profiles`; papéis permanecem separados.
- **Entrada e empresa inicial:** email da Dani, método de login, nome real da empresa e fuso. “Studio Pet da Dani” hoje é apenas texto ilustrativo.
- **Equipe:** colaboradoras veem a agenda inteira ou apenas atribuídos? Podem editar cadastros, preços e financeiro? Administradoras podem gerir quais papéis?
- **Operação:** um ou vários tutores por pet; atendimentos sem agendamento; um ou vários atendimentos por reserva; múltiplos profissionais; capacidade/sobreposição; cancelamento, falta, remarcação e transições permitidas. Os cinco status do protótipo são referência visual, não política validada.
- **Financeiro:** significado de faturamento, recebido e a receber; competência versus caixa; recebimentos parciais, despesas, descontos, cancelamentos/estornos e meios de pagamento. Os R$ 685/R$ 560/R$ 125 atuais não definem fórmulas.
- **Dados pessoais:** contatos necessários e critérios de correção, arquivamento, exclusão e retenção de histórico.
- **Fonte oficial:** qual repositório GitHub será usado e se a sincronização já foi habilitada. Sem presumir que os remotos locais comprovam isso.

## 8. Critérios de aceite da fundação

Testes com duas empresas, proprietárias diferentes, colaboradora e pessoa sem vínculo: impedir SELECT/INSERT/UPDATE/DELETE cruzados, FKs cruzadas, troca de `tenant_id`, autoelevação, reativação indevida e acesso após revogação. Testar via API/funções, não só escondendo botões. Confirmar isolamento de cache, histórico imutável, concorrência na última proprietária e rollback de operações compostas. Depois, Dani cadastra tutor/pet, agenda, registra atendimento e lançamento e encontra tudo novamente na interface; nenhum registro fictício é promovido ao ambiente real.
