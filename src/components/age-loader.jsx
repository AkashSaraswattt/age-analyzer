import React from "react"

import { Loader2, Rocket, Database, Bot, Search, CheckCircle2 } from "lucide-react"
import { Input } from "./ui/input"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"

export default function AgeLoader() {
  const [ageInput, setAgeInput] = React.useState("")
  const [error, setError] = React.useState(null)
  const [processing, setProcessing] = React.useState(false)
  const [progress, setProgress] = React.useState(0)
  const [messageIndex, setMessageIndex] = React.useState(0)
  const [dots, setDots] = React.useState(0)
  const [resultAge, setResultAge] = React.useState(null)
  const [showConfetti, setShowConfetti] = React.useState(false)

  const progressIntervalRef = React.useRef(null)
  const messageIntervalRef = React.useRef(null)
  const dotsIntervalRef = React.useRef(null)
  const timeoutRef = React.useRef(null)
  const startRef = React.useRef(0)

  const steps = React.useMemo(
    () => [
      { label: "searching directories", icon: Search },
      { label: "connecting nasa", icon: Rocket },
      { label: "importing data", icon: Database },
      { label: "connecting ai", icon: Bot },
    ],
    [],
  )

  function clearTimers() {
    if (progressIntervalRef.current) {
      window.clearInterval(progressIntervalRef.current)
      progressIntervalRef.current = null
    }
    if (messageIntervalRef.current) {
      window.clearInterval(messageIntervalRef.current)
      messageIntervalRef.current = null
    }
    if (dotsIntervalRef.current) {
      window.clearInterval(dotsIntervalRef.current)
      dotsIntervalRef.current = null
    }
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  React.useEffect(() => () => clearTimers(), [])

  function validateAge(value) {
    const trimmed = value.trim()
    if (!trimmed) return "Please enter your age."
    const n = Number(trimmed)
    if (!Number.isFinite(n) || Number.isNaN(n)) return "Age must be a valid number."
    if (!Number.isInteger(n)) return "Age must be a whole number."
    if (n < 0) return "Age cannot be negative."
    if (n > 130) return "Please enter a realistic age (0–130)."
    return null
  }

  function startProcessing(onComplete) {
    setProcessing(true)
    setProgress(0)
    setMessageIndex(0)
    setDots(0)
    setShowConfetti(false)
    startRef.current = Date.now()

    // 60fps progress
    progressIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startRef.current
      const pct = Math.min(100, (elapsed / 10000) * 100)
      setProgress(pct)
    }, 1000 / 60)

    // Rotate status every 2s
    messageIntervalRef.current = window.setInterval(() => {
      setMessageIndex((i) => (i + 1) % steps.length)
    }, 2000)

    // Dots animation
    dotsIntervalRef.current = window.setInterval(() => {
      setDots((d) => (d + 1) % 4)
    }, 400)

    // Complete after 10s
    timeoutRef.current = window.setTimeout(() => {
      clearTimers()
      setProgress(100)
      setProcessing(false)
      onComplete()
      // short confetti celebration
      setShowConfetti(true)
      window.setTimeout(() => setShowConfetti(false), 2200)
    }, 10000)
  }

  function onSubmit(e) {
    e.preventDefault()
    setResultAge(null)
    const err = validateAge(ageInput)
    setError(err)
    if (err) return

    clearTimers()
    startProcessing(() => {
      setResultAge(ageInput.trim())
    })
  }

  const currentStep = steps[messageIndex]
  const dotsStr = ".".repeat(dots)
  const CurrentIcon = currentStep.icon

  return (
    <div className="relative">
      {/* Confetti layer */}
      {showConfetti ? <ConfettiOverlay /> : null}

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="age" className="text-sm font-medium text-white/90">
            {"Your age"}
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute -inset-[1px] rounded-xl bg-gradient-to-r from-rose-500/35 via-violet-500/35 to-amber-400/35 blur-sm" />
            <Input
              id="age"
              type="number"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="e.g., 25"
              value={ageInput}
              onChange={(e) => setAgeInput(e.target.value)}
              min={0}
              max={130}
              disabled={processing}
              className="relative rounded-xl border-white/15 bg-white/10 px-4 py-6 text-white placeholder:text-white/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] focus-visible:ring-2 focus-visible:ring-rose-400"
            />
          </div>
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            type="submit"
            disabled={processing || !!validateAge(ageInput)}
            className="group relative inline-flex items-center justify-center gap-2 rounded-xl border-0 px-5 py-5 font-semibold text-white shadow-[0_10px_30px_-10px_rgba(244,63,94,0.55)] transition-transform active:scale-[0.98]
            bg-[linear-gradient(110deg,theme(colors.rose.500),theme(colors.violet.500),theme(colors.amber.400))]
            bg-[length:200%_200%] animate-[bg-move_6s_ease_infinite]"
          >
            {processing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                {"Processing"}
              </>
            ) : (
              <>
                <Rocket className="h-5 w-5" />
                {"Analyze Age"}
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              clearTimers()
              setProcessing(false)
              setProgress(0)
              setMessageIndex(0)
              setDots(0)
              setResultAge(null)
              setError(null)
            }}
            className="text-white/80 hover:bg-white/10 hover:text-white"
          >
            {"Reset"}
          </Button>

          <Badge className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs text-white/80">
            {"10s demo"}
          </Badge>
        </div>

        {/* Loading area */}
        {processing ? (
          <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-white/90">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
                <CurrentIcon className="h-4 w-4 text-amber-300" />
              </span>
              <p className="font-medium tracking-tight">
                <span className="bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent">
                  {currentStep.label}
                  {dotsStr}
                </span>
              </p>
            </div>

            {/* Custom progress bar with new palette */}
            <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[linear-gradient(110deg,theme(colors.rose.500),theme(colors.violet.500),theme(colors.amber.400))] bg-[length:200%_200%] transition-[width] duration-100 ease-linear animate-[bg-move_3s_ease_infinite]"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-white/70">
              <span>{"Initializing pipelines"}</span>
              <span className="tabular-nums">{`${Math.round(progress)}%`}</span>
            </div>
          </div>
        ) : null}

        {/* Result */}
        {resultAge !== null && !processing ? (
          <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-rose-500/10 via-violet-500/10 to-amber-400/10 p-4 text-white/90">
            <div className="pointer-events-none absolute -inset-16 -z-10 rotate-12 bg-[conic-gradient(at_top_left,rgba(244,63,94,0.35),rgba(139,92,246,0.35),rgba(245,158,11,0.35),rgba(244,63,94,0.35))] opacity-30 blur-3xl" />
            <div className="mb-2 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-amber-300" />
              <span className="text-sm font-semibold text-amber-200">{"Done"}</span>
            </div>
            <div className="text-lg sm:text-xl">
              {"your age is "}
              <span className="bg-gradient-to-r from-amber-300 via-violet-300 to-rose-300 bg-clip-text font-extrabold text-transparent">
                {resultAge}
              </span>
            </div>
          </div>
        ) : null}
      </form>

      {/* Keyframes for animated gradients */}
      <style jsx>{`
        @keyframes bg-move {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </div>
  )
}

function ConfettiOverlay() {
  const pieces = React.useMemo(() => {
    const colors = ["#f43f5e", "#8b5cf6", "#f59e0b", "#f472b6", "#a3e635"]
    return new Array(60).fill(0).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 6 + Math.random() * 8,
      delay: Math.random() * 0.6,
      duration: 1.2 + Math.random() * 0.9,
      rotate: Math.random() * 360,
      color: colors[i % colors.length],
    }))
  }, [])

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="absolute top-[-10%] block origin-center"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.4,
            backgroundColor: p.color,
            transform: `rotate(${p.rotate}deg)`,
            borderRadius: 2,
            animation: `fall ${p.duration}s ${p.delay}s ease-in forwards, spin ${p.duration * 1.2}s ${p.delay}s linear`,
          }}
        />
      ))}
      <style jsx>{`
        @keyframes fall {
          0% { transform: translateY(-20%) rotate(0deg); opacity: 1; }
          100% { transform: translateY(130vh) rotate(360deg); opacity: 0.9; }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(720deg); }
        }
      `}</style>
    </div>
  )
}
