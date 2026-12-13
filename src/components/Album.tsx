import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { albumPage } from '../lib/album'
import type { District, Photo } from '../types'
import { Cover, Icon, PhotoImg } from './ui'

type Page = { key: string; photo?: Photo; kind: 'cover' | 'about' | 'photo' | 'empty' }

/** Barmoq shuncha piksel surilsa, varaq to'liq ag'darilgan hisoblanadi. */
const FULL_DRAG = 260
const OPEN_DELAY = 650

export function Album({ district, photos }: { district: District; photos: Photo[] }) {
  const pages: Page[] = [
    { key: 'cover', kind: 'cover' },
    ...(district.about ? [{ key: 'about', kind: 'about' } as const] : []),
    ...photos.map((photo) => ({ key: photo.id, kind: 'photo', photo }) as const),
    ...(photos.length === 0 ? [{ key: 'empty', kind: 'empty' } as const] : []),
  ]
  const end = pages.length - 1
  // Ko'rish oynasidan qaytganda albom o'sha rasm turgan varaqda ochiq turadi
  const [saved, setPos] = useState(() =>
    Math.max(
      0,
      pages.findIndex((p) => p.key === albumPage.get(district.id)),
    ),
  )
  const pos = Math.min(saved, end)
  const [drag, setDrag] = useState<number | null>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const moved = useRef(false)

  const go = (to: number) => setPos(Math.max(0, Math.min(end, to)))

  useEffect(() => {
    if (pos !== 0) return
    const t = setTimeout(() => setPos((p) => (p === 0 ? 1 : p)), OPEN_DELAY)
    return () => clearTimeout(t)
    // faqat albom birinchi marta ochilganda: muqovaga qaytilsa, u yopiq qoladi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    albumPage.set(district.id, pages[pos].key)
  })

  // Yangi qo'shilgan rasm darhol ko'rinadi
  const known = useRef(photos.length)
  useEffect(() => {
    if (photos.length > known.current) setPos(pages.findIndex((p) => p.kind === 'photo'))
    known.current = photos.length
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[role=dialog]')) return
      if (e.key === 'ArrowRight') go(pos + 1)
      if (e.key === 'ArrowLeft') go(pos - 1)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  function onMove(e: PointerEvent) {
    if (!start.current) return
    const dx = e.clientX - start.current.x
    if (!moved.current) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - start.current.y)) return
      moved.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    setDrag(dx)
  }

  function onEnd() {
    if (drag !== null) {
      if (drag < -50) go(pos + 1)
      else if (drag > 50) go(pos - 1)
    }
    start.current = null
    setDrag(null)
  }

  /** 0: varaq joyida, 1: chapga to'liq ag'darilgan. */
  function turned(i: number): number {
    const base = i < pos ? 1 : 0
    if (drag === null) return base
    if (drag < 0 && i === pos) return Math.min(pos === end ? 0.06 : 1, -drag / FULL_DRAG)
    if (drag > 0 && i === pos - 1) return Math.max(0, 1 - drag / FULL_DRAG)
    return base
  }

  const photoNo = pages[pos].photo ? photos.indexOf(pages[pos].photo!) + 1 : 0

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-gutter-md">
      <div
        aria-roledescription="albom"
        aria-label={`${district.name} fotoalbomi`}
        className="album"
        onPointerDown={(e) => {
          start.current = { x: e.clientX, y: e.clientY }
          moved.current = false
        }}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
        onClickCapture={(e) => {
          // Varaqlab bo'lgach, barmoq ostidagi rasm ochilib ketmasin
          if (moved.current) e.preventDefault()
        }}
      >
        <div aria-hidden="true" className="album-back" />
        {pages.map((page, i) => {
          // Faqat yaqin varaqlar chiziladi: oldingi, hozirgi va keyingi ikkitasi
          if (i < pos - 2 || i > pos + 2) return null
          const t = turned(i)
          return (
            <div
              key={page.key}
              inert={i !== pos}
              className={`album-page ${drag === null ? 'album-anim' : ''}`}
              style={{ zIndex: pages.length - i, transform: `rotateY(${-180 * t}deg)` }}
            >
              <div className={`album-face ${page.kind === 'cover' ? 'album-cover' : 'album-paper'}`}>
                {page.kind === 'cover' && <CoverPage district={district} photos={photos} onOpen={() => go(1)} />}
                {page.kind === 'about' && (
                  <div className="no-scrollbar flex h-full flex-col gap-gutter-md overflow-y-auto">
                    <h2 className="font-headline text-headline-md">Tuman haqida</h2>
                    <p className="whitespace-pre-line text-pretty break-words text-body-md text-light-on-surface-variant">
                      {district.about}
                    </p>
                  </div>
                )}
                {page.kind === 'empty' && (
                  <div className="flex h-full flex-col items-center justify-center gap-gutter-sm text-center">
                    <Icon name="image" className="text-headline-lg text-light-outline" />
                    <p className="font-title text-title-md">Albom hali bo'sh</p>
                    <p className="text-body-sm text-light-on-surface-variant">
                      Pastdagi "Yuklash" tugmasi orqali birinchi rasmni qo'shing.
                    </p>
                  </div>
                )}
                {page.photo && <PhotoPage photo={page.photo} to={`/tuman/${district.id}/rasm/${page.photo.id}`} />}
                <div
                  aria-hidden="true"
                  className={`album-shade ${drag === null ? 'album-anim' : ''}`}
                  style={{ opacity: t }}
                />
              </div>
              <div
                aria-hidden="true"
                className={`album-face album-reverse ${page.kind === 'cover' ? 'album-cover' : 'album-paper'}`}
              />
            </div>
          )
        })}
      </div>

      <div className="flex shrink-0 items-center justify-between">
        <button
          type="button"
          aria-label="Oldingi varaq"
          disabled={pos === 0}
          onClick={() => go(pos - 1)}
          className="btn-round disabled:opacity-40"
        >
          <Icon name="chevron_left" className="text-title-lg" />
        </button>
        <span aria-live="polite" className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
          {photoNo
            ? `${photoNo} / ${photos.length}`
            : { cover: 'Muqova', about: 'Tuman haqida', empty: '', photo: '' }[pages[pos].kind]}
        </span>
        <button
          type="button"
          aria-label="Keyingi varaq"
          disabled={pos === end}
          onClick={() => go(pos + 1)}
          className="btn-round disabled:opacity-40"
        >
          <Icon name="chevron_right" className="text-title-lg" />
        </button>
      </div>
    </div>
  )
}

function CoverPage({ district, photos, onOpen }: { district: District; photos: Photo[]; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex h-full w-full flex-col items-center justify-center gap-gutter-xl text-center"
    >
      <span className="block aspect-[4/3] w-4/5 overflow-hidden rounded-sm border-4 border-light-surface bg-light-primary-container">
        <Cover photo={photos[0]} />
      </span>
      <span className="flex flex-col gap-gutter-sm">
        <span className="font-display text-display-lg-mobile text-light-on-primary">{district.name}</span>
        <span className="text-body-md text-light-on-primary-container">Fotoalbom · {photos.length} ta rasm</span>
      </span>
    </button>
  )
}

function PhotoPage({ photo, to }: { photo: Photo; to: string }) {
  return (
    <Link
      to={to}
      draggable={false}
      className="flex h-full flex-col items-center justify-center gap-gutter-lg rounded-sm"
    >
      <Mounted>
        <PhotoImg photo={photo} full className="album-photo" />
      </Mounted>
      <span className="flex w-full flex-col items-center gap-gutter-xs text-center">
        <span className="break-words font-headline text-headline-md">{photo.title}</span>
        <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
          {photo.year && `${photo.year}-yil · `}
          {photo.cat}
        </span>
        {photo.desc && (
          <span className="mt-gutter-xs line-clamp-3 text-pretty text-body-md text-light-on-surface-variant">
            {photo.desc}
          </span>
        )}
        {photo.place && (
          <span className="mt-gutter-xs text-body-sm text-light-on-surface-variant">Namuna: {photo.place}</span>
        )}
      </span>
    </Link>
  )
}

/** Qog'oz albomlardagi kabi rasmning to'rt burchagini ushlab turuvchi burchaklar. */
function Mounted({ children }: { children: ReactNode }) {
  return (
    <span className="relative block max-w-full">
      {children}
      {[
        'rotate-0 -left-1.5 -top-1.5',
        'rotate-90 -right-1.5 -top-1.5',
        'rotate-180 -bottom-1.5 -right-1.5',
        '-rotate-90 -bottom-1.5 -left-1.5',
      ].map((pos) => (
        <span key={pos} aria-hidden="true" className={`album-corner ${pos}`} />
      ))}
    </span>
  )
}
