# Go Dev. Community Mauá

Painel de links curtos em React e TypeScript, com componentes shadcn/ui e Tailwind CSS. Bun instala as dependências e executa o Vite.

1. Preencha `config.ts` com a origem HTTPS do login gerenciado do Cognito, o ID do app client público e a origem da API.
2. No app client sem segredo, habilite o fluxo Authorization Code e o escopo `openid`. Cadastre a URL exata do painel como retorno de login e a mesma URL com `?saiu=1` como retorno de saída.
3. Passe a origem do painel, sem barra final, no parâmetro `PanelOrigin` do deploy da API ou na variável `PANEL_ORIGIN` ao executar a API localmente.
4. Execute `bun install` e `bun run dev` nesta pasta. Cadastre `http://localhost:8000/` e `http://localhost:8000/?saiu=1` no Cognito para o teste local.
5. Para publicar, execute `bun run build` e sirva o conteúdo de `dist/` por HTTPS. Use `bun run preview` para conferir o build localmente.

O painel inicia o login automaticamente e envia o access token ao criar, editar e excluir links.

## Teste local sem Cognito

No diretório `back/`, execute `bun install` e inicie a API local:

```sh
STAGE=LOCAL PANEL_ORIGIN=http://localhost:8000 bun run start
```

No diretório `front/`, execute `bun install` e `bun run dev:mock`. Abra
`http://localhost:8000/`. O painel usa o token de desenvolvimento e a API local,
que armazena os links em memória. O build de produção continua usando Cognito.

## Verificações

- `bun run typecheck` verifica os tipos.
- `bun run lint` executa o Biome.
- `bun run format` formata os arquivos com Prettier.
- `bun run format:check` verifica a formatação.
