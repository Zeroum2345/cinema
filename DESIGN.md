---
name: Lume
description: Sala escura em que o filme é a única fonte de luz e de cor.
colors:
  fundo: "#0b0a0a"
  texto: "#f2f0ec"
  apagado: "#a3a09a"
  superficie: "#1f1d1b"
  linha: "#45423e"
  cor: "#f2f0ec"
  filme-duna: "#ffb169"
  filme-blade-runner: "#63d3d0"
  filme-mad-max: "#ffc83d"
  filme-la-la-land: "#b7a2ff"
  filme-aranhaverso: "#ff8f85"
  filme-ainda-estou-aqui: "#86c9e0"
  palavra: "#2b2a28"
  poltrona-comum: "#a8324a"
  poltrona-premium: "#b94059"
  poltrona-cadeirante: "#35649f"
  poltrona-acompanhante-borda: "#7fa6d6"
  poltrona-ocupada-numero: "#77736c"
  ingresso-apagado: "#5c5851"
  ingresso-picote: "#a9a49a"
  erro: "#4a1414"
typography:
  abertura:
    fontFamily: "'Big Shoulders Variable', sans-serif"
    fontSize: "min(22.8vw, 38vh)"
    fontWeight: 900
    lineHeight: 0.86
    letterSpacing: "0"
  display:
    fontFamily: "'Hanken Grotesk Variable', sans-serif"
    fontSize: "clamp(2.75rem, 6vw, 6.5rem)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "'Hanken Grotesk Variable', sans-serif"
    fontSize: "1.75rem"
    fontWeight: 300
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  numero:
    fontFamily: "'Hanken Grotesk Variable', sans-serif"
    fontSize: "2.5rem"
    fontWeight: 200
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  sinopse:
    fontFamily: "'Hanken Grotesk Variable', sans-serif"
    fontSize: "clamp(1.35rem, 2.2vw, 1.9rem)"
    fontWeight: 300
    lineHeight: 1.35
  body:
    fontFamily: "'Hanken Grotesk Variable', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Hanken Grotesk Variable', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  amostra: "3px"
  interno: "4px"
  controle: "6px"
  ingresso: "14px"
  play: "50%"
spacing:
  margem: "clamp(1rem, 3vw, 2.75rem)"
  junta: "4px"
  junta-item: "6px"
components:
  botao:
    backgroundColor: "{colors.cor}"
    textColor: "{colors.fundo}"
    rounded: "{rounded.controle}"
    padding: "0.8rem 1.4rem"
  botao-secundario:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.controle}"
    padding: "0.8rem 1.4rem"
  botao-desativado:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.apagado}"
  botao-icone:
    backgroundColor: "{colors.superficie}"
    rounded: "{rounded.controle}"
    size: "2.75rem"
  botao-icone-hover:
    backgroundColor: "{colors.linha}"
  menu-item:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.apagado}"
    rounded: "{rounded.controle}"
    padding: "0.7rem 1.1rem"
  menu-item-atual:
    backgroundColor: "{colors.linha}"
    textColor: "{colors.texto}"
  dia:
    backgroundColor: "{colors.superficie}"
    rounded: "{rounded.controle}"
    padding: "0.7rem 0.4rem"
  opcao:
    textColor: "{colors.texto}"
    rounded: "{rounded.controle}"
    padding: "0.8rem 1rem"
  opcao-marcada:
    backgroundColor: "{colors.superficie}"
  poltrona:
    backgroundColor: "{colors.poltrona-comum}"
    textColor: "{colors.texto}"
    rounded: "6px 6px 4px 4px"
    width: "clamp(1.75rem, 4.4vh, 2.5rem)"
  poltrona-escolhida:
    backgroundColor: "{colors.cor}"
    textColor: "{colors.fundo}"
  ingresso:
    backgroundColor: "{colors.texto}"
    textColor: "{colors.fundo}"
    rounded: "{rounded.ingresso}"
---

# Design System: Lume

## Overview

**Creative North Star: "A Sala Escura"**

O Lume se comporta como uma sala antes da Sessão: tudo é quase preto e a luz vem do filme. A interface usa cinzas quentes e tipografia fina; imagem e cor ficam com o filme em destaque.

Cada filme tem uma cor própria, que tinge botões, seleção, Poltronas escolhidas e a luz da Sala 3D. No catálogo, os pôsteres ficam em preto e branco até um deles ser apontado.

No tema escuro, o Ingresso é a única superfície clara: um papel impresso ao fim de um percurso escuro.

**Key Characteristics:**

- Fundo quase preto e levemente quente, sem painéis nem cartões ao redor do conteúdo.
- Uma cor de filme por página, aplicada pela variável `--cor`.
- Uma só família, fina nos tamanhos grandes; a abertura é a única exceção.
- Controles compactos em cinza-carvão, com cantos curtos.
- Movimento ligado à escolha: o pôster abre, a imagem enche a tela, a câmera senta na Poltrona.

## Colors

Preto e cinzas quentes, com um único destaque claro trocado a cada filme.

### Primary

- **Cor do Filme** (`--cor`): fundo do botão principal, contorno do dia e da opção marcada, linha da tela no mapa, Poltrona escolhida e luz da Sala 3D. `App.tsx` a define nas páginas de filme, Sessão e Ingresso; nas demais, vale o neutro Papel.
- **As seis cores**, tiradas dos pôsteres e definidas em `src/domain/filmes.ts`: Duna (#ffb169), Blade Runner (#63d3d0), Mad Max (#ffc83d), La La Land (#b7a2ff), Aranhaverso (#ff8f85) e Ainda Estou Aqui (#86c9e0). Todas são claras o bastante para texto preto.

### Neutral

- **Preto da Sala** (#0b0a0a): fundo de todas as páginas e fim dos véus sobre os pôsteres. O texto sobre a Cor do Filme usa preto puro.
- **Papel** (#f2f0ec): texto principal, contorno de foco e fundo do Ingresso.
- **Cinza Apagado** (#a3a09a): texto de apoio; 7,6:1 no Preto da Sala e 6,4:1 no Carvão.
- **Carvão** (#1f1d1b): fundo de controles e divisórias entre itens de lista.
- **Grafite** (#45423e): controle apontado ou atual, borda de opção e de Poltrona ocupada.
- **Palavra** (#2b2a28): apenas a palavra gigante do catálogo, decorativa e oculta para leitores de tela.
- **Tons do Ingresso**: rótulos (#5c5851) e picote (#a9a49a), só sobre Papel.

### Tema claro

O tema segue o aparelho até a pessoa trocar no botão do menu (`src/tema.ts`). O claro redefine as variáveis neutras em `:root[data-tema='claro']`:

- **Fundo** (#f4f2ee), **texto** (#0b0a0a), **apoio** (#5f5b55; 6,0:1 no fundo e 5,1:1 nos controles), **controles** (#e4e0d9), **linhas** (#bdb7ad), **palavra gigante** (#e2ddd5) e **Ingresso** (#fff).
- **Sempre escuros:** pôster em tela cheia, trailer e sala 3D.
- **Traço** (`--traco`): a Cor do Filme em contornos e linhas, misturada com 45% de preto no claro (de 4,3:1 a 5,6:1). Preenchimentos continuam com `--cor`.
- **Poltronas:** as mesmas cores nos dois temas.

### Poltronas e estado

Legenda e mapa usam os tons da sala 3D como aparecem sob a luz dela. Na cena, as cores de base são mais escuras e ficam em `CORES`, em `Sala3D.tsx`.

- **Comum**, em vinho (#a8324a), e **Premium**, um pouco mais clara (#b94059) e com o apoio de cabeça marcado em Papel. Números em Papel: 5,7:1 e 4,7:1.
- **Cadeira de rodas** (#35649f), com ícone; **Acompanhante** em azul-escuro (#274873), com borda tracejada (#7fa6d6). No 3D, os dois lugares têm a mesma moldura no piso.
- **Escolhida**: Cor do Filme. No 3D ela também brilha mais que a luz da sala permitiria, para o coral do Aranhaverso não se perder no vinho.
- **Apontada**: a própria cor, mais clara.
- **Ocupada**: no mapa, a cor do fundo, com borda de linha e um X (#77736c); no 3D, uma poltrona quase preta.
- **Erro** (#4a1414): fundo da mensagem de falha na compra, com texto Papel.

### Named Rules

**Regra da Cor do Filme.** O destaque sempre vem de `--cor`. As únicas cores fora dela são o vinho das Poltronas, o azul de acessibilidade e o vermelho de erro.

**Regra do Texto Preto.** Sobre a Cor do Filme, o texto é sempre preto; toda cor nova de filme precisa ser clara o bastante para isso.

## Typography

**Display, Body e Label:** Hanken Grotesk Variable, com `sans-serif` como reserva.

**Abertura:** Big Shoulders Variable, só em "ABSOLUTE" (200) e "CINEMA" (900), que engrossa ao carregar.

No resto do site, uma família só. A hierarquia vem do tamanho e do peso: quanto maior o texto, mais fino.

### Hierarchy

- **Palavra** (300, `min(190vw / letras, 38vh)`, 0.95, -0.05em): nome curto do filme na base do catálogo.
- **Display** (200, `clamp(2.75rem, 6vw, 6.5rem)`, 300, -0.04em): título do filme, até 13 caracteres por linha. Avisos e lista de Ingressos usam `clamp(2.5rem, 7vw, 6rem)`; Resumo, até 4rem; Ingresso, até 3.25rem.
- **Número** (200, 2.5rem, 1.1, -0.03em): horário da Sessão. O total do Resumo usa 3rem.
- **Headline** (300, 1.75rem, 1.2, -0.02em): seções da página e total na barra de Poltronas.
- **Sinopse** (400, 1rem, até 24rem de largura): sobre o pôster; 300 e 1.35rem em telas estreitas.
- **Body** (400, 1rem, 1.5): textos e controles; 500 em botões e valores.
- **Label** (400, 0.9375rem): legenda das Poltronas; 0.875rem no celular, nos números do mapa e na nota do Ingresso.

### Named Rules

**Regra do Traço Fino.** Peso 200 em títulos e números grandes, 300 nos médios e 400 ou mais no texto corrido.

**Regra dos Números Alinhados.** Horários, datas e preços usam `tabular-nums`.

## Layout

- **Margem lateral:** `--margem`, `clamp(1rem, 3vw, 2.75rem)`, em todas as páginas.
- **Abertura:** 100dvh com "ABSOLUTE" sobre "CINEMA", na mesma largura, e um botão para os filmes. À frente do texto, no centro, a figura recortada em preto e branco na poltrona vermelha (`public/abertura.png`), que nunca pode impedir a leitura das palavras. Quem volta de outra página cai direto no catálogo.
- **Logo:** "Lume" em traço fino e uma pipoca inclinada em preto e branco (`public/pipoca.svg`), num só SVG, com a mesma base e espessura de linha, no alto à esquerda da abertura. A pipoca sozinha é o ícone da aba. É assinatura, não botão.
- **Catálogo:** 100dvh logo abaixo da abertura. Pôsteres cortados em tiras verticais de `clamp(5rem, 10vw, 21dvh)`, no centro; a ativa ganha altura, não largura. A legenda fica no topo e a palavra gigante, na base.
- **Filme:** o pôster cobre a tela (100dvh), enquadrado pelo `foco` de cada filme. Título no alto à esquerda, sinopse à direita, play no centro, ficha e botão na base. Abaixo, as Sessões. Até 900px, a sinopse desce para junto das Sessões.
- **Poltronas:** 100dvh em três faixas: cabeçalho, palco e barra de compra. O palco mantém no mínimo 18rem.
- **Resumo:** até 68rem, em 3fr e 2fr. **Ingresso:** até 60rem, centralizado.
- **Ritmo:** 4 a 6px entre controles do mesmo grupo; 1.5rem dentro de uma seção; 3rem ou mais entre seções.
- **Até 760px:** páginas em uma coluna e Poltronas abertas no mapa 2D. O catálogo vira carrossel, com pôsteres de `min(44vw, 24dvh)`; isso também vale para telas de toque.

## Elevation & Depth

Não há sombras projetadas. A profundidade vem de três tons, Preto da Sala, Carvão e Grafite, e da imagem do filme atrás do conteúdo.

### Shadow Vocabulary

- **Dia escolhido** (`inset 0 0 0 2px var(--cor)`): contorno interno que não desloca o layout.
- **Opção marcada** (`inset 0 0 0 1px var(--cor)`): reforça a borda da Cor do Filme.
- **Poltrona escolhida** (`inset 0 0 0 2px #000`): anel preto entre a borda e o preenchimento.

Um véu preto em degradê, mais forte no topo e na base, garante a leitura dos textos sobre o pôster. O play tem borda clara de 1px e usa preto a 42% com desfoque de 6px.

### Named Rules

**Regra do Escuro Plano.** `box-shadow` serve apenas como contorno interno de seleção, nunca para fazer algo flutuar.

## Shapes

- **Controles** (6px): botões, dias, opções, mensagens e miniaturas.
- **Partes internas** (4px): botões do alternador. **Amostras** (3px): legenda das Poltronas.
- **Ingresso** (14px): o maior raio, exclusivo dele.
- **Círculo** (50%): play e marcador de opção.
- **Poltrona no mapa** (6px 6px 4px 4px): mais arredondada no encosto.
- **Pôsteres e imagens em tela cheia:** cantos retos.
- **Linhas:** 1px entre itens de lista; picote de 2px no Ingresso.
- **Ícones:** SVG de 24 unidades, traço de 1.5 e pontas redondas, exibidos em 1.25rem.

## Components

### Buttons

Blocos compactos e diretos, sem borda nem sombra.

- **Principal** (`.botao`): Cor do Filme com texto preto 500, 6px, 0.8rem 1.4rem. Clareia 15% sob o cursor e escurece 10% ao pressionar.
- **Secundário:** Carvão com texto Papel.
- **Desativado:** Carvão com texto Cinza Apagado.
- **Ícone** (voltar, fechar): Carvão, 2.75rem; o de voltar passa a Grafite sob o cursor.
- **Foco:** contorno Papel de 2px a 3px de distância, em todos os controles. Em pôsteres e dias, ele fica por dentro.

### Navigation

Dois blocos separados por 4px, fixos no centro da base: Filmes e Ingressos. O atual usa Grafite com texto Papel. O menu some durante a compra (Poltronas e Resumo).

### Chips

- **Dias:** sete blocos Carvão; o escolhido usa Grafite e contorno interno da Cor do Filme.
- **Poltronas escolhidas:** código entre os botões de ver a tela e remover, cada um com 2.5rem.
- **Alternador Sala 3D / Mapa:** trilho Carvão com 3px de respiro; o modo atual usa Grafite.

### Inputs / Fields

Opções de Ingresso e pagamento são botões de rádio em blocos com borda Grafite. A marcada recebe fundo Carvão, contorno e marcador na Cor do Filme.

### Lista de Sessões

Linhas abertas, sem cartões: horário grande, Sala e Poltronas livres, separados por 1px. O horário ganha a Cor do Filme sob o cursor. Sessões iniciadas ficam apagadas e riscadas.

### Pôster do catálogo

Preto e branco. A tira ativa ganha cor e altura em 0,6s. As tiras sobem uma após a outra quando a seção entra na tela. Ao abrir, a tira se expande em 0,9s até cobrir a tela, revelando o resto do pôster sem deformá-lo; o véu e os textos surgem no final. Na volta, o pôster se recolhe até a tira. Com movimento reduzido, a troca é imediata.

### Mapa e Sala 3D

O mapa tem Poltronas de `clamp(1.75rem, 4.4vh, 2.5rem)`, separadas por 5px. A Sala 3D fica à meia-luz: a tela, plana e com moldura preta, brilha na Cor do Filme; um foco neutro no teto revela as Poltronas e as sombras são suaves. As paredes têm painéis de tecido com ondulação quase imperceptível e luminárias âmbar, sempre mais fracas que a Poltrona escolhida; as cortinas são de um vinho mais escuro que o das Poltronas. O piso é de carpete escuro, e só os corredores têm luz: um filete âmbar na quina de cada degrau, mais fraco que as luminárias. O foco precisa continuar neutro, para as ocupadas não puxarem para o marrom. Ao escolher uma Poltrona, a câmera viaja até ela em 1,3s.

### Ingresso

Papel claro com pôster à esquerda, dados no centro e código QR à direita, separados por picote. No celular, o código desce e o picote fica horizontal.

## Do's and Don'ts

### Do:

- **Do** usar `var(--cor)` em todo destaque e definir a cor nova em `src/domain/filmes.ts`.
- **Do** manter texto preto sobre a Cor do Filme.
- **Do** acompanhar a cor da Poltrona com forma, ícone, peso ou texto no mapa.
- **Do** usar 6px em controles e reservar 14px para o Ingresso.
- **Do** usar `cubic-bezier(0.16, 1, 0.3, 1)` nas mudanças de forma e trocar sem animação quando o sistema pedir movimento reduzido.

### Don't:

- **Don't** mostrar dois filmes em cor ao mesmo tempo no catálogo.
- **Don't** usar sombra projetada para separar superfícies; troque o tom.
- **Don't** pôr listas de Sessões ou de Ingressos dentro de cartões; use linhas de 1px.
- **Don't** usar a fonte da abertura em outro lugar nem engrossar títulos grandes.
- **Don't** usar fundo claro, no tema escuro, fora do Ingresso e dos botões no neutro Papel.
