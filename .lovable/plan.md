# PetFlow — execução por etapas: aprovação da etapa 1

## 1. Limites desta revisão

**Somente planejamento:** sem alterar aplicação, provisionar Cloud/banco, executar SQL, fazer commits ou publicar. Apenas este documento é atualizado; `roadmap.md` e demais arquivos permanecem intactos. Aprovação da etapa 1 não autoriza etapas operacionais nem publicação. Ativação exige autorização explícita e dependências resolvidas.

## 2. Estado atual verificado

- TanStack Start, React, TypeScript, Router/Query e Tailwind; shell compartilhado com sete destinos próprios.
- Dashboard visual, filtro local e formulários demonstrativos. Cinco pets locais; indicadores/contagens/financeiro separados, sem agregações reais. Dani/empresa/avatar ilustrativos; formulários só mostram sucesso.
- Outras seis telas são placeholders. Busca filtra destinos; notificações fictícias. Sem funções operacionais ou integrações de dados no inventário; Cloud não conectado conforme configuração informada.
- Servidor tem tratamento de erros e CSRF, não autorização operacional. Um teste de resolução de `/`, sem cobertura multi-tenant. Último sinal consultado: `build OK`; não foram executados testes nem nova inspeção visual nesta análise.
- Tokens em `src/styles.css`, regras desktop/mobile, foco e redução de movimento. Remotos Lovable não comprovam GitHub oficial; confirmar sincronização.

**Preservar identidade visual B e dashboard atual:** tokens, tipografia, imagem e navegação, sem reconstrução. Não há especificação separada da letra B no histórico consultado; a referência será a interface existente. Ajustes apenas necessários à entrada/saída e contexto de empresa. Atualizar posteriormente a regra de não persistência somente para módulos reais.

## 3. Direção arquitetural

Banco relacional compartilhado no **Lovable Cloud**, empresa em cada registro operacional e RLS obrigatório. Mesma arquitetura para Dani e futuras empresas.

Separar **identidade**, **membership ativo** e **papel por membership**. Uma conta pode participar de várias empresas. Selecionar empresa na interface não concede acesso. Dani terá acesso integral à sua operação como `owner`, nunca administradora global.

Fora da etapa 1: cadastros operacionais reais, fórmulas financeiras, cobrança SaaS, suporte global e integrações externas.

## 4. Etapa 1 — execução futura proposta

### 1A. Dependências e autorização

Confirmar login/perfil, empresa/fuso, identidade verificada da Dani, GitHub/sincronização e autorização de ativação/custos. Lovable permanece principal; Codex apoia revisão, não substitui ambiente. Nenhum serviço é ativado nesta revisão.

### 1B. Autenticação e conexão

Após autorização explícita, habilitar Cloud/provedor escolhido. Se email/senha, habilitar explicitamente e manter confirmação de email; incluir recuperação e página pública de redefinição. Não pedir senha pelo chat, criar credenciais fixas ou ativar autoconfirmação silenciosa.

### 1C. Migrações de fundação — detalhes técnicos

| Entidade proposta | Estrutura mínima |
| --- | --- |
| Identidades de autenticação | Usuários/credenciais gerenciados pelo Cloud; nenhuma tabela de senhas paralela. |
| `tenants` | UUID, nome, fuso, ativo/arquivado, timestamps. |
| `tenant_memberships` | UUID, empresa, usuário, ativo/inativo; unicidade empresa/usuário e `(tenant_id,id)`. Nome profissional opcional. |
| `tenant_member_roles` | Empresa, membership, papel `owner/admin/member`; FK composta ao vínculo. Proposta: um papel vigente por vínculo; separado de perfil/metadados editáveis. |
| `profiles` — condicional | FK `user_id` à identidade com cascata; nome/avatar/preferências se confirmados. Inicialmente acesso só pelo titular; trigger cria perfil se aprovado. |
| `audit_events` | UUID, empresa, ator verificado, ação, entidade/id, instante, referência de requisição; append-only, conteúdo mínimo. |

Versões propostas: **F001** tabelas/constraints/grants/RLS; **F002** helpers/políticas/operações transacionais; **F003** auditoria. Não deixar acesso permissivo durante transição. Validar em testes, versionar migrações e preparar recuperação sem apagar dados.

### 1D. RLS e permissões — detalhes técnicos

| Ação na própria empresa | Owner | Admin | Member |
| --- | --- | --- | --- |
| Ver empresa/próprio vínculo | Sim | Sim | Sim |
| Ver equipe | Sim | Proposta: sim | Próprio vínculo até confirmação |
| Alterar empresa/gerir vínculos e papéis | Operação controlada | Negado até definir delegação | Não |
| Ver auditoria | Sim | Negado até confirmação | Não |
| Transferir propriedade | Com salvaguardas | Não | Não |
| Autoelevação/reativação direta | Não | Não | Não |
| Acessar outra empresa sem vínculo | Não | Não | Não |

Proposta conservadora da fundação, não política operacional definitiva. Owner da Dani terá acesso integral aos módulos reais quando implementados. Admin de empresa não administra o SaaS.

- RLS em toda tabela pública; sem acesso operacional anônimo. Na mesma migração: `CREATE TABLE → GRANT` mínimo a `authenticated` e necessário a `service_role → ENABLE RLS → políticas`. Grants não substituem RLS.
- Helpers conferem `auth.uid()`, empresa ativa, vínculo ativo e papel no banco. Nunca confiar em tenant enviado, nome/email ou `localStorage`. Anti-recursão: `SECURITY DEFINER` limitado, caminho fixo e execução revogada de `public/anon`.
- SELECT exige permissão; INSERT `WITH CHECK`; UPDATE `USING` + `WITH CHECK`; DELETE não liberado sem necessidade aprovada. Empresa imutável; FKs compostas `(tenant_id,id)` bloqueiam vínculos cruzados. Sem políticas sobrepostas.
- Bloquear escrita direta de papéis/reativação/auditoria. Gestão autorizada e transacional; bloqueio concorrente impede remover/desativar/rebaixar a última owner. Preservar histórico após revogação.
- `createServerFn` com `requireSupabaseAuth` e cliente da sessão sujeito a RLS. Endpoint autoriza independentemente da página. Cliente privilegiado só em exceções autorizadas, dentro do handler; nunca para leituras comuns ou checagem de papéis.

### 1E. Sessão e contexto de empresa

Layout privado e login público fora da navegação operacional; preservar shell e uma única `/`. Cabeçalho reflete sessão e oferece saída. Dashboard continua demo nesta etapa.

Preservar CSRF; adicionar middleware de bearer sem substituir proteções. Sessão revalidada, uma assinatura central de mudanças de identidade. Saída cancela consultas, limpa cache, encerra sessão e substitui histórico. Cache por usuário/empresa/filtros; limpar na troca de empresa; respostas privadas sem cache público. Revogação bloqueia próximas chamadas e limpa conteúdo quando detectada, sem prometer apagar dados já vistos.

### 1F. Bootstrap seguro da Dani

Conta verificada → UUID confirmado → operação restrita/transacional cria empresa + membership ativo + owner + auditoria.

Bootstrap administrativo controlado, idempotente e vinculado ao UUID previamente validado; não exposto como endpoint público. Sem owner por email/nome, primeiro visitante ou todo novo cadastro. Após uso, desabilitar/revogar capacidade de bootstrap. Dani usa sessão normal e as mesmas políticas das futuras gestoras.

Adesão autônoma futura criará empresa/vínculo/owner atomicamente para a pessoa autenticada; liberar esse fluxo e convites não faz parte desta etapa sem política aprovada.

### 1G. Auditoria e validação

Auditar criação/bootstrap, alterações de empresa, vínculos/papéis, revogação e transferência. Evento de mutação na mesma transação; falha de auditoria provoca rollback. Ator/empresa confiáveis; cliente, inclusive owner, não edita/exclui eventos.

Falhas de login/acesso usam registros de segurança separados da transação revertida. Sem senhas/tokens/contatos desnecessários. Retenção/exportação a confirmar. Append-only não significa inviolabilidade contra administradores da infraestrutura.

Entregar migrações, matriz efetiva, testes e instruções de uso/recuperação. Verificar sessão real e desktop/mobile antes do aceite; sem publicação automática.

## 5. Etapas posteriores — não autorizadas agora

- **2 — cadastros:** tutores, pets e serviços com `tenant_id`, FKs/RLS e formulários reais. Tutor não é login; relação tutor/pet a confirmar.
- **3 — agenda/atendimentos:** reservas/itens, sessões/itens e eventos de histórico; snapshots preservam serviços/preços. Quantidades e regras de fluxo a confirmar.
- **4 — financeiro:** lançamentos receita/despesa e baixas se necessárias; centavos inteiros. Fórmulas e política a confirmar.
- **5 — dashboard:** substituir indicadores/quadro/alertas/busca pelas mesmas fontes reais, gradualmente, sem refazer visual.

Cada etapa: migrações versionadas, índices, testes e leitura após salvar. Em módulo real, vazio/erro explícito; nunca fallback fictício nem mistura de totais. Não migrar mocks como dados reais. Seeds só em testes/SQL explícito.

## 6. Decisões pendentes

**Antes da etapa 1:** login; email da Dani para cadastro/convite, não autorização; nome/fuso da empresa; GitHub/sincronização; ativação/orçamento/controles de consumo.

**Pergunta sobre perfil:** precisam armazenar nome de exibição, avatar, preferências ou outros dados de usuário? Define `profiles`; papéis separados. Confirmar delegação de admin, visibilidade de equipe e auditoria antes de ampliar permissões.

**Operação:** um/vários tutores por pet; avulsos/múltiplos atendimentos por reserva; profissionais/capacidade/sobreposição; cancelamento/falta/remarcação/transições; registros que colaboradoras consultam/editam. Status do protótipo não validam regras.

**Financeiro:** faturamento/recebido/a receber; competência versus caixa; baixas parciais, despesas, descontos, cancelamentos/estornos e meios de pagamento. Números demo não definem fórmulas. Confirmar contatos necessários, exclusão, arquivamento e retenção.

## 7. Riscos e mitigação

- Vazamento: RLS, FKs compostas, autorização direta e testes negativos.
- Autoelevação/bootstrap aberto: papéis protegidos e bootstrap restrito/desabilitado.
- Última owner: bloqueio transacional e teste concorrente.
- Cache/sessão: isolamento por identidade/empresa, limpeza e testes refresh/saída.
- Auditoria incompleta/excessiva: atomicidade, minimização e retenção definida.
- Divergência do código: GitHub/sincronização verificados, Lovable como fluxo principal.

## 8. Custos potenciais e consumo

Separar **desenvolvimento/revisões (Build)** de **execução (Run/Cloud)**. Planejamento pode consumir créditos; não medimos saldo, custo atual, cobertura ou pagamentos. Cloud desconectado não prova custo total zero.

Após ativação autorizada, banco/instância, armazenamento, rede, computação e autenticação podem gerar consumo. Auditoria cresce com alterações; testes/ambientes adicionais também consomem recursos. Sem IA, Realtime, integrações ou polling contínuo previstos.

Sem plano/tarifas/workload não há mensalidade confiável. Dimensionar por usuários ativos, acessos, consultas, alterações auditadas, bytes/retenção e instância; acompanhar após validação. Não presumir franquias temporárias, gratuidade ou preço por usuário.

Antes de ativar: conferir preços/estimativa da instância; definir alertas/limites quando disponíveis; recarga automática só autorizada. Bloqueio de consumo pode interromper login/dados e não garante teto instantâneo. Paginação/índices/cache privado reduzem trabalho sem abrir mão da segurança.

Fontes: [uso](https://docs.lovable.dev/features/project-usage), [créditos](https://docs.lovable.dev/introduction/credits-and-usage), [limites](https://docs.lovable.dev/features/usage-limits-and-alerts). Reconferir termos antes de ativar.

## 9. Critérios de aceite da etapa 1

1. Dani entra com conta real verificada e relê empresa/membership/owner; bootstrap repetido não duplica nem concede acesso global.
2. Duas empresas, owners distintos, member e pessoa sem vínculo: CRUD/FKs cruzados e tenant forjado bloqueados via API/funções, não só botões.
3. Autoelevação, reativação, troca de empresa no registro, acesso anônimo, auditoria adulterada e retirada concorrente da última owner bloqueados.
4. Revogação bloqueia novas chamadas; troca/saída limpa cache; refresh conserva sessão válida; voltar após sair não expõe dados privados.
5. Mutações sensíveis auditadas corretamente; falha causa rollback; histórico só para autorizados.
6. Identidade B/dashboard preservados desktop/mobile; entrada/saída funcionam e demo permanece identificada, sem cadastros operacionais reais.
7. Migrações/testes/revisão de segurança documentados; sem erros de compilação/runtime. Consumo observado com janela explícita, sem extrapolar mensalidade de teste curto.

**Próximo marco:** aprovar o escopo da etapa 1 e resolver suas dependências antes de autorizar execução. Etapas operacionais e publicação exigem novas aprovações.
