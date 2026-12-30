import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { acharPoltrona } from '../domain/compra.ts'
import { imagemDoFilme, type Filme } from '../domain/filmes.ts'
import { DEGRAU, PASSO_FILEIRA, type Poltrona, type Sala } from '../domain/salas.ts'
import { TRACOS } from '../Icone.tsx'
import { movimentoReduzido } from '../rota.ts'
import { criarDegraus } from './degraus.ts'
import { criarCanelado, criarCortinas, criarParede, medidas } from './paredes.ts'
import { criarEspaco, criarMarcacao, criarPiso, criarPoltrona, criarVeludo } from './poltrona.ts'

type Props = {
  sala: Sala
  filme: Filme
  ocupadas: Set<string>
  selecao: string[]
  visao: string | null
  apontada?: string
  onEscolher: (p: Poltrona) => void
  onApontar: (p: Poltrona | null) => void
}

// Tons médios e escuros: a escolhida, na cor clara do filme, é sempre a mais luminosa da sala.
// A legenda e o mapa usam versões mais claras destes tons, para os números ficarem legíveis (`.t-*` em estilo.css).
const CORES = { comum: '#761830', premium: '#962c45', acompanhante: '#34517f', cadeirante: '#6ba3f2', ocupada: '#211f1f' }
// Acima de 1, a cor passa do que a luz da sala permitiria: a escolhida parece acesa, e a apontada clareia sem mudar de tom.
const BRILHO = { escolhida: 1.5, apontada: 2.6 }
const TOQUE = matchMedia('(pointer: coarse)').matches
const ALTURA_DOS_OLHOS = 1.18

export default function Sala3D(props: Props) {
  const { sala, filme, visao, apontada, ocupadas } = props
  const lugares = useMemo(() => {
    const de = (...tipos: Poltrona['tipo'][]) => sala.poltronas.filter((p) => tipos.includes(p.tipo))
    return { comuns: de('comum', 'acompanhante'), premium: de('premium'), espacos: de('cadeirante'), acompanhantes: de('acompanhante') }
  }, [sala])
  const { comum, premium, espaco, piso, veludo, comSimbolo, semSimbolo } = useMemo(
    () => ({
      comum: criarPoltrona({ leve: TOQUE }),
      premium: criarPoltrona({ premium: true, leve: TOQUE }),
      espaco: criarEspaco(),
      piso: criarPiso(),
      veludo: criarVeludo(),
      comSimbolo: criarMarcacao(TRACOS.cadeira),
      semSimbolo: criarMarcacao(),
    }),
    [],
  )
  // O Canvas espera o navegador avisar o tamanho do palco, o que pode atrasar até a primeira interação.
  useEffect(() => void dispatchEvent(new Event('resize')), [])

  const clicavel = apontada && !ocupadas.has(apontada)

  return (
    <div
      className="cena"
      role="img"
      aria-label="Sala em 3D. Para escolher poltronas pelo teclado, use o modo Mapa."
      style={{ cursor: clicavel ? 'pointer' : 'grab' }}
    >
      <Canvas frameloop="demand" shadows="percentage" dpr={[1, TOQUE ? 1.5 : 2]} camera={{ near: 0.05, far: 80 }}>
        <color attach="background" args={['#0b0a0a']} />
        <Luz sala={sala} filme={filme} />
        <Ambiente sala={sala} filme={filme} veludo={veludo} />
        <Tela sala={sala} filme={filme} />
        {[
          { poltronas: lugares.comuns, forma: comum },
          { poltronas: lugares.premium, forma: premium },
        ].map(({ poltronas, forma }, i) => (
          <Lote key={i} {...props} poltronas={poltronas} forma={forma.estofado} estrutura={forma.estrutura}>
            <meshPhysicalMaterial
              vertexColors
              map={veludo}
              bumpMap={veludo}
              bumpScale={1.5}
              roughness={0.95}
              sheen={1}
              sheenRoughness={0.45}
              sheenColor="#352a2b"
            />
          </Lote>
        ))}
        <Lote {...props} poltronas={lugares.espacos} forma={espaco.marcas} estrutura={espaco.suporte}>
          <meshStandardMaterial map={comSimbolo} roughness={0.8} />
        </Lote>
        {/* A mesma marcação sob o acompanhante mostra que os dois lugares formam um par. */}
        <Lote {...props} poltronas={lugares.acompanhantes} forma={piso}>
          <meshStandardMaterial map={semSimbolo} roughness={0.8} />
        </Lote>
        <Camera sala={sala} visao={visao} />
      </Canvas>
    </div>
  )
}

/** Todas as poltronas de uma mesma forma, desenhadas de uma só vez. */
function Lote({ poltronas, forma, filme, ocupadas, selecao, apontada, onEscolher, onApontar, estrutura, children }: Props & {
  poltronas: Poltrona[]
  forma: THREE.BufferGeometry
  /** Parte que não muda de cor. */
  estrutura?: THREE.BufferGeometry
  /** Material da forma. */
  children: ReactNode
}) {
  const malha = useRef<THREE.InstancedMesh>(null)
  const malhaDaEstrutura = useRef<THREE.InstancedMesh>(null)
  const invalidate = useThree((s) => s.invalidate)

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    for (const { current } of [malha, malhaDaEstrutura]) {
      if (!current) continue
      poltronas.forEach((p, i) => current.setMatrixAt(i, m.makeTranslation(...p.posicao)))
      current.instanceMatrix.needsUpdate = true
      current.computeBoundingSphere()
    }
  }, [poltronas])

  useLayoutEffect(() => {
    const cor = new THREE.Color()
    poltronas.forEach((p, i) => {
      const ocupada = ocupadas.has(p.id)
      const escolhida = selecao.includes(p.id)
      cor.set(ocupada ? CORES.ocupada : escolhida ? filme.cor : CORES[p.tipo])
      if (escolhida) cor.multiplyScalar(BRILHO.escolhida)
      else if (p.id === apontada && !ocupada) cor.multiplyScalar(BRILHO.apontada)
      malha.current!.setColorAt(i, cor)
    })
    malha.current!.instanceColor!.needsUpdate = true
    invalidate()
  }, [poltronas, ocupadas, selecao, apontada, filme, invalidate])

  const alvo = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    e.stopPropagation()
    return poltronas[e.instanceId!]
  }
  const eventos = {
    // Arrastar para girar também termina em clique; só conta o que quase não se moveu.
    onClick: (e: ThreeEvent<MouseEvent>) => e.delta < 5 && onEscolher(alvo(e)),
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      const p = alvo(e)
      if (p.id !== apontada) onApontar(p)
    },
    onPointerOut: () => onApontar(null),
  }
  return (
    <>
      <instancedMesh ref={malha} castShadow={!!estrutura} receiveShadow args={[forma, undefined, poltronas.length]} {...eventos}>
        {children}
      </instancedMesh>
      {estrutura && (
        <instancedMesh ref={malhaDaEstrutura} castShadow receiveShadow args={[estrutura, undefined, poltronas.length]} {...eventos}>
          <meshStandardMaterial color="#1c1a1a" roughness={0.45} />
        </instancedMesh>
      )}
    </>
  )
}

/** Sala à meia-luz: a tela ilumina de frente, na cor do filme, e um foco no teto revela o vinho por trás. */
function Luz({ sala, filme }: { sala: Sala; filme: Filme }) {
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)
  const [, yTela, zTela] = sala.tela.posicao
  const fundo = (sala.fileiras - 1) * PASSO_FILEIRA
  const alvo = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(0, (sala.fileiras * DEGRAU) / 2, fundo / 2)
    return o
  }, [sala, fundo])
  const corDaTela = useMemo(() => new THREE.Color(filme.cor).lerp(new THREE.Color('#ffffff'), 0.25), [filme])

  // Nada que faz sombra se move: ela é calculada uma vez por sala, e não a cada quadro.
  useLayoutEffect(() => {
    const refazer = () => {
      gl.shadowMap.needsUpdate = true
      invalidate()
    }
    gl.shadowMap.autoUpdate = false
    refazer()
    // O navegador do celular pode descartar a cena em segundo plano, e as sombras vão junto.
    gl.domElement.addEventListener('webglcontextrestored', refazer)
    return () => gl.domElement.removeEventListener('webglcontextrestored', refazer)
  }, [gl, sala, invalidate])

  const sombra = {
    castShadow: true,
    'shadow-mapSize': TOQUE ? [1024, 1024] : [2048, 2048],
    'shadow-normalBias': 0.03,
    'shadow-camera-near': 0.5,
    'shadow-camera-far': 40,
  } as const
  return (
    <>
      <primitive object={alvo} />
      <ambientLight intensity={0.55} color="#fff1ec" />
      <spotLight
        {...sombra}
        position={[1.5, sala.fileiras * DEGRAU + 9, fundo + 5]}
        target={alvo}
        angle={Math.atan((sala.largura / 2 + 4) / 9)}
        penumbra={1}
        decay={0}
        intensity={3}
        color="#ffeee2"
        shadow-radius={5}
      />
      <spotLight
        {...sombra}
        position={[0, yTela, zTela + 0.1]}
        target={alvo}
        angle={1.2}
        penumbra={1}
        decay={1}
        intensity={26}
        color={corDaTela}
        shadow-radius={8}
      />
      <pointLight position={[0, yTela, zTela + 1.2]} intensity={sala.tela.largura * 6} color={corDaTela} />
    </>
  )
}

function Ambiente({ sala, filme, veludo }: { sala: Sala; filme: Filme; veludo: THREE.Texture }) {
  const { largura, altura, frente, fundo } = medidas(sala)
  const cortinas = useMemo(() => criarCortinas(sala), [sala])
  const [foco, canelado] = useMemo(() => [criarFoco(), criarCanelado()], [])
  const brilho = useMemo(() => criarBrilho(largura, altura, sala.tela), [largura, altura, sala])
  useEffect(() => () => brilho.dispose(), [brilho])
  return (
    <>
      {/* Só as faces internas aparecem: de fora, enxerga-se através da parede mais próxima. */}
      <mesh receiveShadow position={[0, altura / 2 - 0.01, (frente + fundo) / 2]}>
        <boxGeometry args={[largura, altura, fundo - frente]} />
        <meshStandardMaterial color="#2e2a27" roughness={1} side={THREE.BackSide} dithering />
      </mesh>
      {/* O clarão da tela na parede atrás dela. */}
      <mesh position={[0, altura / 2 - 0.01, frente + 0.02]}>
        <planeGeometry args={[largura, altura]} />
        <meshBasicMaterial map={brilho} color={filme.cor} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} dithering />
      </mesh>
      <mesh geometry={cortinas} receiveShadow>
        <meshPhysicalMaterial
          map={veludo}
          bumpMap={veludo}
          bumpScale={3}
          color="#4c1b27"
          roughness={0.95}
          sheen={1}
          sheenRoughness={0.45}
          sheenColor="#352a2b"
          dithering
        />
      </mesh>
      <Parede sala={sala} lado={-1} foco={foco} canelado={canelado} />
      <Parede sala={sala} lado={1} foco={foco} canelado={canelado} />
      <Piso sala={sala} veludo={veludo} foco={foco} />
    </>
  )
}

function Piso({ sala, veludo, foco }: { sala: Sala; veludo: THREE.Texture; foco: THREE.Texture }) {
  const { carpete, luzes, clarao } = useMemo(() => criarDegraus(sala), [sala])
  return (
    <>
      <mesh geometry={carpete} castShadow receiveShadow>
        <meshStandardMaterial map={veludo} bumpMap={veludo} bumpScale={2} color="#33272a" roughness={1} dithering />
      </mesh>
      <mesh geometry={luzes}>
        <meshBasicMaterial color="#6a4627" />
      </mesh>
      <mesh geometry={clarao}>
        <meshBasicMaterial map={foco} color="#ffb878" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} dithering />
      </mesh>
    </>
  )
}

/** Some quando a câmera passa para fora dela, como a parede em que se apoia. */
function Parede({ sala, lado, foco, canelado }: { sala: Sala; lado: -1 | 1; foco: THREE.Texture; canelado: THREE.Texture }) {
  const { paineis, lampadas, clarao } = useMemo(() => criarParede(sala, lado), [sala, lado])
  const grupo = useRef<THREE.Group>(null)
  useFrame(({ camera }) => {
    grupo.current!.visible = camera.position.x * lado < medidas(sala).largura / 2
  })
  return (
    <group ref={grupo}>
      <mesh geometry={paineis} receiveShadow>
        <meshStandardMaterial map={canelado} color="#483f3b" roughness={1} dithering />
      </mesh>
      <mesh geometry={lampadas}>
        <meshBasicMaterial color="#8a5c33" />
      </mesh>
      {/* Luz desenhada, e não calculada: uma fonte de verdade por luminária pesaria no celular. */}
      <mesh geometry={clarao}>
        <meshBasicMaterial map={foco} color="#ffb878" transparent opacity={0.17} blending={THREE.AdditiveBlending} depthWrite={false} dithering />
      </mesh>
    </group>
  )
}

/** Halo desfocado em volta da tela, do tamanho da parede. */
function criarBrilho(largura: number, altura: number, tela: Sala['tela']) {
  const escala = 256 / largura
  const quadro = document.createElement('canvas')
  quadro.width = 256
  quadro.height = Math.round(altura * escala)
  const c = quadro.getContext('2d')!
  c.fillRect(0, 0, quadro.width, quadro.height)
  // Só a sombra interessa: o retângulo que a projeta fica fora do quadro.
  c.shadowColor = '#fff'
  c.shadowBlur = 2.4 * escala
  c.shadowOffsetX = 2 * quadro.width
  const topo = altura - 0.01 - tela.posicao[1] - tela.altura / 2
  c.fillRect((largura - tela.largura) / 2 * escala - 2 * quadro.width, topo * escala, tela.largura * escala, tela.altura * escala)
  const textura = new THREE.CanvasTexture(quadro)
  textura.colorSpace = THREE.SRGBColorSpace
  return textura
}

/** Mancha de luz que some para as bordas. */
function criarFoco() {
  const quadro = document.createElement('canvas')
  quadro.width = quadro.height = 128
  const c = quadro.getContext('2d')!
  const degrade = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [onde, tom] of [[0, 255], [0.15, 170], [0.4, 70], [0.7, 18], [1, 0]]) degrade.addColorStop(onde, `rgb(${tom} ${tom} ${tom})`)
  c.fillStyle = degrade
  c.fillRect(0, 0, 128, 128)
  const textura = new THREE.CanvasTexture(quadro)
  textura.colorSpace = THREE.SRGBColorSpace
  return textura
}

/** Moldura em volta da tela. */
function criarMoldura({ largura, altura }: Sala['tela']) {
  const [borda, fundura] = [0.12, 0.14]
  const travessa = (s: number) =>
    new THREE.BoxGeometry(largura + 2 * borda, borda, fundura).translate(0, (s * (altura + borda)) / 2, 0)
  const lateral = (s: number) => new THREE.BoxGeometry(borda, altura, fundura).translate((s * (largura + borda)) / 2, 0, 0)
  return mergeGeometries([travessa(1), travessa(-1), lateral(1), lateral(-1)])!
}

function Tela({ sala, filme }: { sala: Sala; filme: Filme }) {
  const { largura, altura, posicao } = sala.tela
  const moldura = useMemo(() => criarMoldura(sala.tela), [sala])
  const [imagem, setImagem] = useState<THREE.Texture | null>(null)
  const invalidate = useThree((s) => s.invalidate)

  useEffect(() => {
    let atual = true
    // Sem a imagem, a tela fica acesa na cor do filme.
    const textura = new THREE.TextureLoader().load(imagemDoFilme(filme), (t) => {
      if (!atual) return
      t.colorSpace = THREE.SRGBColorSpace
      const [u, v] = [1 / filme.zoom, 16 / 9 / (largura / altura) / filme.zoom]
      t.repeat.set(u, v)
      t.offset.set((1 - u) / 2, (1 - v) / 2)
      setImagem(t)
      invalidate()
    })
    return () => {
      atual = false
      textura.dispose()
    }
  }, [filme, largura, altura, invalidate])

  return (
    <group position={posicao}>
      <mesh>
        <planeGeometry args={[largura, altura]} />
        <meshBasicMaterial key={imagem ? 'imagem' : 'cor'} map={imagem} color={imagem ? '#ffffff' : filme.cor} toneMapped={false} />
      </mesh>
      <mesh geometry={moldura}>
        <meshStandardMaterial color="#050505" roughness={0.6} />
      </mesh>
    </group>
  )
}

function Camera({ sala, visao }: { sala: Sala; visao: string | null }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const canvas = useThree((s) => s.gl.domElement)
  const invalidate = useThree((s) => s.invalidate)
  const estreita = useThree((s) => s.size.width < s.size.height)
  const controles = useRef<OrbitControls>(null)
  const viagem = useRef<{ t: number; de: THREE.Vector3; para: THREE.Vector3; olharDe: THREE.Vector3; olharPara: THREE.Vector3 } | null>(null)
  const olhar = useRef<THREE.Vector3>(null)

  useEffect(() => {
    const c = new OrbitControls(camera, canvas)
    c.enablePan = false
    c.enableDamping = false
    c.addEventListener('change', () => invalidate())
    controles.current = c
    return () => c.dispose()
  }, [camera, canvas, invalidate])

  useEffect(() => {
    const c = controles.current!
    const fundo = (sala.fileiras - 1) * PASSO_FILEIRA
    const tela = new THREE.Vector3(...sala.tela.posicao)
    const poltrona = visao ? acharPoltrona(sala, visao) : undefined

    const para = new THREE.Vector3()
    const olharPara = new THREE.Vector3()
    if (poltrona) {
      const [x, y, z] = poltrona.posicao
      para.set(x, y + ALTURA_DOS_OLHOS, z)
      olharPara.copy(tela)
    } else {
      const recuo = 1.6 + sala.largura * (estreita ? 0.3 : 0.22)
      // Em tela estreita, a vista é mais alta: as fileiras ocupam a altura e ficam mais fáceis de tocar.
      para.set(0, sala.fileiras * DEGRAU + 1.4 + recuo * (estreita ? 2 : 0.75), fundo + recuo)
      olharPara.set(0, sala.fileiras * DEGRAU * 0.5, fundo * 0.3)
    }

    camera.fov = estreita ? 72 : 58
    camera.updateProjectionMatrix()

    const chegar = () => {
      camera.position.copy(para)
      if (poltrona) {
        // Sentado, o alvo fica colado aos olhos: arrastar vira a cabeça em vez de girar a sala.
        c.minDistance = c.maxDistance = 0.01
        c.target.copy(para).add(olharPara.clone().sub(para).setLength(0.01))
        c.rotateSpeed = -0.35
        c.enableZoom = false
        c.minPolarAngle = Math.PI * 0.25
        c.maxPolarAngle = Math.PI * 0.8
        c.minAzimuthAngle = -Infinity
        c.maxAzimuthAngle = Infinity
      } else {
        const distancia = para.distanceTo(olharPara)
        c.minDistance = distancia * 0.35
        c.maxDistance = distancia * 1.4
        c.target.copy(olharPara)
        c.rotateSpeed = 0.6
        c.enableZoom = true
        c.minPolarAngle = 0.2
        c.maxPolarAngle = 1.45
        c.minAzimuthAngle = -1.3
        c.maxAzimuthAngle = 1.3
      }
      c.enabled = true
      c.update()
      olhar.current = olharPara
      viagem.current = null
      invalidate()
    }
    terminar.current = chegar

    if (!olhar.current || movimentoReduzido()) return chegar()
    c.enabled = false
    const direcao = camera.getWorldDirection(new THREE.Vector3())
    const olharDe = camera.position.clone().addScaledVector(direcao, camera.position.distanceTo(olhar.current))
    viagem.current = { t: 0, de: camera.position.clone(), para, olharDe, olharPara }
    invalidate()
  }, [sala, visao, estreita, camera, invalidate])

  const terminar = useRef(() => {})

  useFrame((_, delta) => {
    const v = viagem.current
    if (!v) return
    // Com redesenho sob demanda, o primeiro intervalo inclui o tempo parado.
    v.t = Math.min(1, v.t + Math.min(delta, 0.05) / 1.3)
    const s = v.t < 0.5 ? 4 * v.t ** 3 : 1 - (-2 * v.t + 2) ** 3 / 2
    camera.position.lerpVectors(v.de, v.para, s)
    camera.lookAt(new THREE.Vector3().lerpVectors(v.olharDe, v.olharPara, s))
    if (v.t === 1) terminar.current()
    else invalidate()
  })

  return null
}
