# Amigo chocolate

Tema de troca de chocolates, com faixa de R$ 10 a R$ 30. O título da interface usa `APP_NAME`, independentemente do nome salvo no evento.

Marcas favoritas: Garoto, Cacau Show, Neugebauer, Ferrero Rocher, Kinder, Qualquer um, Nestlé e Outras marcas. A lista única de chaves, rótulos e ícones genéricos fica em `src/lib/chocolate-brands.ts`; não são usados logos ou cores oficiais.

Cadastro e edição exigem pelo menos uma marca válida, um tipo de chocolate ou preferências preenchidas. O campo interno continua `categories`. Na revelação, strings antigas são aceitas e chaves desconhecidas são ignoradas na interface; na edição elas não ficam selecionadas.

Aplicação full stack de amigo chocolate para empresas, em português do Brasil. Cada participante informa seus gostos, recebe uma sessão segura e revela o resultado somente depois que o administrador encerra as inscrições.

## Requisitos

- Node.js 20 ou superior;
- npm;
- PostgreSQL no Neon (o projeto usa PostgreSQL desde a primeira migration).

## Instalação local

```bash
npm install
copy .env.example .env
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Abra `http://localhost:3000`. Defina `ADMIN_PASSWORD` e use `/admin/login` para acessar o painel.

Para popular uma demonstração com três participantes fictícios, execute `npx tsx prisma/seed.ts`; todos usam o PIN `123456`. O seed é apenas para desenvolvimento e não substitui o `ACCESS_CODE` usado no cadastro real.

## Variáveis de ambiente

```env
DATABASE_URL="postgresql://...?...pgbouncer=true"
DIRECT_URL="postgresql://...?...sslmode=require"
SESSION_SECRET="um-segredo-com-pelo-menos-32-caracteres"
ADMIN_PASSWORD="senha-do-administrador"
ASSIGNMENT_KEY="chave-base64-de-exatamente-32-bytes"
ACCESS_CODE="codigo-da-empresa"
NODE_ENV="development"
```

`DATABASE_URL` é a conexão pooled do Neon, usada pela aplicação serverless. `DIRECT_URL` é a conexão direta, usada pelo Prisma nas migrations. `ASSIGNMENT_KEY` precisa decodificar para exatamente 32 bytes em Base64.

Nunca commite `.env`. Em produção, use valores aleatórios e fortes.

## Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm test
npm run test:vitest
npm run build
```

`npm test` executa a verificação determinística sem subprocessos; `npm run test:vitest` executa as suítes Vitest (`tests/`) em ambientes que permitem o processo auxiliar do Vite.

## Fluxo administrativo

1. Cadastre pelo menos três participantes usando o código da empresa.
2. Acesse `/admin/login` com `ADMIN_PASSWORD`.
3. Confira a lista de participantes; a interface mostra apenas nomes e estado de revelação.
4. Clique em “Encerrar e liberar sorteio”. A combinação é gerada uma única vez em transação.
5. Use “Reiniciar evento” somente quando quiser apagar todos os participantes e iniciar uma nova rodada.

O painel nunca retorna a relação entre presenteador e presenteado. Um novo PIN gerado é exibido apenas na resposta da ação administrativa; anote-o imediatamente.

## Navegação por estado de sessão

As sessões de participante e administrador usam cookies independentes. A tabela documenta os guards de página; **sem redirecionamento** significa que a tela abre normalmente e decide seu conteúdo localmente.

| Rota | Nenhuma sessão | Participante | Admin | Participante + admin |
|---|---|---|---|---|
| `/` | Home com cadastro | Home com cartão “Você já está dentro” | Home com cadastro | Home com cartão “Você já está dentro” |
| `/entrar` | Login | Cartão com avatar, nome e ações | Login | Cartão com avatar, nome e ações |
| `/sorteio` | `/entrar?erro=sem-sessao` | Sorteio | `/entrar?erro=sem-sessao` | Sorteio |
| `/admin` | `/admin/login` | `/admin/login` | Painel admin | Painel admin |
| `/admin/login` | Login admin | Login admin | `/admin` | `/admin` |

O guard de `/admin` consulta somente o cookie administrativo; o cookie de participante não concede acesso. Os logouts também são separados: `/api/auth/logout` remove apenas a sessão de participante e `/api/admin/logout` remove apenas a sessão de admin. O participante vai para a home ao sair; o administrador volta para `/admin/login`.

## Segurança e privacidade

- PINs de seis dígitos são armazenados com bcrypt.
- Sessões são cookies httpOnly assinados com `SESSION_SECRET`.
- Tentativas de login são persistidas em `LoginAttempt` no PostgreSQL. Cinco erros bloqueiam a conta por 15 minutos; há também limite por IP, sem estado em memória.
- O cadastro exige `ACCESS_CODE` e o servidor compara o código sem aceitar inscrições externas.
- Nomes são únicos após normalização de acentos e maiúsculas/minúsculas.
- A faixa usa `MIN_GIFT_VALUE = 10` e `MAX_GIFT_VALUE = 30`; o valor exibido vem de `GIFT_VALUE_RANGE_LABEL`. Eventos existentes recebem o novo mínimo na próxima leitura, sem migration.
- O sorteio usa Sattolo com `crypto.randomInt`, sem pontos fixos e em um ciclo único.
- A atribuição é persistida somente como ciphertext AES-256-GCM usando `ASSIGNMENT_KEY`.
- Nenhuma rota de participante aceita `participantId` vindo do cliente. Não existe consulta reversa nem lista de participantes para participantes.
- Respostas de sorteio usam `Cache-Control: no-store`; as páginas recebem CSP com nonce, além de frame protection, nosniff e Referrer-Policy.
- Após `DRAWN`, não há novos cadastros, edição, remoção ou troca de PIN.

## CSP e hidratação

O CSP das páginas é gerado por requisição em `src/middleware.ts`. O nonce é enviado tanto no request quanto na resposta para que o Next.js aplique o mesmo nonce aos scripts inline usados na hidratação. As páginas são renderizadas dinamicamente porque o nonce muda a cada requisição.

Em produção, o header completo é:

```text
default-src 'self'; script-src 'self' 'nonce-<nonce>' 'strict-dynamic'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'
```

Em desenvolvimento, `script-src` também contém `'unsafe-eval'` para suportar o ambiente do Next.js:

```text
default-src 'self'; script-src 'self' 'nonce-<nonce>' 'strict-dynamic' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'
```

Para conferir a hidratação, execute `npm run dev`, abra `/` e `/admin/login`, abra o DevTools na aba **Console** e recarregue as páginas. Não devem aparecer mensagens `Executing inline script violates ... Content Security Policy` nem erros de conexão do `react-server-dom-webpack`. Na aba **Network**, selecione o documento HTML e confirme um `Content-Security-Policy` com `nonce-<valor>`; o valor deve mudar em um novo recarregamento.

## Se o sorteio falhar

Se `/sorteio` mostrar erro de sessão, status ou revelação, pare o servidor de desenvolvimento e execute:

```bash
npx prisma generate
```

Depois apague a pasta `.next`, reinicie o servidor com `npm run dev` e confira o estado do banco:

```bash
npx prisma migrate status
```

O aplicativo redireciona sessões expiradas para `/entrar` com a mensagem “Sua sessão expirou. Entre novamente.” Falhas temporárias de status ou revelação exibem uma mensagem em português e o botão **Tentar novamente**.

### Sessão expirada

Se aparecer a mensagem “Sua sessão expirou. Entre novamente.” ou houver respostas `401` em `/api/participants/me`, a sessão local pode estar obsoleta após reiniciar o evento, remover um participante ou trocar o banco. Apague os cookies do `localhost` no navegador e entre de novo com seu nome e PIN.

## Deploy na Vercel com Neon

1. Crie uma conta em [Neon](https://neon.tech), crie um projeto PostgreSQL e copie as duas connection strings do painel.
2. Use a URL pooled do Neon em `DATABASE_URL` (`pgbouncer=true`) e a URL direta em `DIRECT_URL`.
3. Gere valores fortes para `SESSION_SECRET`, `ADMIN_PASSWORD`, `ASSIGNMENT_KEY` e `ACCESS_CODE`.
4. No projeto da Vercel, abra **Settings → Environment Variables** e cadastre `DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET`, `ADMIN_PASSWORD`, `ASSIGNMENT_KEY` e `ACCESS_CODE`, além de `NODE_ENV=production`.
   Defina todas essas variáveis nos ambientes **Production** e **Preview**. O ambiente Preview deve usar um banco/branch do Neon diferente do banco de Production. Se desejar, defina também `NEXT_PUBLIC_APP_URL` com a origem pública permitida.
5. Configure o build para executar `prisma generate && prisma migrate deploy && next build`.
6. Faça o deploy. A migration `prisma/migrations/0001_init` será aplicada usando `DIRECT_URL`; as requisições usarão a conexão pooled.

Não use SQLite, `db push` ou estado em memória no deploy da Vercel.

## Decisões da primeira versão

Existe um único evento por instalação. A sessão do participante é baseada em nome + PIN. Não há e-mail, recuperação de PIN, notificações externas ou múltiplos eventos.

## Validação de ambiente e operação do banco

O aplicativo valida `DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET`, `ASSIGNMENT_KEY`, `ADMIN_PASSWORD` e `ACCESS_CODE` ao iniciar. A `ASSIGNMENT_KEY` deve continuar exatamente a mesma depois que as inscrições forem encerradas: **NUNCA troque `ASSIGNMENT_KEY` depois de encerrar as inscrições**, pois o resultado do sorteio ficaria ilegível.

Para aplicar migrations manualmente no banco de produção, configure as variáveis de produção e execute:

```bash
npx prisma generate
npx prisma migrate deploy
```

O build usa `prisma generate && next build`; o deploy da Vercel deve usar `prisma generate && prisma migrate deploy && next build`. `DATABASE_URL` deve ser a conexão pooled do Neon (`pgbouncer=true`) e `DIRECT_URL` deve ser a conexão direta usada pelas migrations.

Para testes, crie um branch/banco separado no Neon, gere uma `DATABASE_URL` pooled e uma `DIRECT_URL` direta para esse branch, configure essas variáveis no ambiente de testes e execute `npx prisma migrate deploy` antes dos testes. Nunca use o branch de produção para dados de teste.

O seed de demonstração só é executado por comando explícito (`npx tsx prisma/seed.ts`) e é bloqueado quando `NODE_ENV=production`. Antes do uso real, apague os dados de demonstração pelo botão **Reiniciar evento** no painel administrativo.

Prazo de inscrição: 08/12/2026, às 18h00 (America/Sao_Paulo). Override opcional por `REGISTRATION_DEADLINE`, em ISO com offset explícito; valor inválido impede a inicialização. Troca prevista para 10/12/2026, às 15h00, no 7º andar. O sorteio automático ocorre no primeiro acesso aos pontos de entrada após o prazo, com ao menos três participantes, usando a mesma rotina do botão administrativo. Sem acessos, não há execução em segundo plano.

Tipos de chocolate: Ao leite (`ao-leite`), Meio amargo (`meio-amargo`) e Amargo (`amargo`), com selecao multipla. O texto livre complementa as escolhas e e opcional. `qualquer-um` e exclusivo das demais marcas e aparece como "Aceita qualquer marca"; o servidor normaliza combinacoes recebidas com essa chave. Chaves antigas como `peccin` nao aparecem na exibicao e sao descartadas pelo formulario de edicao.

O campo `Participant.chocolateTypes` armazena JSON em TEXT, com default `[]`. A migration aditiva `0003_add_chocolate_types` preserva cadastros existentes. Antes de iniciar a versao atualizada, execute `npx prisma generate` e `npx prisma migrate deploy`. Nao execute o seed para atualizar um evento real.
