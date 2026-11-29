# Go Dev. Community Mauá

Painel de links curtos em React e TypeScript, com componentes shadcn/ui e Tailwind CSS. Bun instala as dependências e executa o Vite.

1. Defina `VITE_COGNITO_ORIGIN`, `VITE_COGNITO_CLIENT_ID` e `VITE_API_ORIGIN`
   no ambiente ou no arquivo `.env.local`.
2. No app client sem segredo, habilite Authorization Code e o escopo `openid`.
   Para teste local, cadastre `http://localhost:8000/` como retorno de login e
   `http://localhost:8000/?saiu=1` como retorno de saída.
3. Defina `PANEL_ORIGIN=http://localhost:8000` no ambiente da API local.
4. Execute `bun install` e `bun run dev` nesta pasta.

O painel inicia o login automaticamente e envia o access token ao criar, editar e excluir links.

## Teste local sem Cognito

No diretório `back/`, execute `bun install` e inicie a API local:

```sh
STAGE=LOCAL PANEL_ORIGIN=http://localhost:8000 bun run start
```

No diretório `front/`, execute `bun install` e `bun run dev:mock`. Abra
`http://localhost:8000/`. O painel usa o token de desenvolvimento e a API local,
que armazena os links em memória. O build de produção continua usando Cognito.

## Deploy na AWS

Publique primeiro o backend, que cria o app client e escreve os parâmetros no
SSM. O workflow **Deploy painel na AWS** publica a branch `dev` em `us-east-1`.
No GitHub Environment `dev`, restrinja o deploy à branch `dev` e configure:

- `AWS_DEPLOY_ROLE_ARN` com o ARN da role OIDC da conta dev. Restrinja o trust
  a `aud=sts.amazonaws.com` e `sub=repo:Maua-Dev/devmaua_go_front:environment:dev`.
- `HOSTED_ZONE_ID` com o ID da zona pública `dev.devmaua.com`, sem o prefixo
  `/hostedzone/`.

Além do acesso às roles do bootstrap padrão do CDK, a role do workflow precisa
de `ssm:GetParameters` para `/shortlinks/dev/api-origin`,
`/shortlinks/dev/cognito-origin` e `/shortlinks/dev/cognito-client-id`, acesso
ao bucket da stack para listar e publicar arquivos, e acesso à distribuição
para criar e consultar invalidações.

O workflow lê os três parâmetros e roda `bun run build --mode aws`. O Vite
exige origens HTTPS sem barra final e um ID de app client válido. A publicação
envia os arquivos ao bucket privado e atualiza o cache da distribuição de
`https://shortlinks.dev.devmaua.com`.

### Produção

No GitHub Environment `prod`, restrinja o deploy à branch `prod`. Use
`HOSTED_ZONE_ID` da zona pública `devmaua.com` e `AWS_DEPLOY_ROLE_ARN` com a
role OIDC de produção. No trust da role, use o mesmo padrão de `dev` com
`environment:prod`.

Conceda à role acesso aos três parâmetros equivalentes sob
`/shortlinks/prod/`, ao bucket de produção e à distribuição de produção.
Após o deploy da API, execute **Deploy painel na AWS** manualmente na branch
`prod`. O CDK cria `ShortlinksPanelProd` para
`https://shortlinks.devmaua.com`.

## Verificações

- `bun run typecheck` verifica os tipos.
- `bun run lint` executa o Biome.
- `bun run format` formata os arquivos com Prettier.
- `bun run format:check` verifica a formatação.
