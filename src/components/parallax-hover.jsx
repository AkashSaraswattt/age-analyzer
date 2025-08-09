"use client"

import React from "react"

export default function ParallaxHover({ children = null, intensity = 15, glare = false }) {
  const ref = React.useRef(null)
  const rafRef = React.useRef(null)

  const handleMove = (e) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = e.clientX - cx
    const dy = e.clientY - cy
    const rx = ((+dy / (rect.height / 2)) * -intensity).toFixed(2)
    const ry = ((+dx / (rect.width / 2)) * intensity).toFixed(2)

    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${rx}deg`)
      el.style.setProperty("--ry", `${ry}deg`)
      el.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`)
      el.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`)
      el.style.transform = "perspective(1200px) rotateX(var(--rx)) rotateY(var(--ry)) translateZ(0)"
    })
  }

  const handleLeave = () => {
    const el = ref.current
    if (!el) return
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    el.style.setProperty("--rx", `0deg`)
    el.style.setProperty("--ry", `0deg`)
    el.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0)"
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="relative will-change-transform transition-transform duration-300 ease-out"
      style={{
        transformStyle: "preserve-3d",
      }}
    >
      {glare ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
          style={{
            background:
              "radial-gradient(180px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.18), transparent 60%)",
            mixBlendMode: "soft-light",
          }}
        />
      ) : null}
      {children}
    </div>
  )
}
