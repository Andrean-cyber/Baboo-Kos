"use client"

import { useEffect, useRef } from "react"

type Props = {
  /** Selalu aktif (untuk testing), mengabaikan pengecekan tanggal */
  always?: boolean
  /** Jeda minimum & maksimum antar peluncuran (ms) */
  minDelay?: number
  maxDelay?: number
  /** Klik di halaman untuk meluncurkan kembang api ke titik klik */
  launchOnClick?: boolean
}

type Rocket = {
  x: number
  y: number
  prevX: number
  prevY: number
  vy: number
  targetY: number
  hue: number
}

type Spark = {
  x: number
  y: number
  prevX: number
  prevY: number
  vx: number
  vy: number
  life: number
  decay: number
  hue: number
  size: number
}

const isNewYearPeriod = () => {
  const d = new Date()
  return (d.getMonth() === 11 && d.getDate() === 31) ||
    (d.getMonth() === 0 && d.getDate() === 1)
}

export default function FireworksEffect({
  always = false,
  minDelay = 700,
  maxDelay = 1800,
  launchOnClick = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (!always && !isNewYearPeriod()) return

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (reduceMotion) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let width = 0
    let height = 0
    let rafId = 0
    let lastTime = performance.now()
    let nextLaunchIn = 300 // peluncuran pertama cepat

    const rockets: Rocket[] = []
    const sparks: Spark[] = []
    const MAX_SPARKS = 900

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

    const launch = (x?: number, targetY?: number) => {
      const startX = x ?? width * (0.15 + Math.random() * 0.7)
      const ty = targetY ?? height * (0.12 + Math.random() * 0.33)
      rockets.push({
        x: startX,
        y: height + 10,
        prevX: startX,
        prevY: height + 10,
        vy: -(480 + Math.random() * 160), // px/detik
        targetY: ty,
        hue: Math.floor(Math.random() * 360),
      })
    }

    const explode = (x: number, y: number, hue: number) => {
      const ring = Math.random() < 0.3
      const count = ring ? 50 : 70 + Math.floor(Math.random() * 40)
      const baseSpeed = 110 + Math.random() * 90
      const twoTone = Math.random() < 0.4
      const hue2 = (hue + 40 + Math.random() * 120) % 360

      for (let i = 0; i < count; i++) {
        if (sparks.length >= MAX_SPARKS) break
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.1
        const speed = ring ? baseSpeed : baseSpeed * (0.3 + Math.random() * 0.9)
        sparks.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.45 + Math.random() * 0.35,
          hue: twoTone && i % 2 ? hue2 : hue,
          size: Math.random() * 1.4 + 1.2,
        })
      }
    }

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      // jadwal peluncuran otomatis
      nextLaunchIn -= dt * 1000
      if (nextLaunchIn <= 0) {
        launch()
        if (Math.random() < 0.35) setTimeout(() => launch(), 150)
        nextLaunchIn = minDelay + Math.random() * (maxDelay - minDelay)
      }

      ctx.clearRect(0, 0, width, height)
      ctx.lineCap = "round"

      // roket
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.prevX = r.x
        r.prevY = r.y
        r.y += r.vy * dt
        r.vy *= 1 - 0.6 * dt // melambat menjelang ledakan

        ctx.beginPath()
        ctx.moveTo(r.prevX, r.prevY)
        ctx.lineTo(r.x, r.y + 8)
        ctx.lineWidth = 2
        ctx.strokeStyle = `hsla(${r.hue},100%,50%,0.8)`
        ctx.stroke()

        if (r.y <= r.targetY || Math.abs(r.vy) < 60) {
          explode(r.x, r.y, r.hue)
          rockets.splice(i, 1)
        }
      }

      // percikan
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.prevX = s.x
        s.prevY = s.y
        s.vx *= 1 - 1.4 * dt // gesekan udara
        s.vy *= 1 - 1.4 * dt
        s.vy += 120 * dt // gravitasi
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.life -= s.decay * dt

        if (s.life <= 0) {
          sparks.splice(i, 1)
          continue
        }

        ctx.beginPath()
        ctx.moveTo(s.prevX, s.prevY)
        ctx.lineTo(s.x, s.y)
        ctx.lineWidth = s.size * (0.5 + s.life * 0.5)
        ctx.strokeStyle = `hsla(${s.hue},100%,50%,${Math.min(1, s.life * 1.2)})`
        ctx.stroke()
      }

      rafId = requestAnimationFrame(draw)
    }

    const onClick = (e: MouseEvent) => {
      // abaikan klik pada link/tombol agar tidak mengganggu navigasi
      const el = e.target as HTMLElement | null
      if (el?.closest("a, button, input, textarea, select")) return
      launch(e.clientX, e.clientY)
    }

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId)
      } else {
        lastTime = performance.now()
        rafId = requestAnimationFrame(draw)
      }
    }

    resize()
    rafId = requestAnimationFrame(draw)

    window.addEventListener("resize", resize)
    document.addEventListener("visibilitychange", onVisibility)
    if (launchOnClick) window.addEventListener("click", onClick)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("resize", resize)
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("click", onClick)
    }
  }, [always, minDelay, maxDelay, launchOnClick])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[59]"
    />
  )
}