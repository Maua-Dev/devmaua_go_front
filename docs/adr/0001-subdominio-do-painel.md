# Hospedar o painel em subdomínio próprio

O painel de links curtos terá subdomínio próprio para que `go.devmaua.com` fique dedicado aos redirecionamentos e nenhum alias precise ser reservado para rotas do painel. O subdomínio escolhido precisa de um registro DNS, da configuração de CORS na API e do cadastro das URLs de retorno de login e saída no Cognito.

Em `dev`, `go.dev.devmaua.com` será o domínio dos links curtos e da API, e `shortlinks.dev.devmaua.com` será o domínio do painel.
