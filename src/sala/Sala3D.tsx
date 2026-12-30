import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { acharPoltrona } from '../domain/compra.ts'
import { imagemDoFilme, type Filme } from '../domain/filmes.ts'
import { DEGRAU, PASSO_FILEIRA, type Poltrona, type Sala } from '../domain/salas.ts'
import { movimentoReduzido } from '../rota.ts'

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
const CORES = { comum: '#6b665f', premium: '#8c857b', acompanhante: '#5f7391', cadeirante: '#3f74b8', ocupada: '#1d1b1a' }
const ALTURA_DOS_OLHOS = 1.18

export default function Sala3D(props: Props) {
  const { sala, filme, visao, apontada, ocupadas } = props
  const [poltronas, espacos] = useMemo(
    () => [sala.poltronas.filter((p) => p.tipo !== 'cadeirante'), sala.poltronas.filter((p) => p.tipo === 'cadeirante')],
    [sala],
  )
  const [formaPoltrona, formaEspaco] = useMemo(() => [criarPoltrona(), new RoundedBoxGeometry(0.56, 0.05, 0.9, 2, 0.02)], [])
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
      <Canvas frameloop="demand" dpr={[1, matchMedia('(pointer: coarse)').matches ? 1.5 : 2]} camera={{ near: 0.05, far: 80 }}>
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
        <Lote {...props} poltronas={poltronas} forma={formaPoltrona} />
        <Lote {...props} poltronas={espacos} forma={formaEspaco} />
        <Camera sala={sala} visao={visao} />
      </Canvas>
    </div>
  )
}

function criarPoltrona() {
  const bloco = (l: number, a: number, p: number, x: number, y: number, z: number, inclinacao = 0) =>
    new RoundedBoxGeometry(l, a, p, 2, 0.03).rotateX(inclinacao).translate(x, y, z)
  return mergeGeometries([
    bloco(0.46, 0.14, 0.46, 0, 0.42, -0.02),
    bloco(0.48, 0.66, 0.12, 0, 0.74, 0.25, 0.14),
    bloco(0.05, 0.3, 0.42, -0.265, 0.48, 0),
    bloco(0.05, 0.3, 0.42, 0.265, 0.48, 0),
    bloco(0.34, 0.34, 0.3, 0, 0.18, 0.04),
  ])!
}

/** Todas as poltronas de uma mesma forma, desenhadas de uma só vez. */
function Lote({ poltronas, forma, filme, ocupadas, selecao, apontada, onEscolher, onApontar }: Props & {
  poltronas: Poltrona[]
  forma: THREE.BufferGeometry
}) {
  const malha = useRef<THREE.InstancedMesh>(null)
  const invalidate = useThree((s) => s.invalidate)

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    poltronas.forEach((p, i) => malha.current!.setMatrixAt(i, m.makeTranslation(...p.posicao)))
    malha.current!.instanceMatrix.needsUpdate = true
    malha.current!.computeBoundingSphere()
  }, [poltronas])

  useLayoutEffect(() => {
    const cor = new THREE.Color()
    poltronas.forEach((p, i) => {
      const ocupada = ocupadas.has(p.id)
      cor.set(ocupada ? CORES.ocupada : selecao.includes(p.id) ? filme.cor : CORES[p.tipo])
      if (p.id === apontada && !ocupada) cor.lerp(new THREE.Color('#ffffff'), 0.45)
      malha.current!.setColorAt(i, cor)
    })
    malha.current!.instanceColor!.needsUpdate = true
    invalidate()
  }, [poltronas, ocupadas, selecao, apontada, filme, invalidate])

  const alvo = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    e.stopPropagation()
    return poltronas[e.instanceId!]
  }
  return (
    <instancedMesh
      ref={malha}
      args={[forma, undefined, poltronas.length]}
      // Arrastar para girar também termina em clique; só conta o que quase não se moveu.
      onClick={(e) => e.delta < 5 && onEscolher(alvo(e))}
      onPointerMove={(e) => {
        const p = alvo(e)
        if (p.id !== apontada) onApontar(p)
      }}
      onPointerOut={() => onApontar(null)}
    >
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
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
