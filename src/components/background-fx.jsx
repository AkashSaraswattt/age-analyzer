import React from "react"

export default function BackgroundFX() {
  const canvasRef = React.useRef(null)
  const rafRef = React.useRef(null)
  const startRef = React.useRef(0)
  const particlesRef = React.useRef([])
  const sizeRef = React.useRef({ w: 0, h: 0 })
  const mouseRef = React.useRef({ x: 0, y: 0, active: false })
  const rmRef = React.useRef(false)

  React.useEffect(() => {
    const handleMouse = (e) => {
      mouseRef.current.x = e.clientX
      mouseRef.current.y = e.clientY
      mouseRef.current.active = true
      const root = document.documentElement
      root.style.setProperty("--cursor-x", `${e.clientX}px`)
      root.style.setProperty("--cursor-y", `${e.clientY}px`)
    }
    const handleLeave = () => {
      mouseRef.current.active = false
    }
    window.addEventListener("mousemove", handleMouse, { passive: true })
    window.addEventListener("mouseleave", handleLeave)
    return () => {
      window.removeEventListener("mousemove", handleMouse)
      window.removeEventListener("mouseleave", handleLeave)
    }
  }, [])

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false
    rmRef.current = prefersReducedMotion

    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1))

    const resize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      sizeRef.current = { w, h }
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initParticles()
      ctx.clearRect(0, 0, w, h)
    }
    window.addEventListener("resize", resize)
    resize()

    function initParticles() {
      const { w, h } = sizeRef.current
      const densityBase = rmRef.current ? 16000 : 9500
      const count = Math.max(40, Math.min(280, Math.floor((w * h) / densityBase)))
      const arr = []
      for (let i = 0; i < count; i++) {
        const x = Math.random() * w
        const y = Math.random() * h
        arr.push({
          x,
          y,
          px: x,
          py: y,
          vx: 0,
          vy: 0,
          speed: 0.6 + Math.random() * 1.2,
          hueBase: 280 + Math.random() * 140, // rose/violet/amber sweep
        })
      }
      particlesRef.current = arr
    }

    const drawGlowBlob = (ctx, x, y, r, color, phase) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(phase * 0.5)
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r)
      g.addColorStop(0, color)
      g.addColorStop(1, "rgba(0,0,0,0)")
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    const draw = (t) => {
      const { w, h } = sizeRef.current
      if (!startRef.current) startRef.current = t
      const time = (t - startRef.current) / 1000

      // fade frame for trails
      ctx.fillStyle = "rgba(7,7,10,0.065)"
      ctx.fillRect(0, 0, w, h)

      // vignette
      const vignette = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.75)
      vignette.addColorStop(0, "rgba(0,0,0,0)")
      vignette.addColorStop(1, "rgba(0,0,0,0.2)")
      ctx.fillStyle = vignette
      ctx.fillRect(0, 0, w, h)

      // soft glows
      drawGlowBlob(ctx, w * 0.2, h * 0.2, 200, "rgba(244,63,94,0.06)", time * 0.2) // rose
      drawGlowBlob(ctx, w * 0.8, h * 0.75, 240, "rgba(245,158,11,0.05)", -time * 0.18) // amber
      drawGlowBlob(ctx, w * 0.6, h * 0.35, 180, "rgba(139,92,246,0.05)", time * 0.25) // violet

      // flow field
      const scale = 0.0026
      const curlAmp = 1.8
      const mouse = mouseRef.current

      ctx.save()
      ctx.globalCompositeOperation = "lighter"

      for (const p of particlesRef.current) {
        const nx = p.x * scale
        const ny = p.y * scale
        const a =
          Math.sin(nx + time * 0.9) * Math.cos(ny * 1.3 - time * 0.7) * 1.2 +
          Math.sin(ny * 0.7 + time * 0.6) * 0.9 +
          Math.cos((nx - ny) * 0.35 + time * 0.4) * 0.6

        let ax = Math.cos(a) * curlAmp
        let ay = Math.sin(a) * curlAmp

        if (mouse.active) {
          const dx = mouse.x - p.x
          const dy = mouse.y - p.y
          const dist2 = dx * dx + dy * dy
          const influence = Math.min(1.0, 18000 / (dist2 + 1))
          ax += dx * 0.0007 * influence
          ay += dy * 0.0007 * influence
        }

        p.vx = p.vx * 0.9 + ax * 0.1
        p.vy = p.vy * 0.9 + ay * 0.1

        p.px = p.x
        p.py = p.y
        p.x += p.vx * p.speed
        p.y += p.vy * p.speed

        if (p.x < -10) p.x = w + 10
        if (p.x > w + 10) p.x = -10
        if (p.y < -10) p.y = h + 10
        if (p.y > h + 10) p.y = -10

        const hue = (p.hueBase + (Math.sin((p.x + p.y) * 0.003 + time * 0.8) * 50 + 360)) % 360
        const sat = 85
        const light = 58
        const alpha = 0.5

        ctx.beginPath()
        ctx.moveTo(p.px, p.py)
        ctx.lineTo(p.x, p.y)
        ctx.strokeStyle = `hsla(${hue}, ${sat}%, ${light}%, ${alpha})`
        ctx.lineWidth = 1.2
        ctx.stroke()
      }
      ctx.restore()

      if (mouse.active) {
        const spot = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 220)
        spot.addColorStop(0, "rgba(255,255,255,0.08)")
        spot.addColorStop(1, "rgba(255,255,255,0)")
        ctx.fillStyle = spot
        ctx.fillRect(mouse.x - 220, mouse.y - 220, 440, 440)
      }

      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      window.removeEventListener("resize", resize)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0">
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div className="absolute inset-0 mix-blend-screen opacity-70">
        <div className="absolute inset-0 bg-[radial-gradient(1100px_360px_at_15%_12%,rgba(244,63,94,0.18),transparent_60%)] animate-[floatY_14s_ease_in_out_infinite]" />
        <div className="absolute inset-0 bg-[radial-gradient(900px_300px_at_85%_80%,rgba(245,158,11,0.16),transparent_60%)] animate-[floatY_12s_ease_in_out_infinite_reverse]" />
        <div className="absolute inset-0 bg-[radial-gradient(800px_260px_at_65%_25%,rgba(139,92,246,0.14),transparent_60%)] animate-[floatY_16s_ease_in_out_infinite]" />
      </div>
      <div className="absolute inset-0 opacity-[0.06] [background:repeating-linear-gradient(180deg,white_0px,white_1px,transparent_1px,transparent_6px)] animate-[scan_8s_linear_infinite]" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(240px circle at var(--cursor-x,50%) var(--cursor-y,50%), rgba(255,255,255,0.10), transparent 60%)",
          mixBlendMode: "soft-light",
        }}
      />
      <style jsx>{`
        @keyframes floatY {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-28px); }
        }
        @keyframes scan {
          0% { background-position: 0 0; }
          100% { background-position: 0 200px; }
        }
      `}</style>
    </div>
  )
}
