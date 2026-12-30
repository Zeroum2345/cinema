# Sala 3D mais bonita: plano

Status: **concluído, etapas 1 a 9 aprovadas (vinho)**. Baseado na Proposta 1 (redesenhar por código). Os termos seguem o [CONTEXT.md](../CONTEXT.md).

**Como vamos trabalhar:** uma etapa por vez. Cada etapa termina com imagens de antes e depois, e a seguinte só começa com o seu "ok". Commit e publicação só quando você pedir.

## Contexto atual

- `src/sala/Sala3D.tsx` desenha a sala inteira por código, com three.js.
- Todas as poltronas usam uma única forma, repetida até 160 vezes; os espaços para cadeira de rodas usam outra.
- A forma são cinco blocos lisos. A premium só muda de cor.
- A luz geral é forte e não há sombras, então tudo parece plano.
- `src/domain/salas.ts` define posição e tipo de cada poltrona. O 3D, o mapa e a câmera usam esses dados.

## Requisitos

### Funcionais

- A poltrona parece uma poltrona de cinema: encosto curvo em gomos, assento macio, braços e porta-copos.
- A premium se distingue da comum pela forma, não só pela cor.
- Livre, ocupada, escolhida e apontada continuam fáceis de distinguir, com qualquer uma das seis cores de filme.
- Clique, arraste, câmera que "senta", mapa e compra funcionam como hoje.
- Legenda e mapa combinam com as novas cores, nos temas claro e escuro.

### Não funcionais

- **Leveza:** até 2.500 triângulos por poltrona no computador e 1.200 em aparelhos de toque. Nenhuma dependência nova nem modelo baixado.
- **Desenho sob demanda:** a cena continua sendo redesenhada só quando algo muda.
- **Visão livre:** o encosto tem no máximo 1,20 m, para não cobrir a tela de quem está na fileira de trás.

## Decisões de design

### 1. Manter as posições e trocar só a aparência

- `salas.ts` não muda, então sessões, ingressos, mapa e câmera ficam intactos.
- Cada poltrona tem 62 cm disponíveis. Por isso a premium **não será mais larga**, como sugeri na proposta: ela se destaca pelo encosto mais alto, apoio de cabeça e estofado mais cheio. Alargá-la exigiria mudar a quantidade de lugares.

### 2. Poltrona em duas partes: estofado e estrutura

- O estofado recebe a cor do estado; braços, base e porta-copos ficam sempre escuros.
- Hoje a poltrona inteira muda de cor, o que contribui para o aspecto de bloco.

### 3. Vinho escuro como cor padrão

- Conversa com a poltrona vermelha da abertura.
- É uma exceção à regra "só o filme traz cor", e será registrada no `DESIGN.md`.
- O coral do Homem-Aranha é próximo do vinho. Por isso, a escolhida também ficará levemente iluminada.
- Na etapa 2 você verá **vinho e grafite lado a lado** antes de decidir.

### 4. Poltronas antes da luz

- É a ordem que você pediu. Com a luz atual, as poltronas ainda não mostrarão todo o relevo; a etapa 6 completa o resultado.

## Desenho técnico

### Componentes

Em `poltrona.ts` e `Sala3D.tsx`:

- `criarPoltrona()` passa a devolver estofado e estrutura, com variações comum e premium.
- `Lote` continua desenhando muitas poltronas de uma vez, agora um lote por forma.
- O clique vale nas duas partes da poltrona.

### Arquivos alterados

| Arquivo | Mudança |
|---|---|
| `src/sala/poltrona.ts` (novo) | Forma das poltronas, com teste de medidas e peso |
| `src/sala/Sala3D.tsx` | Usa as novas formas; depois luz, tela e ambiente |
| `src/estilo.css` | Cores da legenda e do mapa |
| `DESIGN.md` | Novas cores e a exceção do vinho |

## Plano de implementação

### Parte A: poltronas

1. **Forma da poltrona comum**
   - Encosto curvo em gomos, assento, braços, porta-copos e base, nas cores atuais.
   - **Você valida:** a silhueta, de perto e na sala cheia.
2. **Tecido e cor**
   - Textura de veludo gerada por código e estrutura escura.
   - **Você valida:** vinho ou grafite.
3. **Premium, acompanhante e espaço para cadeira de rodas**
   - Premium com encosto mais alto e apoio de cabeça; espaço com o símbolo de acessibilidade no piso e em uma placa, porque a fileira de trás esconde o piso na vista geral.
   - **Você valida:** se cada tipo é reconhecível sem ler a legenda.
4. **Estados e legenda**
   - Livre, ocupada, apontada e escolhida; legenda e mapa com as mesmas cores.
   - **Você valida:** se dá para achar um lugar livre de relance.
5. **Conferência das poltronas**
   - Versão mais leve para aparelhos de toque, revisão nos três tamanhos de sala, testes e build.
   - **Você valida:** se publicamos as poltronas ou seguimos direto para a sala.

### Parte B: sala

Os detalhes serão ajustados com o que aprendermos na Parte A.

6. **Luz e sombras:** sala mais escura, sombras suaves e brilho vindo da tela.
7. **Tela:** plana, com moldura. A curvatura foi testada e descartada: no cinema, a tela costuma ser plana.
8. **Paredes:** painéis acústicos, luminárias e cortinas ao lado da tela.
9. **Piso:** carpete, degraus e corredores iluminados.

## Testes

**Em toda etapa**
- `npm test` e `npm run build`.
- Imagens de antes e depois da vista geral e da visão sentada.
- Clicar escolhe a poltrona certa; arrastar não escolhe nenhuma.

**Na etapa 5 e ao final da Parte B**
- Salas de 48, 96 e 160 poltronas; visão da primeira fileira, da última e dos cantos.
- As seis cores de filme, com atenção ao Homem-Aranha sobre o vinho.
- Tela de computador e celular simulado, nos temas claro e escuro.
- Contagem de triângulos e tempo de desenho da sala de 160, comparados aos de hoje.

Não há teste automático para aparência: ela depende das imagens e da sua validação.

## Limitações

- O resultado será estilizado, não fotorrealista.
- A fluidez em celular real só pode ser confirmada em um aparelho seu.

## Fora do escopo

- Mudar quantidade, posição ou preço das poltronas.
- Modelos 3D prontos e vídeo na tela da sala.

## Publicação

Cada publicação é um envio à `main`, que atualiza o site automaticamente. Para desfazer, basta reverter o commit.

## Referências

- [Plano original do Lume](plano-lume.md)
- [DESIGN.md](../DESIGN.md)
