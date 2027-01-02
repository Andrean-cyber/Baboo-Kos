"use client"

import { useEffect, useRef } from "react"

type Props = {
  /** Jumlah maksimum benda di layar (desktop) */
  maxItems?: number
  /** Bulan aktif (0 = Januari, 11 = Desember). Kosongkan = selalu aktif */
  months?: number[]
  /** Lama hujan beban (ms). 0 = terus-menerus */
  duration?: number
  /** Varian warna. Isi di luar komponen atau pakai default */
  colors?: string[]
}

type Item = {
  kind: "dumbbell" | "barbell"
  x: number
  y: number
  vy: number
  angle: number
  spin: number
  size: number // panjang total (px)
  color: string
}

const DEFAULT_COLORS = [
  "#506232", // hijau primary
  "#eab308", // kuning
]

// silinder mendatar: badan, lalu muka kanan yang terlihat
const cylinder = (
  c: CanvasRenderingContext2D,
  x: number,
  length: number,
  r: number,
  color: string
) => {
  const rx = r * 0.38 // lebar elips = sudut pandang

  const body = new Path2D()
  body.ellipse(x, 0, rx, r, 0, Math.PI / 2, Math.PI * 1.5)
  body.lineTo(x + length, -r)
  body.ellipse(x + length, 0, rx, r, 0, -Math.PI / 2, Math.PI / 2)
  body.closePath()
  c.fillStyle = color
  c.fill(body)

  // cahaya dari atas: kilap di atas, gelap di bawah
  const shade = c.createLinearGradient(0, -r, 0, r)
  shade.addColorStop(0, "rgba(0,0,0,0.25)")
  shade.addColorStop(0.22, "rgba(255,255,255,0.65)")
  shade.addColorStop(0.45, "rgba(255,255,255,0)")
  shade.addColorStop(1, "rgba(0,0,0,0.65)")
  c.fillStyle = shade
  c.fill(body)

  const face = new Path2D()
  face.ellipse(x + length, 0, rx, r, 0, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill(face)
  const light = c.createLinearGradient(x + length - rx, -r, x + length + rx, r)
  light.addColorStop(0, "rgba(255,255,255,0.4)")
  light.addColorStop(1, "rgba(0,0,0,0.35)")
  c.fillStyle = light
  c.fill(face)
  c.strokeStyle = "rgba(255,255,255,0.35)"
  c.lineWidth = 1
  c.stroke(face)
}

// digambar sekali per varian, lalu dipakai ulang agar tetap ringan
const SPRITE = 240
const createSprite = (kind: Item["kind"], color: string) => {
  const el = document.createElement("canvas")
  el.width = el.height = SPRITE * 1.2
  const c = el.getContext("2d")!
  c.translate(el.width / 2, el.height / 2)
  const s = SPRITE
  const steel = "#b8bec7"

  // [posisi x, panjang, jari-jari, warna], urut dari kiri ke kanan
  const parts: [number, number, number, string][] =
    kind === "dumbbell"
      ? [
          [-0.46, 0.12, 0.17, color],
          [-0.32, 0.12, 0.25, color],
          [-0.2, 0.4, 0.06, steel],
          [0.2, 0.12, 0.25, color],
          [0.34, 0.12, 0.17, color],
        ]
      : [
          [-0.52, 0.09, 0.03, steel],
          [-0.43, 0.05, 0.11, color],
          [-0.37, 0.06, 0.17, color],
          [-0.3, 0.07, 0.22, color],
          [-0.23, 0.46, 0.03, steel],
          [0.23, 0.07, 0.22, color],
          [0.31, 0.06, 0.17, color],
          [0.38, 0.05, 0.11, color],
          [0.43, 0.09, 0.03, steel],
        ]

  for (const [x, length, r, fill] of parts) {
    cylinder(c, x * s, length * s, r * s, fill)
  }
  return el
}

export default function GymEffect({
  maxItems = 10,
  months,
  duration = 4000,
  colors = DEFAULT_COLORS,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // dijadikan string agar array baru tiap render tidak me-restart animasi
  const colorKey = colors.join(",")
  const monthKey = months?.join(",") ?? ""

  useEffect(() => {
    if (monthKey && !monthKey.split(",").map(Number).includes(new Date().getMonth())) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const palette = colorKey.split(",")
    const start = performance.now()
    let width = 0
    let height = 0
    let rafId = 0
    let lastTime = start
    let items: Item[] = []

    const random = (min: number, max: number) => min + Math.random() * (max - min)

    const createItem = (): Item => {
      const kind = Math.random() < 0.65 ? "dumbbell" : "barbell"
      const size = kind === "dumbbell" ? random(34, 50) : random(60, 82)
      return {
        kind,
        size,
        x: random(0, width),
        y: random(-height * 0.6, -size), // muncul bertahap dari atas layar
        vy: random(200, 300),
        angle: random(0, Math.PI * 2),
        spin: random(-1.2, 1.2),
        color: palette[Math.floor(Math.random() * palette.length)],
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const sprites = new Map<string, HTMLCanvasElement>()

    const drawItem = ({ kind, x, y, angle, size, color }: Item) => {
      const key = `${kind}-${color}`
      let sprite = sprites.get(key)
      if (!sprite) {
        sprite = createSprite(kind, color)
        sprites.set(key, sprite)
      }
      const w = (sprite.width * size) / SPRITE

      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.shadowColor = "rgba(0,0,0,0.25)"
      ctx.shadowBlur = 8
      ctx.shadowOffsetY = 6
      ctx.drawImage(sprite, -w / 2, -w / 2, w, w)
      ctx.restore()
    }

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      const stopping = duration > 0 && now - start > duration

      ctx.clearRect(0, 0, width, height)

      for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i]
        item.y += item.vy * dt
        item.angle += item.spin * dt

        if (item.y > height + item.size) {
          if (stopping) {
            items.splice(i, 1)
            continue
          }
          items[i] = { ...createItem(), y: -item.size }
          continue
        }
        // saat berhenti, yang belum terlihat langsung dibuang
        if (stopping && item.y < -item.size) {
          items.splice(i, 1)
          continue
        }
        drawItem(item)
      }

      if (items.length > 0) rafId = requestAnimationFrame(draw)
    }

    const onVisibility = () => {
      cancelAnimationFrame(rafId)
      if (!document.hidden) {
        lastTime = performance.now()
        rafId = requestAnimationFrame(draw)
      }
    }

    resize()
    const count = Math.min(maxItems, Math.max(5, Math.floor(width / 150)))
    items = Array.from({ length: count }, createItem)
    rafId = requestAnimationFrame(draw)

    window.addEventListener("resize", resize)
    document.addEventListener("visibilitychange", onVisibility)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("resize", resize)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [maxItems, duration, colorKey, monthKey])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[58]"
    />
  )
}
