# PetFlow — execução por etapas e aprovação da etapa 1

## 1. Auditoria

**Esta revisão não autoriza execução:** sem alterações na aplicação, Cloud, banco, SQL, commits ou publicação. Apenas este documento de plano é atualizado; `roadmap.md` e demais arquivos permanecem intactos. A aprovação solicitada cobre somente a etapa 1, após resolver suas dependências.

**Existente:** TanStack Start/React/TypeScript, Router/Query, Tailwind; shell compartilhado com sete rotas. Dashboard visual, filtro local, ações e formulários; tokens, regras desktop/mobile, foco e redução de movimento.

**Demo:** cinco pets locais; indicadores/contagens/financeiro separados, sem agregações reais. Dani/empresa/avatar ilustrativos. Formulários só mostram sucesso; outras seis telas são placeholders. Busca filtra destinos e notificações são fictícias.

**Fundação:** sem integrações/migrações/funções de negócio no inventário; Cloud não conectado conforme configuração informada. Servidor tem erros/CSRF, não autorização operacional. Um teste de resolução de `/`, sem cobertura de isolamento. Auditoria estática: não executou testes nem repetiu inspeção visual.

Remotos Lovable não comprovam GitHub oficial; confirmar sincronização. Atualizar a regra de não persistência somente para módulos que se tornarem reais. O último sinal de compilação consultado é `build OK`; isso não verifica permissões futuras.

## 2. Direção recomendada

Banco relacional compartilhado no **Lovable Cloud**, com empresa em cada registro operacional e RLS. Mesma arquitetura para Dani e futuras empresas.

Separar identidade, vínculo ativo e papel por vínculo. Uma conta pode participar de várias empresas. Seleção na interface não concede acesso; Dani não terá papel global.

Preservar a identidade visual B e o dashboard tal como estão, incluindo tokens, tipografia, imagem e navegação. A letra B não tem uma especificação separada no histórico consultado: a referência é a interface atual, sem reinterpretá-la. Somente ajustes necessários à entrada/saída e ao contexto de empresa.

Fora da etapa 1: módulos operacionais reais, fórmulas financeiras, cobrança SaaS, suporte global e integrações externas.

## 3. Etapa 1 — fundação segura a aprovar

### Entregas e ordem de execução futura

**1A — pré-condições:** confirmar provedor de login, dados de perfil, empresa inicial/fuso, conta verificada da Dani, GitHub oficial/sincronização e autorização de custos/ativação. Atualizar posteriormente as instruções de arquitetura para separar demonstração de dados reais, mantendo Lovable principal e Codex como apoio. Não ativar serviços antes dessas confirmações.

**1B — conexão e identidades:** somente após autorização explícita, habilitar Cloud e provedor escolhido. Email/senha exige habilitação específica; manter confirmação de email. Se escolhido, incluir recuperação e página pública de redefinição. Não pedir senha pelo chat nem criar credenciais fixas.

**1C — migrações de fundação:** tabelas, constraints, grants, helpers, RLS e auditoria antes de qualquer dado real. Dividir versões: F001 empresas/vínculos/papéis e perfil condicional; F002 helpers/políticas e operações transacionais; F003 trilha de auditoria. Não deixar tabelas acessíveis durante a transição: grants com RLS sem políticas permissivas até F002. Validar em ambiente de teste e planejar recuperação sem apagar dados.

**1D — autenticação na aplicação:** entrada/saída, sessão, layout privado e empresa ativa. Preservar o shell compartilhado e uma única rota `/`; login público fora da navegação operacional. O dashboard continua demonstrativo, com números fictícios sinalizados, sem implementar cadastros reais nesta etapa. Cabeçalho passa a refletir sessão e permite sair.

**1E — empresa da Dani:** bootstrap controlado vincula sua identidade verificada como `owner`, sem condição por nome/email. Ver procedimento abaixo.

**1F — validação e entrega:** testes com duas empresas, integração de sessão, chamadas diretas e inspeção desktop/mobile. Entregar migrações versionadas, matriz efetiva de permissões, evidências de testes e instruções de uso/recuperação. Sem publicação automática; aprovação da etapa 1 não autoriza etapas 2–5.

### Modelo mínimo — detalhes técnicos

| Entidade | Campos/constraints propostos |
| --- | --- |
| Identidades de autenticação | Usuário e credenciais gerenciados pelo Cloud; nenhuma tabela paralela de senhas. |
| `tenants` | UUID, nome de exibição, fuso, ativo/arquivado, timestamps. |
| `tenant_memberships` | UUID, `tenant_id`, `user_id`, ativo/inativo; unicidade empresa/usuário e `(tenant_id,id)`. Nome profissional opcional. |
| `tenant_member_roles` | `tenant_id`, `membership_id`, papel `owner/admin/member`; FK composta ao vínculo. Proposta: um papel vigente por vínculo; nunca em perfil/metadados editáveis. |
| `profiles` — condicional | `user_id` com FK à identidade e cascata; nome/avatar/preferências se confirmados. Leitura/edição só pelo titular inicialmente. Trigger cria perfil no cadastro se essa tabela for aprovada. |
| `audit_events` | UUID, empresa, ator verificado, ação, entidade/id, instante e referência de requisição; conteúdo mínimo e sem segredos. Append-only. |

Membership e papel são distintos: identidade não concede empresa; vínculo ativo não concede gestão. Uma conta pode ter papel diferente em cada empresa. Revogar acesso preserva atribuições históricas; exclusão definitiva/retenção a confirmar.

### Permissões mínimas da fundação — proposta para aprovação

| Ação | Owner | Admin | Member |
| --- | --- | --- | --- |
| Ver empresa e próprio vínculo | Sim | Sim | Sim |
| Ver equipe | Sim | Proposta: sim | Próprio vínculo até confirmação |
| Alterar empresa/gerir vínculos e papéis | Sim, por operação controlada | Negado até definir delegação | Não |
| Consultar trilha de auditoria da empresa | Sim | Negado até confirmação | Não |
| Promover-se/reativar-se diretamente | Não | Não | Não |
| Transferir propriedade | Operação específica com salvaguardas | Não | Não |
| Acessar outra empresa sem vínculo ativo | Não | Não | Não |

Essas restrições de admin/member são uma proposta conservadora da etapa 1, não regras definitivas da operação. `Owner` da Dani garante acesso integral à própria empresa; etapas seguintes aplicarão isso aos módulos reais, sem privilégio global.

### RLS e autorização — detalhes técnicos

- RLS em toda tabela pública; sem acesso operacional a `anon`. Cada criação segue na mesma migração: `CREATE TABLE → GRANT` mínimo a `authenticated` e necessário a `service_role → ENABLE RLS → políticas`. Grants não substituem RLS.
- Helpers conferem `auth.uid()`, empresa, vínculo ativo, empresa ativa e papel no banco. Sem papel global, confiança no tenant enviado ou em `localStorage`. Helpers anti-recursão `SECURITY DEFINER` limitados, caminho de busca fixo e execução revogada de `public/anon`.
- SELECT exige permissão; INSERT `WITH CHECK`; UPDATE `USING` e `WITH CHECK`; DELETE não liberado sem necessidade aprovada. IDs de empresa imutáveis. FKs compostas `(tenant_id,id)` bloqueiam relações cruzadas. Políticas sem sobreposição e com acesso ao histórico autorizado.
- Sem escrita direta de papéis, ativação de vínculos ou auditoria pelo navegador. Operações transacionais autorizadas gerem equipe/propriedade; bloqueio concorrente impede remover/desativar/rebaixar a última owner.
- Funções internas `createServerFn` com `requireSupabaseAuth`, cliente da sessão sujeito a RLS. Autorização no endpoint além do layout. Cliente privilegiado somente em exceções autorizadas, carregado no handler; nunca em leituras comuns ou checagem de papel.
- Preservar CSRF e registrar middleware de bearer sem substituir proteções existentes. Sessão revalidada; uma assinatura central de mudanças de identidade. Saída cancela consultas, limpa cache, encerra sessão e substitui histórico de navegação.
- Cache por usuário/empresa/filtros; cancelar/limpar ao trocar empresa. Respostas privadas sem cache público. Revogação bloqueia próximas chamadas e remove conteúdo local quando detectada; não promete apagar dados já vistos pelo usuário.

### Bootstrap seguro da Dani

Conta criada/verificada → UUID confirmado → operação restrita e transacional cria tenant + membership ativo + papel owner + evento de auditoria.

Recomendação inicial: bootstrap administrativo de uso controlado, ligado ao UUID previamente validado, idempotente e não disponível como endpoint público. Não concede owner ao primeiro visitante nem por comparação de email. Após concluído, revogar/desabilitar a capacidade de bootstrap; preservar evidência sem segredos. Dani usa sessão normal e as mesmas políticas das futuras gestoras.

A futura adesão autônoma criará empresa/vínculo/owner atomicamente para a pessoa autenticada; sua liberação não faz parte da etapa 1. Convites/gestão de equipe requerem autorização e confirmação da política antes de habilitar a interface.

### Trilha de auditoria

Registrar criação de empresa, bootstrap, mudança de dados de empresa, vínculos/papéis, revogação e transferência. Auditoria das mutações na mesma transação, com ator/empresa confiáveis; falha de auditoria impede confirmar alteração sensível. Eventos não editáveis/excluíveis pelo cliente, inclusive owner.

Falhas de login/acesso usam registros de segurança adequados, separados da transação revertida. Não registrar senhas, tokens ou contatos desnecessários. Retenção/exportação dependem de confirmação; auditoria append-only na aplicação não é alegação de inviolabilidade contra administradores da infraestrutura.

## 4. Próximas etapas — não autorizadas nesta aprovação

- **Etapa 2:** tutores, pets e serviços, com `tenant_id`, FKs compostas, RLS e formulários reais. Tutor não é conta com login. Relação tutor/pet ainda a definir.
- **Etapa 3:** agendamentos/itens e atendimentos/itens/eventos de histórico. Snapshots preservam preços/serviços passados. Número de serviços, profissionais e atendimentos por reserva a confirmar.
- **Etapa 4:** lançamentos receita/despesa e baixas se necessárias; centavos inteiros. Competência/caixa, parcialidade e fórmulas a confirmar.
- **Etapa 5:** substituir indicadores, quadro, alertas e busca gradualmente pelas mesmas fontes reais, sem refazer dashboard.

Cada etapa terá migrações versionadas, índices, testes e leitura após salvar. Em módulo real, vazio/erro explícito, nunca fallback fictício. Não migrar mocks como dados reais nem misturar totais demo/reais. Seeds só em testes/SQL explícito.

## 5. Dependências e decisões pendentes

**Antes da etapa 1:** método de login; email da Dani para cadastro/convite, sem usá-lo como permissão; nome/fuso da empresa; GitHub oficial e sincronização; autorização de Cloud e orçamento/controles disponíveis.

**Pergunta obrigatória sobre perfil:** precisam armazenar nome de exibição, avatar, preferências ou outros dados de usuário? Define `profiles`; papéis permanecem separados. Definir também delegação a admin, visibilidade da equipe e acesso à auditoria antes de ampliar permissões.

**Antes das etapas operacionais:** tutores por pet; atendimentos avulsos/múltiplos por reserva; profissionais/capacidade/sobreposição; cancelamento/falta/remarcação e transições de status; quais registros colaboradoras consultam/editam.

**Antes do financeiro:** faturamento/recebido/a receber; competência versus caixa; baixas parciais, despesas, descontos, cancelamentos/estornos e meios de pagamento. Os números do protótipo não definem fórmulas. Confirmar contatos necessários, exclusão, arquivamento e retenção.

## 6. Riscos e mitigação

- Vazamento entre empresas: RLS + FKs compostas + autorização direta + testes negativos.
- Autoelevação/bootstrap aberto: papéis protegidos, bootstrap restrito e desabilitado após uso.
- Perda da última owner: transação com bloqueio concorrente e teste de transferência/revogação.
- Dados privados no cache/dashboard: chave por identidade/empresa, limpeza e demonstração isolada.
- Login/retorno quebrado: layout privado correto, confirmação/recuperação e teste de refresh/saída.
- Trilha incompleta ou excessiva: mutações auditadas atomicamente, minimização e retenção definida.
- Divergência GitHub/Lovable: verificar sincronização e manter um fluxo oficial antes de implementar.

## 7. Custos potenciais e consumo

Separar **desenvolvimento/revisões (Build)** de **execução (Run/Cloud)**. Esta análise pode consumir créditos de desenvolvimento; não medimos saldo, custos atuais, cobertura ou pagamentos. Cloud desconectado não prova custo total zero.

Após ativação autorizada, banco/instância, armazenamento, rede, computação e autenticação podem gerar consumo. Auditoria cresce com alterações; testes/ambientes adicionais também podem consumir recursos. Sem IA, Realtime, integrações ou polling contínuo previstos nesta etapa.

Não há valor mensal confiável sem plano, tarifas vigentes e workload. Dimensionar por usuários ativos, acessos/dia, consultas, alterações auditadas, bytes/retenção e capacidade da instância; acompanhar consumo após validação. Não presumir franquias temporárias, gratuidade ou cobrança por usuário.

Antes de ativar: conferir preços/estimativa da instância e recursos do plano; definir alertas/limites por projeto quando disponíveis e recarga automática apenas com autorização. Bloqueio de consumo pode interromper login/dados; limite não garante teto instantâneo. Reduzir leituras com paginação/índices e cache privado, sem comprometer segurança.

Fontes oficiais: [uso do projeto](https://docs.lovable.dev/features/project-usage), [créditos](https://docs.lovable.dev/introduction/credits-and-usage), [limites/alertas](https://docs.lovable.dev/features/usage-limits-and-alerts). Preços/benefícios devem ser reconferidos antes da ativação.

## 8. Critérios de aceite da etapa 1

1. Dani entra com conta real verificada, relê sua empresa/membership e papel owner; bootstrap repetido não duplica registros nem concede acesso global.
2. Duas empresas, owners distintos, member e pessoa sem vínculo: testar CRUD/FKs cruzados e tenant forjado por API/funções, não só botões; zero acesso indevido.
3. Bloquear autoelevação/reativação, mudança de empresa em registro, acesso anônimo, auditoria adulterada e retirada concorrente da última owner.
4. Revogação bloqueia novas chamadas; troca de empresa/saída limpa cache; refresh conserva sessão válida; voltar após saída não expõe dados privados.
5. Cada mutação sensível gera evento correto; falha provoca rollback. Histórico permanece consultável apenas a quem tem permissão.
6. Identidade visual B/dashboard preservados em desktop/mobile; login/saída funcionam; demo segue identificada sem cadastros operacionais reais.
7. Migrações/testes/revisão de segurança documentados; sem erros de compilação/runtime. Consumo observado em janela identificada, sem prometer custo mensal a partir de teste curto.

**Limite de aprovação:** revisar e aprovar esta etapa 1 primeiro. Ativação/execução somente depois da autorização explícita e dependências resolvidas; nenhuma publicação ou etapa operacional automática.
