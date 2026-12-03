# Relatório da Fase 16 — Redirecionamentos e navegação

## Escopo

Correção dos ciclos de navegação e separação dos estados de sessão de participante e administrador, sem alterar a lógica do sorteio, Sattolo, criptografia, PIN, rate limit ou CSP com nonce.

## Alterações realizadas

- Home (`/`) e entrada (`/entrar`) deixaram de redirecionar automaticamente participantes logados.
- Criado o cartão **Você já está dentro**, com avatar, nome capitalizado, **Ir para meu sorteio** e **Sair**.
- O logout do participante remove apenas `amigo-oculto-session` e retorna para `/`.
- Adicionado logout administrativo separado em `/api/admin/logout`; ele remove apenas `amigo-oculto-admin` e retorna para `/admin/login`.
- O cabeçalho das telas de espera, sorteio pronto e resultado passou a exibir **Sair**.
- `/admin` agora redireciona server-side para `/admin/login` quando não há sessão admin.
- `/admin/login` abre normalmente para participante logado e redireciona para `/admin` apenas quando há sessão admin válida.
- `/sorteio` sem sessão de participante redireciona para `/entrar?erro=sem-sessao`, exibindo “Entre para ver seu sorteio.”.
- Extraída a função pura `resolveRoute(path, hasParticipantSession, hasAdminSession)` para centralizar e testar as decisões de rota.
- Auditados `redirect()`, `router.push/replace`, `location.assign`, middleware e layout; não foi criado redirect no middleware nem no layout.
- README atualizado com a matriz completa de rota × estado das sessões.

## Matriz de navegação

| Rota | Nenhuma sessão | Participante | Admin | Participante + admin |
|---|---|---|---|---|
| `/` | Home com cadastro | Home com cartão de sessão | Home com cadastro | Home com cartão de sessão |
| `/entrar` | Login | Cartão de sessão | Login | Cartão de sessão |
| `/sorteio` | `/entrar?erro=sem-sessao` | Sorteio | `/entrar?erro=sem-sessao` | Sorteio |
| `/admin` | `/admin/login` | `/admin/login` | Painel admin | Painel admin |
| `/admin/login` | Login admin | Login admin | `/admin` | `/admin` |

## Arquivos da fase 16

- `src/lib/routes.ts`
- `src/lib/session.ts`
- `src/app/admin/page.tsx`
- `src/app/admin/login/page.tsx`
- `src/app/sorteio/page.tsx`
- `src/app/api/auth/logout/route.ts`
- `src/app/api/admin/logout/route.ts`
- `src/components/HomeClient.tsx`
- `src/components/EntrarClient.tsx`
- `src/components/ParticipantSessionCard.tsx`
- `src/components/draw/DrawClient.tsx`
- `src/components/AdminClient.tsx`
- `src/components/ui/ScreenHeader.tsx`
- `src/app/globals.css`
- `tests/routes.test.ts`, `tests/api.test.ts` e `tests/run-tests.mjs`
- `README.md`

## Verificações

- `npm run typecheck`: OK.
- `npm test`: OK.
- `npm run test:vitest`: OK — 4 arquivos, 43 testes.
- `npm run lint`: OK — sem problemas.
- Build local do Next (`next build`, sem instalar pacotes e sem executar Prisma): bloqueado pelo ambiente com `spawn EPERM`.

## Observação

O workspace continua contendo as alterações locais da fase 15 e o relatório correspondente. Nenhuma instalação, acesso ao banco, criação de repositório ou push foi realizado nesta fase.
