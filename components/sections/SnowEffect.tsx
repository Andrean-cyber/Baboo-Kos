"use client"

import { useEffect, useRef } from "react"

type Props = {
  /** Jumlah maksimum partikel salju (desktop) */
  maxFlakes?: number
  /** Jarak scroll (dalam tinggi layar) sampai salju nyaris hilang */
  fadeScreens?: number
  /** Intensitas minimum saat di bawah (0 - 1) */
  minIntensity?: number
  /** Hanya aktif di bulan Desember */
  onlyDecember?: boolean
}

type Flake = {
  x: number
  y: number
  r: number
  speed: number
  drift: number
  phase: number
  threshold: number // partikel terlihat jika threshold < intensitas
  alpha: number // alpha saat ini (untuk fade halus)
}

export default function SnowEffect({
  maxFlakes = 160,
  fadeScreens = 1.5,
  minIntensity = 0.03,
  onlyDecember = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (onlyDecember && new Date().getMonth() !== 11) return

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
    let flakes: Flake[] = []
    let rafId = 0
    let lastTime = performance.now()

    let targetIntensity = 1
    let intensity = 1

    const createFlake = (randomY: boolean): Flake => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      r: Math.random() * 2.2 + 1,
      speed: Math.random() * 30 + 25, // px/detik
      drift: Math.random() * 20 + 10,
      phase: Math.random() * Math.PI * 2,
      threshold: Math.random(),
      alpha: 0,
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = Math.min(maxFlakes, Math.floor(width / 7))
      flakes = Array.from({ length: count }, () => createFlake(true))
    }

    const updateTarget = () => {
      const fadeDistance = Math.max(window.innerHeight * fadeScreens, 600)
      const t = 1 - window.scrollY / fadeDistance
      targetIntensity = Math.max(minIntensity, Math.min(1, t))
    }

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      // smoothing intensitas
      intensity += (targetIntensity - intensity) * Math.min(1, dt * 4)

      ctx.clearRect(0, 0, width, height)

      for (const f of flakes) {
        f.y += f.speed * dt
        f.phase += dt
        f.x += Math.sin(f.phase) * f.drift * dt

        if (f.y > height + 10) {
          f.y = -10
          f.x = Math.random() * width
        }
        if (f.x > width + 10) f.x = -10
        if (f.x < -10) f.x = width + 10

        // fade halus masuk/keluar sesuai intensitas
        const targetAlpha = f.threshold < intensity ? 1 : 0
        f.alpha += (targetAlpha - f.alpha) * Math.min(1, dt * 5)
        if (f.alpha < 0.01) continue

        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${0.95 * f.alpha})`
        ctx.fill()
        // outline tipis supaya terlihat di background terang
        ctx.lineWidth = 0.8
        ctx.strokeStyle = `rgba(130,170,215,${0.55 * f.alpha})`
        ctx.stroke()
      }

      rafId = requestAnimationFrame(draw)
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
    updateTarget()
    intensity = targetIntensity
    rafId = requestAnimationFrame(draw)

    window.addEventListener("resize", resize)
    window.addEventListener("scroll", updateTarget, { passive: true })
    document.addEventListener("visibilitychange", onVisibility)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("resize", resize)
      window.removeEventListener("scroll", updateTarget)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [maxFlakes, fadeScreens, minIntensity, onlyDecember])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60]"
    />
  )
}