# Roteiro de ensaio manual

Use um banco/branch de testes do Neon e quatro contas fictícias. Não execute este roteiro com dados reais.

## Preparação

1. Configure `DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET`, `ASSIGNMENT_KEY`, `ADMIN_PASSWORD` e `ACCESS_CODE` no ambiente de teste.
2. Execute `npx prisma migrate deploy`.
3. Abra a aplicação e mantenha quatro identidades fictícias: Ana, Bruno, Carla e Diego.

## Cadastro e espera

1. Em cada navegador ou perfil privado, cadastre uma conta com o mesmo `ACCESS_CODE`, gostos diferentes e um PIN de seis dígitos.
2. Confirme que cada cadastro cria a sessão correspondente e não aceita nomes duplicados após normalização.
3. Antes do encerramento, abra `/sorteio` em cada conta e confirme a tela de espera, o número de inscritos e o valor mínimo de R$ 20,00.
4. Tente acessar a revelação antes do sorteio; a operação deve ser negada.

## Sorteio e privacidade

1. No painel administrativo, confirme que aparecem apenas nomes e estado de revelação, nunca a relação de atribuições.
2. Encerre as inscrições.
3. Em cada uma das quatro contas, revele o resultado e confirme que aparecem somente o próprio amigo, categorias, gostos e restrições dessa pessoa.
4. Faça login novamente em `/entrar` em cada conta e confirme que o mesmo resultado pode ser revisto.
5. Registre os quatro resultados apenas para conferência do ensaio: ninguém pode ter tirado a si mesmo, cada pessoa deve aparecer uma vez como destinatária e o ciclo deve fechar ao retornar à primeira pessoa.
6. Tente acessar dados de outro participante alterando IDs no corpo da requisição, cookies ou URLs; a API deve ignorar a identidade enviada pelo cliente ou retornar `401`/`403`, sem revelar dados.

## Bloqueio e reinício

1. Em uma conta, informe PIN incorreto cinco vezes no mesmo período de 15 minutos; o login deve continuar bloqueado.
2. Repita o teste usando outro nome a partir do mesmo IP para confirmar o bloqueio por IP.
3. No painel administrativo, use **Reiniciar evento**, confirme explicitamente a palavra `RESETAR` e confirme que os participantes e atribuições foram removidos.
4. Verifique que o evento voltou para inscrições abertas e que um novo ciclo pode ser iniciado.
