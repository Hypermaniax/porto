import { useEffect, useRef, useState, type ReactNode } from "react"

const LOWER = "abcdefghijklmnopqrstuvwxyz<>-_/[]{}—=+*^?#$%&@"
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ<>-_/[]{}—=+*^?#$%&@"
const DIGITS = "0123456789<>-_/[]{}—=+*^?#$%&@"

type Phase = "waiting" | "running" | "done"

type ScrambleTextProps = {
  value: string
  className?: string
  delay?: number
  duration?: number
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function isAlnum(char: string) {
  return /[A-Za-z0-9]/.test(char)
}

function randomGlyph(char: string) {
  const source = /[a-z]/.test(char)
    ? LOWER
    : /[A-Z]/.test(char)
      ? UPPER
      : DIGITS
  return source[Math.floor(Math.random() * source.length)]
}

function scrambleGlyphs(chars: string[]) {
  return chars.map((char) => (isAlnum(char) ? randomGlyph(char) : char))
}

function renderScrambled(chars: string[], glyphs: string[]): ReactNode[] {
  const nodes: ReactNode[] = []
  let index = 0
  let key = 0
  while (index < chars.length) {
    const isSpace = /\s/.test(chars[index])
    let end = index + 1
    while (end < chars.length && /\s/.test(chars[end]) === isSpace) end += 1
    if (isSpace) {
      nodes.push(
        <span key={key++} className="whitespace-pre-wrap">
          {chars.slice(index, end).join("")}
        </span>,
      )
    } else {
      nodes.push(
        <span
          key={key++}
          className="inline-block whitespace-nowrap align-baseline"
        >
          {chars.slice(index, end).map((char, offset) => (
            <span
              key={offset}
              className="relative inline-block align-baseline"
            >
              <span className="invisible">{char}</span>
              <span className="absolute left-0 top-0 whitespace-pre">
                {glyphs[index + offset]}
              </span>
            </span>
          ))}
        </span>,
      )
    }
    index = end
  }
  return nodes
}

export default function ScrambleText({
  value,
  className,
  delay = 0,
  duration,
}: ScrambleTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = useState<Phase>(() =>
    reducedMotion() || !Array.from(value).some(isAlnum) ? "done" : "waiting",
  )
  const [glyphs, setGlyphs] = useState<string[] | null>(null)

  useEffect(() => {
    if (phase !== "waiting") return
    const node = rootRef.current
    if (!node || !("IntersectionObserver" in window)) {
      setPhase("done")
      return
    }

    let timer = 0
    const chars = Array.from(value)

    const ready = () => {
      const root = document.documentElement
      if (
        root.classList.contains("intro-aktif") ||
        root.classList.contains("pindah-aktif")
      ) {
        return false
      }
      const reveal = node.closest("[data-reveal]")
      return !reveal || reveal.classList.contains("is-visible")
    }

    const attempt = () => {
      if (!ready()) {
        timer = window.setTimeout(attempt, 70)
        return
      }
      timer = window.setTimeout(() => {
        setGlyphs(scrambleGlyphs(chars))
        setPhase("running")
      }, delay)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        attempt()
      },
      { threshold: 0.25 },
    )
    observer.observe(node)

    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [phase, value, delay])

  useEffect(() => {
    if (phase !== "running") return
    const chars = Array.from(value)
    const total = chars.length
    const span = duration ?? Math.max(750, Math.min(1500, 480 + total * 26))
    const revealAt = chars.map((char, index) => {
      if (!isAlnum(char)) return 0
      const progress = total <= 1 ? 0.4 : index / (total - 1)
      return progress * span * 0.78 + Math.random() * span * 0.22
    })
    const start = performance.now()
    let lastPaint = 0
    let raf = 0

    const tick = (now: number) => {
      const elapsed = now - start
      let pending = false
      const next = chars.map((char, index) => {
        if (!isAlnum(char)) return char
        if (elapsed >= revealAt[index]) return char
        pending = true
        return randomGlyph(char)
      })
      if (!pending) {
        setPhase("done")
        return
      }
      if (now - lastPaint >= 45) {
        lastPaint = now
        setGlyphs(next)
      }
      raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)

    return () => window.cancelAnimationFrame(raf)
  }, [phase, value, duration])

  if (phase !== "running" || !glyphs || glyphs.length === 0) {
    return (
      <span ref={rootRef} className={className}>
        {value}
      </span>
    )
  }

  return (
    <span ref={rootRef} className={className}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {renderScrambled(Array.from(value), glyphs)}
      </span>
    </span>
  )
}
