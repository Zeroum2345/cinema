# Lume: plano de implementação

Status: **aguardando aprovação**. Baseado na Proposta 1 (sala 3D gerada por código). Os termos seguem o [CONTEXT.md](../CONTEXT.md).

## Decisões pendentes

O plano abaixo assume a opção recomendada em cada uma.

### P1. Três salas não comportam a programação combinada

Combinamos 8 filmes, 3 a 5 sessões por filme ao dia e 3 salas. Isso não cabe sem sessões sobrepostas: uma rodada dos 8 filmes ocupa cerca de 21 h de sala (com 25 min de limpeza por sessão). Três rodadas somam cerca de 64 h, e três salas funcionando 12 h oferecem 36 h.

- **a) 8 salas, em três tamanhos (recomendada):** cada filme ocupa uma sala por dia, com rodízio diário. Mantém 3 a 5 sessões e os três formatos.
- b) 3 salas, com 1 ou 2 sessões por filme ao dia.
- c) 3 salas e menos filmes.

### P2. Origem das imagens dos filmes

- **a) Começar com as miniaturas dos trailers, carregadas direto do YouTube (recomendada):** nada é baixado e o site fica utilizável logo. São horizontais, então o pôster será um recorte e pode incluir texto ou logotipo.
- b) Você fornece 8 pôsteres verticais e 8 imagens horizontais.
- c) Eu indico uma fonte e os arquivos, e só baixo após sua aprovação.

Passar de (a) para (b) ou (c) muda apenas `src/domain/filmes.ts` e os arquivos de imagem.

### P3. Espaço para cadeira de rodas

- **Recomendação:** pode ser comprado sozinho. A poltrona do acompanhante só é vendida junto com o espaço vizinho.

## Current Context

- O repositório não tem commits nem código do site.
- Uma execução interrompida deixou `package.json`, `package-lock.json`, `.gitignore` e `node_modules/`. As dependências de produção foram instaladas; as de desenvolvimento, não. A Fase 1 parte desses arquivos.
- O site é uma demonstração: não vende nem cobra nada.

## Requirements

### Functional Requirements

**Catálogo**
- 8 pôsteres estreitos, em preto e branco, sobre fundo preto.
- Sob o cursor ou com foco do teclado, o pôster ganha cor e cresce, e o nome do filme aparece gigante e translúcido ao fundo.
- Nenhum trailer toca no catálogo.
- Em telas de toque ou estreitas, vira um carrossel com o pôster central em cor.

**Filme**
- O clique abre a imagem em tela cheia, com título, ficha técnica e sinopse.
- Um botão de play central, levemente transparente, abre o trailer com som. Fechar interrompe o vídeo.
- "Escolher sessão" leva aos próximos 7 dias e aos horários. Sessões já iniciadas ficam indisponíveis.

**Poltronas**
- Sala 3D que gira e permite escolher poltronas por clique.
- Ao escolher uma poltrona, a câmera vai até ela e mostra a tela daquele ângulo. "Ver a sala inteira" retorna.
- Cada poltrona escolhida aparece em uma lista, que permite rever sua visão ou removê-la.
- Um botão alterna entre 3D e mapa 2D sem perder a seleção.
- Máximo de 8 poltronas por compra.

**Resumo e pagamento simulado**
- Inteira ou meia por poltrona, com o total atualizado.
- Escolha entre Pix e cartão, sem campos de dados e com aviso de demonstração.

**Ingresso**
- Mostra filme, sala, data, horário, poltronas, código e QR code ilustrativo.
- As compras continuam acessíveis em "Ingressos" após recarregar, e suas poltronas ficam ocupadas.

### Non-Functional Requirements

- **Idioma:** pt-BR, preços em R$.
- **Desempenho:** o código 3D só carrega na etapa das poltronas; a cena só é redesenhada quando algo muda.
- **Acessibilidade:** fluxo completo pelo teclado usando o mapa 2D, foco visível, movimento reduzido respeitado e estado da poltrona nunca indicado só por cor no mapa.
- **Sem 3D:** se o navegador não oferecer WebGL ou a cena falhar, o mapa 2D assume.

## Design Decisions

### 1. Uma única descrição da sala
A cena 3D, o mapa 2D e a câmera usarão a mesma lista de poltronas, com posição e tipo, porque:
- as duas visões não podem divergir;
- mudar uma sala exige editar só os dados.

### 2. Sessões e ocupação calculadas
Serão derivadas de filme, data e horário, sem sorteio a cada visita, porque:
- a mesma sessão sempre mostra a mesma ocupação;
- os 7 dias avançam sozinhos, sem servidor nem manutenção.

### 3. Endereço da página como estado
Filme, sessão e poltronas escolhidas ficam na URL (`#/sessao/<id>/resumo?p=F7,F8`), porque:
- voltar e recarregar preservam a escolha;
- dispensa biblioteca de rotas e funciona em hospedagem estática.

Como a URL pode ser editada, a seleção é sempre validada de novo.

### 4. Compras em `localStorage`
- É suficiente para uma demonstração em um único navegador.
- A disponibilidade é conferida outra vez ao confirmar, para cobrir duas abas abertas.
- Se não for possível salvar, a compra falha com uma mensagem, sem emitir ingresso.

### 5. Câmera sentada e visão geral
- Na visão geral, arrastar gira a sala. Sentado, arrastar olha ao redor.
- Arrastar não pode selecionar uma poltrona por engano.
- Com movimento reduzido, a câmera muda de posição sem animação.

### 6. Imagem na tela da sala
A tela 3D mostra uma imagem do filme, e uma luz da cor dele ilumina a sala. O player do YouTube não pode ser usado como textura.

### 7. Direção visual

| Elemento | Definição |
|---|---|
| Fundo | `#000000` |
| Texto | `#F2F0EC`; secundário `#A3A09A` |
| Superfícies | `#1C1B1A` |
| Destaque | Uma cor própria por filme, usada na seleção e nos botões |
| Fonte | Hanken Grotesk: 200 em títulos grandes, 400 nos textos |
| Navegação | Barra flutuante embaixo, com Lume, Filmes e Ingressos |

O momento marcante é a cor surgindo no catálogo. O restante fica quieto: sem brilhos, gradientes decorativos ou animação de entrada em cada seção.

### 8. Skill `impeccable` em todo o front-end
Toda interface será desenhada, construída e revisada com a skill `impeccable`:
- **Antes do código visual:** registrar o produto em `PRODUCT.md` e definir a direção. Se a skill gerar opções de direção, você escolhe uma na página de decisão antes de qualquer tela ser escrita.
- **Limites:** a referência do Dribbble, o fundo preto, a fonte fina e o minimalismo já estão decididos. A skill refina dentro deles; a tabela da decisão 7 é o ponto de partida, e qualquer mudança nela passa por você.
- **Abordagem por tela:** catálogo e filme priorizam a experiência; sessão, poltronas e resumo priorizam clareza e rapidez.
- **No fim:** revisar com `critique`, `audit` e `polish`, e registrar o visual construído em `DESIGN.md`.

## Technical Design

### 1. Data Models

```ts
type Filme = {
  id: string; titulo: string; curto: string // "curto" é a palavra gigante do catálogo
  ano: number; direcao: string; minutos: number; generos: string[]; sinopse: string
  trailer: string // id do YouTube
  cor: string
}

type Poltrona = {
  id: string // "F7"
  fileira: string; numero: number
  tipo: 'comum' | 'premium' | 'cadeirante' | 'acompanhante'
  posicao: [x: number, y: number, z: number]
}

type Sala = {
  id: number; nome: string; poltronas: Poltrona[]
  tela: { largura: number; altura: number; posicao: [number, number, number] }
}

type Sessao = { id: string; filme: Filme; sala: Sala; inicio: Date }

type Pedido = {
  codigo: string; sessaoId: string
  itens: { poltrona: string; meia: boolean }[]
  pagamento: 'pix' | 'cartao'; total: number // centavos
}
```

### 2. Regras

- **Tamanhos das salas:** 6 × 8 (48), 8 × 12 (96) e 10 × 16 (160), com corredores. Os totais incluem os espaços para cadeira de rodas e acompanhantes.
- **Sessões:** começam por volta das 13h. O intervalo é a duração mais 25 min, arredondado para cima em dezenas. Última entrada até 22h20 e no máximo 5 por dia.
- **Preço:** inteira R$ 40; premium R$ 55; meia é 50% do total da poltrona. Cálculo em centavos.
- **Remover um espaço para cadeira de rodas** também remove o acompanhante ligado a ele.

### 3. Integration Points

- **YouTube:** player `youtube-nocookie.com`, carregado só após o clique no play, e miniaturas, se P2 for (a).
- Nenhuma outra integração.

Trailers que o YouTube marca como incorporáveis:

| Filme | Trailer |
|---|---|
| Duna: Parte 2 | `2JSy9OgwP7I` |
| Blade Runner 2049 | `g-LzzkTi6hk` |
| Mad Max: Estrada da Fúria | `NH5TpcVaqCQ` |
| O Grande Hotel Budapeste | `sF7hAbQR7kk` |
| Parasita | `m4jfE-TxC24` |
| La La Land | `n6Etrby2jwU` |
| Homem-Aranha: Através do Aranhaverso | `O8UGVY-wZsg` |
| Ainda Estou Aqui | `_NzqP0jmk3o` |

### 4. Files Changes

| Arquivo | Conteúdo |
|---|---|
| `package.json`, `package-lock.json`, `.gitignore` | Já existem; completar dependências |
| `index.html`, `vite.config.ts`, `tsconfig.json` | Configuração |
| `.claude/launch.json` | Abrir o site no navegador do app |
| `PRODUCT.md`, `DESIGN.md` | Produto e sistema visual, exigidos pela `impeccable` |
| `src/main.tsx`, `src/App.tsx`, `src/rota.ts` | Entrada, páginas e leitura da URL |
| `src/estilo.css` | Todo o visual |
| `src/domain/filmes.ts` | Os 8 filmes |
| `src/domain/salas.ts` | Salas e posições das poltronas |
| `src/domain/sessoes.ts` | Programação dos 7 dias |
| `src/domain/compra.ts` | Ocupação, seleção, preço e pedidos |
| `src/domain/domain.test.ts` | Testes das regras |
| `src/paginas/Catalogo.tsx` | Catálogo |
| `src/paginas/PaginaFilme.tsx` | Filme, trailer e sessões |
| `src/paginas/Poltronas.tsx` | Alternância 3D/2D e seleção |
| `src/paginas/Resumo.tsx` | Resumo e pagamento simulado |
| `src/paginas/Ingressos.tsx` | Ingresso e lista de compras |
| `src/sala/Sala3D.tsx` | Cena, poltronas e câmera |
| `src/sala/Mapa2D.tsx` | Mapa acessível |

## Implementation Plan

Cada fase termina com algo verificável.

1. **Fase 1: base e regras**
   - Completar dependências e configuração.
   - Escrever filmes, salas, sessões e compra, com os testes.
   - **Pronto quando:** os testes passam e a tipagem não tem erros.

2. **Fase 2: catálogo, filme e sessões**
   - Preparar a `impeccable`: criar `PRODUCT.md` e definir a direção visual com você.
   - Criar visual base, navegação, catálogo, página do filme, trailer e escolha de sessão.
   - **Pronto quando:** dá para ir do catálogo até uma sessão em computador e celular, e os 8 trailers tocam.

3. **Fase 3: poltronas** (com a `impeccable`)
   - Criar o mapa 2D e a seleção primeiro, depois a cena 3D, o clique e a câmera.
   - **Pronto quando:** 2D e 3D mostram a mesma seleção e a visão está correta na primeira fileira, na última e nos cantos dos três tamanhos de sala.

4. **Fase 4: resumo, pagamento simulado e ingresso** (com a `impeccable`)
   - Criar as duas páginas, salvar a compra e listar os ingressos.
   - **Pronto quando:** uma compra sobrevive ao recarregamento e suas poltronas aparecem ocupadas.

5. **Fase 5: revisão final**
   - Rodar `critique`, `audit` e `polish` da `impeccable`, corrigir os problemas e gerar `DESIGN.md`.
   - Conferir teclado, movimento reduzido, falta de WebGL, tamanhos de tela e build.
   - **Pronto quando:** todos os itens da próxima seção foram conferidos.

## Testing Strategy

### Unit Tests

Com o executor de testes do próprio Node, sem biblioteca adicional:
- salas com 48, 96 e 160 poltronas, sem identificadores repetidos;
- 3 a 5 sessões por filme ao dia, sem sobreposição na mesma sala;
- sessão iniciada ou fora dos 7 dias não pode ser comprada;
- ocupação idêntica em leituras repetidas;
- limite de 8 e regra do acompanhante;
- preços de inteira, meia e premium;
- seleção inválida na URL é descartada;
- poltrona comprada fica ocupada e não pode ser comprada de novo;
- `localStorage` corrompido ou indisponível não derruba o site.

### Integration Tests

No navegador, sem automação permanente:
- compra completa em computador (1280 px) e celular (375 px);
- compra completa só com o teclado;
- voltar e recarregar em cada etapa;
- arrastar a sala sem selecionar poltronas;
- console sem erros.

## Future Considerations

### Fora do escopo

Login, pagamento real, servidor, painel administrativo, busca e publicação.

### Known Limitations

- As compras existem só naquele navegador.
- O QR code não dá acesso a nada.
- O desempenho 3D será conferido em tela de celular simulada; o teste em aparelho real depende de você.
- A classificação indicativa ficará de fora até ser confirmada em fonte oficial.
- Um trailer pode ser removido ou bloqueado pelo YouTube a qualquer momento.

## Dependencies

- **Produção (instaladas):** React, Three.js, React Three Fiber, `qrcode.react`, Hanken Grotesk.
- **Desenvolvimento (a instalar):** Vite, seu plugin para React, TypeScript e os tipos correspondentes.

## Security Considerations

- Nenhum dado pessoal ou de pagamento é pedido.
- Pôsteres e trailers pertencem aos estúdios; uso comercial exigiria licença.
