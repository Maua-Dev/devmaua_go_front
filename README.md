# Go Dev. Community Mauá

Painel de links curtos em React e TypeScript, com componentes shadcn/ui e Tailwind CSS. Bun instala as dependências e executa o Vite.

## Teste local

No diretório `back/`, execute `bun install` e inicie a API local:

```sh
STAGE=LOCAL PANEL_ORIGIN=http://localhost:8000 bun run start
```

No diretório `front/`, execute `bun install` e `bun run dev`. Abra
`http://localhost:8000/`. O painel usa `http://127.0.0.1:3000` por padrão em
desenvolvimento. Para usar outra API, defina `VITE_API_ORIGIN` no ambiente ou
em `.env.local`.

## Deploy na AWS

Publique primeiro o backend, que escreve a origem da API no SSM. O workflow
**Deploy painel na AWS** publica a branch `dev` em `us-east-1`.
No GitHub Environment `dev`, restrinja o deploy à branch `dev` e configure:

- `AWS_DEPLOY_ROLE_ARN` com o ARN da role OIDC da conta dev. Restrinja o trust
  a `aud=sts.amazonaws.com` e `sub=repo:Maua-Dev/devmaua_go_front:environment:dev`.
- `HOSTED_ZONE_ID` com o ID da zona pública `dev.devmaua.com`, sem o prefixo
  `/hostedzone/`.

Além do acesso às roles do bootstrap padrão do CDK, a role do workflow precisa
de `ssm:GetParameters` para `/shortlinks/dev/api-origin`, acesso ao bucket da
stack para listar e publicar arquivos, e acesso à distribuição para criar e
consultar invalidações.

O workflow lê a origem da API e roda `bun run build --mode aws`. O Vite
exige uma origem HTTPS sem barra final. A publicação envia os arquivos ao bucket privado e atualiza o cache da distribuição de
`https://shortlinks.dev.devmaua.com`.

### Produção

No GitHub Environment `prod`, restrinja o deploy à branch `prod`. Use
`HOSTED_ZONE_ID` da zona pública `devmaua.com` e `AWS_DEPLOY_ROLE_ARN` com a
role OIDC de produção. No trust da role, use o mesmo padrão de `dev` com
`environment:prod`.

Conceda à role acesso a `/shortlinks/prod/api-origin`, ao bucket de produção e à distribuição de produção.
Após o deploy da API, execute **Deploy painel na AWS** manualmente na branch
`prod`. O CDK cria `ShortlinksPanelProd` para
`https://shortlinks.devmaua.com`.

## Verificações

- `bun run typecheck` verifica os tipos.
- `bun run lint` executa o Biome.
- `bun run format` formata os arquivos com Prettier.
- `bun run format:check` verifica a formatação.
