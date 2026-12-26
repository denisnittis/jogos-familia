# Jogos da Família

Site simples com login e alguns joguinhos: Forca, Jogo da Velha, Batalha
Naval, Stop, Jogo da Memória, Show do Milhão e Dominó.

O **Dominó** tem 28 peças (do 0-0 ao 6-6), de 2 a 4 jogadores (com 4 é em
duplas), contra o computador (a Agnes, a Cícera e a Pitty, os bichos do Denis
desenhados no Google Flow) ou online. As regras ficam em `js/domino-regras.js`, o desenho
da mesa em `js/domino-mesa.js` e a tela em `js/domino.js`.

O **Show do Milhão** é o do jogo de Mega Drive (Show do Milhão Vol. 1 e 2,
Tectoy 2001): as 1.989 perguntas dos dois volumes (sem repetições) e os sons
do Vol. 2 foram extraídos das ROMs. Tem ainda o tema extra **Corinthians**,
com 150 perguntas novas, que só aparecem quando esse tema é escolhido. É só
para jogar sozinho, e o recorde fica salvo no próprio aparelho.

Forca, Jogo da Velha e Batalha Naval têm modo **Online (1 x 1)**: uma pessoa
convida outra (dentre os 9 nomes cadastrados) e jogam em tempo real, cada
um no seu aparelho. O Stop é diferente: é sempre em grupo (2 ou mais
jogadores) — alguém cria uma sala, os outros entram por uma lista de "salas
abertas", e joga-se com uma letra sorteada e um cronômetro de 2 minutos
compartilhado entre todos.

Tudo isso depende do Firebase estar configurado — veja
[`FIREBASE_SETUP.md`](FIREBASE_SETUP.md) para o passo a passo. Sem essa
configuração, o site funciona normalmente nos modos sem internet
compartilhada (Sozinho / 2 Jogadores / Contra o Computador); só o botão
"Online" de cada jogo e o Stop (que é 100% online) é que não vão funcionar.

## Como funciona o login

Este é um site **estático** (HTML/CSS/JS puro), sem servidor nem banco de dados.
Por isso o "login" é só uma portinha simples para a família — as senhas ficam
escritas no arquivo [`js/auth.js`](js/auth.js) e qualquer pessoa que abrir o
código-fonte do site consegue vê-las. Não use isso para guardar informação
sensível de verdade.

Usuários e senhas padrão (nome + 2026):

| Nome     | Senha        |
|----------|--------------|
| Daniel   | Daniel2026   |
| Debora   | Debora2026   |
| Denis    | Denis2026    |
| Diego    | Diego2026    |
| Danielle | Danielle2026 |
| Denise   | Denise2026   |
| Giovanna | Giovanna2026 |
| Murilo   | Murilo2026   |
| Fabiola  | Fabiola2026  |

Para trocar uma senha, edite o objeto `USERS` em `js/auth.js`.

## Como testar localmente

Basta abrir o arquivo `index.html` no navegador (duplo clique já funciona),
ou rodar um servidor local simples, por exemplo:

```bash
python3 -m http.server 8000
```

e acessar `http://localhost:8000`.

## Como publicar no GitHub Pages

1. Crie um repositório novo no GitHub (pode ser público ou privado — se for
   privado, o GitHub Pages exige plano pago para publicar; se a ideia é só a
   família acessar, um repositório público com essas senhas simples já é
   suficiente).
2. Dentro desta pasta (`site-familia`), rode:
   ```bash
   git init
   git add .
   git commit -m "Site inicial dos jogos da família"
   git branch -M main
   git remote add origin git@github.com:SEU_USUARIO/NOME_DO_REPO.git
   git push -u origin main
   ```
3. No GitHub, vá em **Settings → Pages**, escolha a branch `main` e a pasta
   `/ (root)`, e salve.
4. Em alguns minutos o site fica disponível em
   `https://SEU_USUARIO.github.io/NOME_DO_REPO/`.

## Estrutura

```
index.html            → tela de login
home.html              → menu principal (depois de logado)
forca.html              → jogo da forca (sozinho ou online 1x1)
velha.html              → jogo da velha (2 jogadores, vs computador ou online 1x1)
milhao.html             → show do milhão (perguntas, sons e lógica, tudo na página)
batalha.html            → batalha naval (vs computador ou online 1x1)
stop.html               → stop / adedonha (sala em grupo, 2+ jogadores)
memoria.html            → jogo da memória com animais (sozinho, 2 jogadores ou contra a Agnes, a Cícera ou a Pitty)
css/style.css           → estilos de todas as páginas
js/auth.js              → lógica de login/logout e lista de usuários
js/firebase-config.js   → chaves do SEU projeto Firebase (ver FIREBASE_SETUP.md)
js/firebase-init.js     → inicialização do Firebase e login anônimo
js/online.js            → funções genéricas de sala usadas por todos os jogos online
js/forca.js             → lógica do jogo da forca
js/velha.js             → lógica do jogo da velha
js/batalha.js           → lógica da batalha naval
js/stop.js              → lógica do stop (categorias, cronômetro, pontuação)
js/memoria.js           → lógica do jogo da memória (cartas, níveis, bicho adversário, sons)
js/bichos.js            → Agnes, Cícera e Pitty: imagens (img/bichos/) e a escolha de qual bicho joga ou apresenta
sons/milhao/            → sons do show do milhão (sNN.mp3, extraídos da ROM)
```

Os arquivos `.js` e `.css` são carregados com `?v=2` no final (ex.:
`js/forca.js?v=2`). Isso força o celular a baixar a versão nova depois de
uma atualização, em vez de usar a cópia guardada. Ao mudar algum `.js` ou o
`style.css`, aumente esse número em todos os `.html` (ex.: `?v=3`).

Para adicionar um novo joguinho depois, crie um novo `.html` seguindo o
mesmo padrão dos outros (com o bloco de verificação de login no `<head>`) e
adicione um card novo em `home.html`.

## Instalar no celular

O site pode ser instalado na tela inicial como um aplicativo. Ao abrir o
link, aparece um popup: no Android (Chrome) com o botão **Instalar**; no
iPhone, com o passo a passo (Compartilhar > Adicionar à Tela de Início).
Depois de "Agora não" ele só volta em 7 dias, e não aparece se já estiver
instalado. O `sw.js` não guarda nada em cache, então as atualizações
continuam chegando na hora.
