import { useEffect, useRef, useState } from "react"

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"

type Phase = "waiting" | "rolling" | "done"

type RollingNumberProps = {
  value: string | number
  className?: string
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function DigitColumn({
  digit,
  rolling,
  duration,
  delay,
}: {
  digit: string
  rolling: boolean
  duration: number
  delay: number
}) {
  const target = Number(digit)
  const rows = Array.from({ length: 11 + target }, (_, index) => index % 10)

  return (
    <span className="relative inline-block align-baseline">
      <span className="invisible">{digit}</span>
      <span className="pointer-events-none absolute -inset-x-[0.18em] -inset-y-[0.08em] overflow-hidden">
        <span
          className="absolute inset-x-[0.18em] top-[0.08em] flex flex-col items-center"
          style={{
            transform: rolling
              ? `translateY(-${10 + target}lh)`
              : "translateY(0lh)",
            transition: rolling
              ? `transform ${duration}ms ${EASE} ${delay}ms`
              : undefined,
          }}
        >
          {rows.map((rowDigit, rowIndex) => (
            <span
              key={rowIndex}
              className="block w-full text-center"
              style={{ height: "1lh", lineHeight: "inherit" }}
            >
              {rowDigit}
            </span>
          ))}
        </span>
      </span>
    </span>
  )
}

export default function RollingNumber({ value, className }: RollingNumberProps) {
  const text = String(value)
  const totalDigits = (text.match(/\d/g) ?? []).length
  const rootRef = useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = useState<Phase>(() =>
    reducedMotion() ? "done" : "waiting",
  )

  useEffect(() => {
    if (phase !== "waiting") return
    const node = rootRef.current
    if (!node || !("IntersectionObserver" in window)) {
      setPhase("done")
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        setPhase("rolling")
      },
      { threshold: 0.35 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [phase])

  useEffect(() => {
    if (phase !== "rolling") return
    const longest = 950 + Math.max(totalDigits - 1, 0) * 140
    const id = window.setTimeout(() => setPhase("done"), longest + 160)
    return () => window.clearTimeout(id)
  }, [phase, totalDigits])

  if (phase === "done" || totalDigits === 0) {
    return (
      <span ref={rootRef} className={className}>
        {text}
      </span>
    )
  }

  const parts = text.split(/(\d+)/).filter((part) => part.length > 0)

  return (
    <span ref={rootRef} className={className}>
      <span className="sr-only">{text}</span>
      {parts.map((part, partIndex) => {
        if (!/^\d+$/.test(part)) {
          return (
            <span key={partIndex} aria-hidden="true">
              {part}
            </span>
          )
        }
        const digitStart = parts
          .slice(0, partIndex)
          .reduce(
            (sum, prev) => sum + (/^\d+$/.test(prev) ? prev.length : 0),
            0,
          )
        return part.split("").map((digit, charIndex) => {
          const index = digitStart + charIndex
          const fromRight = totalDigits - 1 - index
          const duration = 950 + fromRight * 140
          const delay = index * 40
          return (
            <DigitColumn
              key={`${partIndex}-${charIndex}`}
              digit={digit}
              rolling={phase === "rolling"}
              duration={duration}
              delay={delay}
            />
          )
        })
      })}
    </span>
  )
}
