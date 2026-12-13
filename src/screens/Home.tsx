import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminChip, BottomNav } from '../components/Nav'
import { Cover, Empty, Icon, Screen } from '../components/ui'
import { FEATURED, MAX_PHOTOS } from '../data/districts'
import { normalize, pad2 } from '../lib/text'
import { useStore } from '../store'

type Filter = 'all' | 'available' | 'full'

export function Home() {
  const { districts, photos, byDistrict } = useStore()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const capacity = districts.length * MAX_PHOTOS

  const q = normalize(query)
  const visible = districts.filter((d) => {
    const full = byDistrict(d.id).length >= MAX_PHOTOS
    const matches = !q || normalize(`${d.name} ${d.subtitle}`).includes(q)
    return matches && (filter === 'all' || (filter === 'full') === full)
  })
  const filters: [Filter, string][] = [
    ['all', `Barchasi (${districts.length})`],
    ['available', "Bo'sh o'rin bor"],
    ['full', `To'liq (${MAX_PHOTOS}/${MAX_PHOTOS})`],
  ]
  const searching = q !== '' || filter !== 'all'

  return (
    <Screen
      nav={<BottomNav />}
      header={
        <div className="flex items-start justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-lg-mobile">Andijon atlasi</h1>
            <p className="text-body-sm text-light-on-surface-variant">Viloyat fotoarxivi · {districts.length} tuman</p>
          </div>
          <AdminChip onLabel="Admin: Yoqilgan" />
        </div>
      }
    >
      <section
        aria-label="Arxiv ko'rsatkichlari"
        className="grid grid-cols-3 gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md"
      >
        <Stat value={String(districts.length)} label="Tumanlar" tone="text-light-primary" />
        <Stat value={`${photos.length}/${capacity}`} label="Jami rasm" divided />
        <Stat value={String(capacity - photos.length)} label="Bo'sh o'rin" tone="text-light-secondary" divided />
      </section>

      <section aria-label="Qidiruv va saralash" className="flex flex-col gap-gutter-md">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            // Telefonda klaviaturani yopadi, natijalar ko'rinadi
            if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
          }}
          className="flex w-full items-center gap-gutter-sm rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 focus-within:border-light-primary"
        >
          <Icon name="search" className="text-title-lg text-light-on-surface-variant" />
          <input
            type="text"
            enterKeyHint="search"
            aria-label="Tuman qidirish"
            placeholder="Tuman nomini kiriting..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[16px] leading-6 placeholder:text-light-on-surface-variant focus:ring-0"
          />
          {query ? (
            <button
              type="button"
              aria-label="Tozalash"
              onClick={() => setQuery('')}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-light-surface-container text-light-primary"
            >
              <Icon name="close" className="text-body-md" />
            </button>
          ) : (
            <button
              type="submit"
              aria-label="Qidirish"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-light-surface-container text-light-primary"
            >
              <Icon name="arrow_forward" className="text-body-md" />
            </button>
          )}
        </form>
        <div className="no-scrollbar -mx-page-margin flex items-center gap-gutter-sm overflow-x-auto px-page-margin">
          {filters.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={`chip ${filter === id ? 'chip-on' : 'chip-off'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {!searching && (
        <section aria-label="Tanlangan tumanlar" className="flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md">Tanlangan tumanlar</h2>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">Arxiv to'plami</span>
          </div>
          <div className="no-scrollbar -mx-page-margin flex gap-gutter-md overflow-x-auto px-page-margin">
            {FEATURED.map((id) => {
              const d = districts.find((x) => x.id === id)!
              const list = byDistrict(id)
              return (
                <Link
                  key={id}
                  to={`/tuman/${id}`}
                  draggable={false}
                  className="flex w-56 shrink-0 flex-col gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md"
                >
                  <div className="h-32 w-full overflow-hidden rounded bg-light-surface-container-high">
                    <Cover photo={list[0]} />
                  </div>
                  <div className="flex items-baseline justify-between gap-gutter-sm">
                    <h3 className="font-title text-title-md">{d.name}</h3>
                    <Count n={list.length} />
                  </div>
                  <p className="text-pretty text-body-sm text-light-on-surface-variant">{d.subtitle}</p>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <section aria-label="Barcha tumanlar" className="flex flex-col gap-gutter-md">
        <div className="flex items-baseline justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md">{searching ? 'Topilgan tumanlar' : 'Barcha tumanlar'}</h2>
          <span aria-live="polite" className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
            {visible.length} ta
          </span>
        </div>
        {visible.length === 0 && (
          <Empty
            icon="search_off"
            title="Tuman topilmadi"
            text={
              q ? "Nomini boshqacha yozib ko'ring yoki saralashni olib tashlang." : "Bu saralashga mos tuman hozircha yo'q."
            }
          >
            <button
              type="button"
              className="chip chip-on mt-gutter-sm"
              onClick={() => {
                setQuery('')
                setFilter('all')
              }}
            >
              Barcha tumanlarni ko'rsatish
            </button>
          </Empty>
        )}
        <div className="grid gap-gutter-sm">
          {visible.map((d) => {
            const list = byDistrict(d.id)
            return (
              <Link
                key={d.id}
                to={`/tuman/${d.id}`}
                draggable={false}
                className="flex w-full items-center gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md transition-colors duration-state-change hover:bg-light-surface-container-low active:bg-light-surface-container"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-light-surface-container-high">
                  <Cover photo={list[0]} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <h3 className="font-title text-title-md">{d.name}</h3>
                    <span className="shrink-0 rounded-full bg-light-surface-container px-2 py-0.5">
                      <Count n={list.length} />
                    </span>
                  </div>
                  <p className="text-body-sm text-light-on-surface-variant">{d.subtitle}</p>
                </div>
                <Icon name="chevron_right" className="text-title-lg text-light-on-surface-variant" />
              </Link>
            )
          })}
        </div>
      </section>
    </Screen>
  )
}

function Count({ n }: { n: number }) {
  return (
    <span
      className={`font-mono text-mono-sm tabular-nums ${n >= MAX_PHOTOS ? 'text-light-secondary' : 'text-light-primary'}`}
    >
      {pad2(n)}/{MAX_PHOTOS}
    </span>
  )
}

function Stat({ value, label, tone = '', divided = false }: { value: string; label: string; tone?: string; divided?: boolean }) {
  return (
    <div className={`flex flex-col gap-gutter-xs ${divided ? 'border-l border-light-outline-variant pl-gutter-sm' : ''}`}>
      <span className={`font-mono text-title-lg tabular-nums ${tone}`}>{value}</span>
      <span className="text-body-sm text-light-on-surface-variant">{label}</span>
    </div>
  )
}
