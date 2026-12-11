'use client'

// =====================================================================
// FeaturedCarousel — bloc « À la une » en carrousel balayable.
// Les articles défilent du plus récent vers le plus ancien :
//  • balayage tactile (drag horizontal) ;
//  • flèches ‹ › et points de pagination ;
//  • défilement automatique (6 s) avec pause au survol / manipulation.
// =====================================================================

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/helpers'
import { useAppStore } from '@/lib/store'
import type { ArticlePayload } from '@/lib/types'

const AUTOPLAY_MS = 6000

/** Tri : rang éditorial d'abord, puis du plus récent au plus ancien. */
function sortByRecency(articles: ArticlePayload[]): ArticlePayload[] {
  return [...articles].sort((a, b) => {
    const ra = a.featuredRank ?? 99
    const rb = b.featuredRank ?? 99
    if (ra !== rb) return ra - rb
    return new Date(b.publishedAt ?? b.createdAt ?? 0).getTime() - new Date(a.publishedAt ?? a.createdAt ?? 0).getTime()
  })
}

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0.6 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0.6 }),
}

export function FeaturedCarousel({ articles }: { articles: ArticlePayload[] }) {
  const navigate = useAppStore((s) => s.navigate)
  const sorted = sortByRecency(articles)
  const count = sorted.length

  const [[index, direction], setState] = useState<[number, number]>([0, 0])
  const [paused, setPaused] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  const paginate = useCallback(
    (dir: number) => {
      if (count < 2) return
      setState(([i]) => [(i + dir + count) % count, dir])
    },
    [count],
  )

  const goTo = useCallback(
    (i: number) => {
      if (i === index) return
      setState(([cur]) => [i, i > cur ? 1 : -1])
    },
    [index],
  )

  // Défilement automatique — interrompu au survol, au clavier ou pendant
  // une manipulation tactile ; relancé dès que l'utilisateur lâche.
  useEffect(() => {
    if (paused || count < 2) return
    timer.current = setInterval(() => paginate(1), AUTOPLAY_MS)
    return () => {
      if (timer.current) clearInterval(timer.current)
    }
  }, [paused, count, paginate, index])

  if (!count) return null

  const article = sorted[Math.min(index, count - 1)]

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-marque-fonce shadow-lg"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); paginate(-1) }
        if (e.key === 'ArrowRight') { e.preventDefault(); paginate(1) }
      }}
      tabIndex={0}
      role="region"
      aria-roledescription="carrousel"
      aria-label="À la une"
    >
      <div className="relative aspect-[16/10] w-full sm:aspect-[16/8]">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={article.id}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ x: { type: 'tween', duration: 0.45, ease: [0.32, 0.72, 0, 1] }, opacity: { duration: 0.35 } }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60 || info.velocity.x < -400) paginate(1)
              else if (info.offset.x > 60 || info.velocity.x > 400) paginate(-1)
            }}
            className="absolute inset-0 cursor-pointer touch-pan-y select-none"
            onClick={() => navigate({ name: 'article', slug: article.slug })}
          >
            {article.coverImageUrl ? (
              <img
                src={article.coverImageUrl}
                alt=""
                draggable={false}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-marque to-marque-fonce" aria-hidden="true" />
            )}
            {/* Voile de lisibilité */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" aria-hidden="true" />

            {/* Texte */}
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                {article.category && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-white"
                    style={{ backgroundColor: article.category.color }}
                  >
                    {article.category.name}
                  </span>
                )}
                {(article.publishedAt || article.createdAt) && (
                  <span className="text-[11px] font-medium text-white/70">
                    {formatDate(article.publishedAt ?? article.createdAt)}
                  </span>
                )}
                {article.readingTime ? (
                  <span className="text-[11px] text-white/70">{article.readingTime} min de lecture</span>
                ) : null}
              </div>
              <h3 className="mt-2 line-clamp-3 text-xl font-black leading-tight text-white sm:text-3xl">
                {article.title}
              </h3>
              {article.lede && (
                <p className="mt-1.5 hidden line-clamp-2 text-sm text-white/80 sm:block">{article.lede}</p>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ---- Contrôles ---- */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); paginate(-1) }}
            aria-label="Article à la une précédent"
            className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition-colors hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); paginate(1) }}
            aria-label="Article à la une suivant"
            className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition-colors hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Points de pagination + compteur */}
          <div className="absolute bottom-3 right-4 z-10 flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              {sorted.map((a, i) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={(e) => { e.stopPropagation(); goTo(i) }}
                  aria-label={`Aller à la une ${i + 1}`}
                  aria-current={i === index}
                  className={cn(
                    'h-2 rounded-full transition-all',
                    i === index ? 'w-6 bg-white' : 'w-2 bg-white/45 hover:bg-white/70',
                  )}
                />
              ))}
            </div>
            <span className="ml-1 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-bold tabular-nums text-white">
              {index + 1}/{count}
            </span>
          </div>
        </>
      )}
    </div>
  )
}
