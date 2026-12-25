import { useMemo, useState, type CSSProperties } from "react"
import { Link } from "react-router-dom"
import { StackContainer, StackCard } from "stack-on-scroll"
import Button from "@/components/Button"
import ProjectVisual from "@/components/ProjectVisual"
import RollingNumber from "@/components/RollingNumber"
import ScrambleText from "@/components/ScrambleText"
import SectionHeading from "@/components/SectionHeading"
import StatusStamp from "@/components/StatusStamp"
import TapeMarquee from "@/components/TapeMarquee"
import TechLogo from "@/components/TechLogo"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import dict from "@/i18n/dict"
import { dash } from "@/lib/dash"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import {
  accentColorClass,
  misprintColor,
  type Project,
  type ProjectCategory,
} from "@/data/portfolio"
import { useContent } from "@/data/use-content"
import { techData } from "@/data/tech-picker"

type Filter = "ALL" | ProjectCategory

const ease = "ease-[cubic-bezier(0.32,0.72,0,1)]"

const filterConfig: { value: Filter; label: string; dot: string; active: string }[] = [
  {
    value: "ALL",
    label: dict.work.filterAll,
    dot: "bg-ink",
    active:
      "aria-pressed:bg-ink aria-pressed:text-panel-foreground data-pressed:bg-ink data-pressed:text-panel-foreground",
  },
  {
    value: "FULLSTACK",
    label: "FULLSTACK",
    dot: "bg-mint",
    active:
      "aria-pressed:bg-mint aria-pressed:text-black data-pressed:bg-mint data-pressed:text-black",
  },
  {
    value: "FRONTEND",
    label: "FRONTEND",
    dot: "bg-pink",
    active:
      "aria-pressed:bg-pink aria-pressed:text-black data-pressed:bg-pink data-pressed:text-black",
  },
]

const metricTilt = ["-rotate-2", "rotate-1", "-rotate-1"]
const cardTilt = ["rotate-[-0.8deg]", "rotate-[0.7deg]", "rotate-[-0.5deg]"]
const barcodePattern = [3, 1, 2, 1, 3, 2, 1, 3, 1, 2, 3, 1, 2]

function Barcode() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-4 items-stretch gap-[2px] opacity-80"
    >
      {barcodePattern.map((width, index) => (
        <span
          key={index}
          className="bg-current"
          style={{ width: `${width}px` }}
        />
      ))}
    </span>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="4"
        y="10"
        width="16"
        height="11"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <path
        d="M8 10V7a4 4 0 0 1 8 0v3"
        stroke="currentColor"
        strokeWidth="2.4"
      />
    </svg>
  )
}

function ProjectCard({
  project,
  total,
  stacked,
  index,
}: {
  project: Project
  total: string
  stacked: boolean
  index: number
}) {
  const titleId = `work-${project.slug}-title`

  return (
    <div className={`group relative ${stacked ? "h-full" : ""}`}>
      <article
        aria-labelledby={titleId}
        style={{ "--misprint": misprintColor[project.color] } as CSSProperties}
        className={`${accentColorClass[project.color]} relative flex flex-col gap-[clamp(16px,1.8vw,24px)] overflow-hidden border-3 border-ink p-[clamp(20px,3vw,40px)] transition-[rotate,translate,box-shadow] duration-300 ${ease} ${cardTilt[index % cardTilt.length]} [box-shadow:10px_10px_0_var(--misprint)] group-hover:rotate-0 group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover:[box-shadow:18px_18px_0_var(--misprint)] ${
          stacked ? "h-full" : "min-h-0"
        }`}
      >
        <Link
          to={`/work/${project.slug}`}
          aria-hidden="true"
          tabIndex={-1}
          className="absolute inset-0 z-[1]"
        />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-3 -top-8 select-none font-display text-[clamp(150px,19vw,260px)] font-bold uppercase leading-[0.8] tracking-[-0.07em] text-transparent opacity-[0.10] [-webkit-text-stroke:2px_currentColor]"
      >
        <RollingNumber value={project.number} />
      </span>

      <header
        className="relative flex items-center gap-3 border-b-3 border-ink pb-[clamp(12px,1.4vw,18px)] font-mono text-xs font-bold tracking-[0.06em] max-mob:flex-wrap max-mob:gap-x-3 max-mob:gap-y-2 max-mob:text-[11px]"
      >
        <span className="sr-only">{dict.contact.statusLabel} {project.status}</span>
        <span className="inline-flex items-baseline gap-1.5 text-[clamp(15px,1.3vw,19px)]">
          <RollingNumber value={project.number} />
          <span className="opacity-40" aria-hidden="true">
            /
          </span>
          <span className="text-[0.78em] opacity-70">
            <RollingNumber value={total} />
          </span>
        </span>
        <span className="mr-auto inline-flex items-center gap-2 uppercase">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 border-2 border-ink bg-surface"
          />
          {project.category}
        </span>
        <Barcode />
        <span className="border-3 border-ink bg-surface px-2.5 py-1 text-ink shadow-hard-xs">
          <RollingNumber value={project.year} />
        </span>
      </header>

      <div className="relative grid min-h-0 flex-1 grid-cols-[1.05fr_1fr] items-stretch gap-[clamp(22px,3.6vw,52px)] max-tab:grid-cols-1">
        <div className="flex min-h-0 flex-col gap-[clamp(12px,1.5vw,18px)]">
          <div>
            <h3
              id={titleId}
              className={`m-0 break-words font-display text-[clamp(40px,5.6vw,88px)] uppercase leading-[0.9] tracking-[-0.05em] [text-shadow:5px_5px_0_var(--misprint)] transition-transform duration-300 ${ease} group-hover:-translate-y-1 max-mob:text-[clamp(40px,14vw,60px)]`}
            >
              <ScrambleText value={project.title} />
            </h3>
            <p className="mt-2.5 max-w-[42ch] text-[clamp(14px,1.2vw,17px)] font-bold leading-[1.35]">
              {dash(project.subtitle)}
            </p>
          </div>

          <p className="m-0 line-clamp-2 max-w-[48ch] text-[clamp(13px,1.05vw,15px)] leading-[1.6] opacity-90">
            {dash(project.summary)}
          </p>

          <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-3 border-t-3 border-ink pt-[clamp(10px,1.2vw,14px)] max-mob:grid-cols-1">
            <div className="flex items-baseline gap-2">
              <dt className="border-2 border-ink bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-black shadow-hard-xs">
                {dict.work.role}
              </dt>
              <dd className="m-0 font-display text-[clamp(13px,1.1vw,16px)] font-bold">
                {dash(project.role)}
              </dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="border-2 border-ink bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-black shadow-hard-xs">
                {dict.work.timeline}
              </dt>
              <dd className="m-0 font-display text-[clamp(13px,1.1vw,16px)] font-bold">
                {dash(project.timeline)}
              </dd>
            </div>
          </dl>

          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-1 max-mob:items-stretch">
            <Button
              to={`/work/${project.slug}`}
              variant="black"
              className={`relative z-[2] max-mob:flex-1 max-mob:justify-center`}
            >
              {dict.work.readCase}
              <span
                aria-hidden="true"
                className={`grid size-6 place-items-center border-2 border-current opacity-70 transition-transform duration-300 ${ease} group-hover:translate-x-1 group-hover:-translate-y-px`}
              >
                ↗
              </span>
            </Button>

            <ul
              className="m-0 flex list-none flex-wrap gap-2 p-0"
              aria-label={dict.work.builtWith}
            >
              {project.stack.map((tech) => (
                <li key={tech}>
                  <span
                    className={`grid size-10 place-items-center border-3 border-black bg-white shadow-[3px_3px_0_#000] transition-transform duration-300 ${ease} group-hover:-translate-y-0.5`}
                  >
                    <TechLogo slug={tech} size="1.35rem" />
                    <span className="sr-only">{techData(tech)?.title ?? tech}</span>
                  </span>
                </li>
              ))}
            </ul>

            {project.status === "PRELAUNCH" && (
              <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.04em] opacity-70 [&_svg]:size-[15px]">
                <LockIcon />
                PRELAUNCH
              </span>
            )}
          </div>
        </div>

        <div className="relative flex min-h-0 flex-col gap-4">
          <div className="relative min-h-[280px] flex-1 max-mob:min-h-[220px]">
            <span
              aria-hidden="true"
              className="absolute -bottom-2 -right-2 h-full w-full border-3 border-ink bg-[var(--misprint)] max-mob:-bottom-1.5 max-mob:-right-1.5"
            />
            <span
              aria-hidden="true"
              className="absolute -left-2 -top-3 z-[4] h-6 w-[72px] rotate-[-7deg] bg-yellow/95 shadow-[2px_2px_0_rgba(0,0,0,0.35)] max-mob:-left-1 max-mob:-top-2 max-mob:w-[56px]"
            />
            <span className="absolute left-4 top-3 z-[5] -rotate-3 border-3 border-ink bg-white px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-black shadow-hard-xs">
              <RollingNumber value={`FIG. ${project.number}`} />
            </span>
            <span
              aria-hidden="true"
              className="absolute -right-1.5 -top-1.5 z-[6] size-3 border-r-3 border-t-3 border-ink"
            />
            <span
              aria-hidden="true"
              className="absolute -right-3.5 top-1.5 z-[6] h-3 w-[3px] bg-ink"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-3.5 right-1.5 z-[6] h-[3px] w-3 bg-ink"
            />
            <div className="relative h-full border-3 border-ink bg-paper p-2">
              <div className="h-full overflow-hidden border-3 border-ink">
                <div
                  className={`h-full transition-transform duration-700 ${ease} group-hover:scale-[1.04]`}
                >
                  <ProjectVisual type={project.visual} image={project.image} />
                </div>
              </div>
            </div>
            <StatusStamp status={project.status} />
            <span
              aria-hidden="true"
              className="absolute -bottom-3 left-4 z-[4] rotate-1 border-2 border-ink bg-white px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-black shadow-hard-xs max-mob:-bottom-2"
            >
              <RollingNumber value={`Exhibit ${project.number} / ${total}`} />
            </span>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2" aria-label={dict.work.metricsAria}>
            {project.metrics.map((metric, metricIndex) => (
              <div
                key={metric.label}
                className={`min-w-0 flex-1 border-3 border-ink bg-white px-2.5 py-1.5 text-black shadow-hard-xs transition-[rotate] duration-300 ${ease} ${metricTilt[metricIndex % metricTilt.length]} group-hover:rotate-0`}
              >
                <strong
                  className="block overflow-hidden font-display text-[clamp(16px,2vw,28px)] font-bold leading-tight tracking-[-0.04em] [overflow-wrap:anywhere]"
                  style={{ fontSize: metric.value.length > 9 ? "clamp(13px, 1.15vw, 17px)" : undefined }}
                >
                  <RollingNumber value={dash(metric.value)} />
                </strong>
                <span className="mt-1 block text-[8px] font-bold uppercase leading-[1.15] tracking-[0.04em] opacity-70">
                  {dash(metric.label)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      </article>
    </div>
  )
}

export default function Projects() {
  const { profile, socials, projects } = useContent()
  const github = socials.find((item) => item.label === "GITHUB")?.href
  const [filter, setFilter] = useState<Filter>("ALL")
  const isStacked = useMediaQuery("(min-width: 1024px)")

  const counts = useMemo(() => {
    const result = {} as Record<Filter, number>
    for (const { value } of filterConfig) {
      result[value] =
        value === "ALL"
          ? projects.length
          : projects.filter((project) => project.category === value).length
    }
    return result
  }, [projects])

  const items =
    filter === "ALL"
      ? projects
      : projects.filter((project) => project.category === filter)
  const total = String(items.length).padStart(2, "0")

  return (
    <section
      className="relative border-b-3 border-ink py-[clamp(64px,9vw,128px)]"
      id="work"
    >
      <TapeMarquee
        items={[
          `${dict.work.titlePart1}${dict.work.titleAccent}`,
          `${String(projects.length).padStart(2, "0")} ${dict.work.counterLabel}`,
          profile.name.toUpperCase(),
        ]}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <span className="absolute inset-0 opacity-[0.06] [background-image:radial-gradient(var(--ink)_1.5px,transparent_1.6px)] [background-size:24px_24px]" />
        <span className="absolute -right-[2%] top-[6%] -rotate-2 select-none font-display text-[20vw] font-bold uppercase leading-none tracking-[-0.07em] text-transparent opacity-[0.08] [-webkit-text-stroke:2px_var(--ink)] max-tab:hidden">
          Work
        </span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1240px] px-(--pad)">
        <SectionHeading
          tone="pink"
          title={
            <>
              <ScrambleText value={dict.work.titlePart1} />
              <span className="[text-shadow:5px_5px_0_var(--blue)]">
                <ScrambleText value={dict.work.titleAccent} />
              </span>
            </>
          }
          description={dict.work.description}
          counter={total}
          counterLabel={dict.work.counterLabel}
        />

        <div
          className="mb-10 border-3 border-ink bg-surface p-2 shadow-hard max-mob:mb-8 max-mob:p-1.5"
          data-reveal
        >
          <div className="flex items-stretch">
            <span
              aria-hidden="true"
              className="hidden items-center border-r-3 border-ink px-4 font-mono text-[10px] font-bold uppercase tracking-[0.2em] tab:flex"
            >
              INDEX/
            </span>
            <ToggleGroup
              value={[filter]}
              onValueChange={(value) => {
                const next = value[0]
                if (next) setFilter(next as Filter)
              }}
              variant="outline"
              className="flex flex-1 flex-wrap gap-2 max-mob:flex-nowrap max-mob:overflow-x-auto max-mob:pb-1.5"
              aria-label={dict.work.filterAria}
            >
              {filterConfig.map(({ value, label, dot, active }) => (
                <ToggleGroupItem
                  key={value}
                  value={value}
                  className={`gap-2 border-3 px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.06em] transition-[translate,box-shadow,background-color,color] aria-pressed:-translate-y-0.5 aria-pressed:shadow-hard-xs data-pressed:-translate-y-0.5 data-pressed:shadow-hard-xs max-mob:flex-none ${active}`}
                >
                <span
                  aria-hidden="true"
                  className={`inline-block size-2.5 border-2 border-ink ${dot}`}
                />
                {label}
                <span
                  aria-hidden="true"
                  className="font-mono text-[10px] tabular-nums opacity-60"
                >
                  <RollingNumber
                    value={String(counts[value]).padStart(2, "0")}
                  />
                </span>
                <span className="sr-only">{counts[value]} {dict.work.countAll}</span>
              </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-6 border-3 border-ink bg-surface p-8 shadow-hard">
            <p className="m-0 max-w-[42ch] font-bold">
              {dict.work.empty}
            </p>
            <Button variant="paper" onClick={() => setFilter("ALL")}>
              {dict.work.viewAll}
            </Button>
          </div>
        ) : isStacked && items.length > 1 ? (
          <StackContainer
            key={filter}
            inset={110}
            offset={72}
            height="min(78vh, 680px)"
            scaleStep={0.05}
            fadeStep={0.35}
          >
            {items.map((project, index) => (
              <StackCard key={project.title} index={index}>
                <ProjectCard
                  project={project}
                  total={total}
                  index={index}
                  stacked
                />
              </StackCard>
            ))}
          </StackContainer>
        ) : (
          <div className="flex flex-col gap-6">
            {items.map((project, index) => (
              <ProjectCard
                key={project.title}
                project={project}
                total={total}
                index={index}
                stacked={false}
              />
            ))}
          </div>
        )}

        {items.length > 0 && github && (
          <div className="group mt-[clamp(48px,6vw,88px)]" data-reveal>
            <a
              href={github}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-start justify-between gap-5 border-3 border-ink bg-ink px-6 py-6 text-panel-foreground transition-[translate,box-shadow] duration-200 group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover:[box-shadow:10px_10px_0_var(--pink)] sm:flex-row sm:items-center sm:px-8"
            >
              <span className="font-display text-[clamp(22px,2.8vw,38px)] font-bold uppercase leading-[0.95] tracking-[-0.03em]">
                {dict.work.githubTitle}
              </span>
              <span className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.16em]">
                {dict.work.githubAction}
                <span
                  aria-hidden="true"
                  className={`grid size-9 place-items-center border-2 border-current transition-[rotate,translate] duration-300 ${ease} group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:rotate-45`}
                >
                  ↗
                </span>
              </span>
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
