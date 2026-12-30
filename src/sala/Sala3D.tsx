import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { acharPoltrona } from '../domain/compra.ts'
import { imagemDoFilme, type Filme } from '../domain/filmes.ts'
import { DEGRAU, PASSO_FILEIRA, type Poltrona, type Sala } from '../domain/salas.ts'
import { TRACOS } from '../Icone.tsx'
import { movimentoReduzido } from '../rota.ts'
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
// A legenda e o mapa usam estes tons como aparecem sob a luz da sala (`.t-*` em estilo.css).
const CORES = { comum: '#651526', premium: '#8c2839', acompanhante: '#34517f', cadeirante: '#6ba3f2', ocupada: '#1d1b1a' }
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
      <Canvas frameloop="demand" dpr={[1, TOQUE ? 1.5 : 2]} camera={{ near: 0.05, far: 80 }}>
        <color attach="background" args={['#0b0a0a']} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[2, 9, 14]} intensity={1.5} color="#ffe9cf" />
        {/* A luz que vem da tela, na cor do filme. */}
        <directionalLight position={[0, sala.tela.posicao[1], sala.tela.posicao[2]]} intensity={2.2} color={filme.cor} />
        <pointLight
          position={[0, sala.tela.posicao[1], sala.tela.posicao[2] + 1.5]}
          intensity={sala.tela.largura * 9}
          color={filme.cor}
        />
        <Ambiente sala={sala} />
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
              sheenColor="#6b5a58"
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
      <instancedMesh ref={malha} args={[forma, undefined, poltronas.length]} {...eventos}>
        {children}
      </instancedMesh>
      {estrutura && (
        <instancedMesh ref={malhaDaEstrutura} args={[estrutura, undefined, poltronas.length]} {...eventos}>
          <meshStandardMaterial color="#1c1a1a" roughness={0.45} />
        </instancedMesh>
      )}
    </>
  )
}

function Ambiente({ sala }: { sala: Sala }) {
  const largura = sala.largura + 2.6
  const frente = sala.tela.posicao[2] - 0.3
  const fundo = (sala.fileiras - 1) * PASSO_FILEIRA + 1.6
  const altura = Math.max(sala.tela.posicao[1] + sala.tela.altura / 2 + 0.8, sala.fileiras * DEGRAU + 2.6)
  return (
    <>
      {/* Só as faces internas aparecem: de fora, enxerga-se através da parede mais próxima. */}
      <mesh position={[0, altura / 2 - 0.01, (frente + fundo) / 2]}>
        <boxGeometry args={[largura, altura, fundo - frente]} />
        <meshStandardMaterial color="#2e2a27" roughness={1} side={THREE.BackSide} />
      </mesh>
      {Array.from({ length: sala.fileiras - 1 }, (_, i) => {
        const topo = (i + 1) * DEGRAU
        const z = (i + 1) * PASSO_FILEIRA + 0.05
        return (
          <group key={i}>
            <mesh position={[0, topo / 2, z]}>
              <boxGeometry args={[largura, topo, PASSO_FILEIRA]} />
              <meshStandardMaterial color="#2b2725" roughness={1} />
            </mesh>
            {/* Luz de piso na quina do degrau. */}
            <mesh position={[0, topo - 0.03, z - PASSO_FILEIRA / 2 - 0.005]}>
              <boxGeometry args={[largura, 0.015, 0.01]} />
              <meshBasicMaterial color="#6b5a45" />
            </mesh>
          </group>
        )
      })}
    </>
  )
}

function Tela({ sala, filme }: { sala: Sala; filme: Filme }) {
  const { largura, altura, posicao } = sala.tela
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
    <mesh position={posicao}>
      <planeGeometry args={[largura, altura]} />
      <meshBasicMaterial key={imagem ? 'imagem' : 'cor'} map={imagem} color={imagem ? '#ffffff' : filme.cor} toneMapped={false} />
    </mesh>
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
