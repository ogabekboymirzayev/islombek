import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { albumPage } from '../lib/album'
import { useBackClose } from '../lib/back'
import type { Photo } from '../types'

export function Icon({ name, className = '', fill = false }: { name: string; className?: string; fill?: boolean }) {
  return (
    <span aria-hidden="true" className={`icon ${fill ? 'icon-fill' : ''} ${className}`}>
      {name}
    </span>
  )
}

export function useBlobUrl(blob: Blob | undefined): string | undefined {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    if (!blob) return setUrl(undefined)
    const u = URL.createObjectURL(blob)
    setUrl(u)
    // Darhol o'chirilsa, ekrandagi rasm yangisi kelguncha ochilmay qoladi
    return () => void setTimeout(() => URL.revokeObjectURL(u), 2000)
  }, [blob])
  return url
}

export function PhotoImg({
  photo,
  full = false,
  className = '',
}: {
  photo: Photo
  full?: boolean
  className?: string
}) {
  const url = useBlobUrl(full ? photo.image : photo.thumb)
  const src = photo.file ? `./seed/${full ? '' : 'thumb/'}${photo.file}` : url
  return src ? (
    <img src={src} alt={photo.title} loading={full ? 'eager' : 'lazy'} draggable={false} className={className} />
  ) : null
}

/** Tuman muqovasi: birinchi rasm, rasm bo'lmasa belgi. */
export function Cover({ photo }: { photo: Photo | undefined }) {
  return photo ? (
    <PhotoImg photo={photo} className="h-full w-full object-cover" />
  ) : (
    <div className="flex h-full w-full items-center justify-center text-light-outline">
      <Icon name="image" className="text-headline-md" />
    </div>
  )
}

const scrolls = new Map<string, number>()

/** Sarlavha qotib turadi, o'rtasi aylanadi, pastda menyu. Orqaga qaytganda aylantirish joyi saqlanadi. */
export function Screen({
  header,
  nav,
  fill = false,
  children,
}: {
  header: ReactNode
  nav: ReactNode
  /** Mazmun ekranga aynan sig'adi, aylanmaydi */ fill?: boolean
  children: ReactNode
}) {
  const { pathname } = useLocation()
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    // Bosh sahifaga qaytilganda galereyalar joyi unutiladi: tuman qayta ochilsa boshidan boshlanadi.
    if (pathname === '/') {
      albumPage.clear()
      for (const key of scrolls.keys()) if (key !== '/') scrolls.delete(key)
    }
    if (ref.current) ref.current.scrollTop = scrolls.get(pathname) ?? 0
  }, [pathname])
  return (
    <div className="flex h-full flex-col bg-light-surface">
      <header className="safe-top z-20 shrink-0 border-b border-light-outline-variant bg-light-surface px-page-margin pb-gutter-md">
        {header}
      </header>
      <main
        ref={ref}
        onScroll={(e) => scrolls.set(pathname, e.currentTarget.scrollTop)}
        className="no-scrollbar relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden"
      >
        <div
          className={`flex flex-col px-page-margin pt-gutter-lg ${fill ? 'h-full gap-gutter-md pb-gutter-md' : 'gap-gutter-xl pb-gutter-xl'}`}
        >
          {children}
        </div>
      </main>
      {nav}
    </div>
  )
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useBackClose(onClose)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    ref.current?.focus()
    return () => before?.focus?.()
  }, [])
  return (
    <div className="fade-in absolute inset-0 z-40 flex items-end justify-center bg-light-scrim/60" onClick={onClose}>
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="sheet-in no-scrollbar relative max-h-[92%] w-full overflow-y-auto rounded-t-xl border-t border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg pb-gutter-xl text-light-on-surface outline-none"
      >
        {children}
      </section>
    </div>
  )
}

export function SheetHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="mb-gutter-md flex items-center justify-between gap-gutter-sm">
      <h2 className="font-headline text-headline-md">{title}</h2>
      <button type="button" aria-label="Yopish" onClick={onClose} className="btn-round">
        <Icon name="close" className="text-title-lg" />
      </button>
    </div>
  )
}

export function Empty({
  icon,
  title,
  text,
  children,
}: {
  icon: string
  title: string
  text: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-gutter-sm rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-section text-center">
      <Icon name={icon} className="text-headline-lg text-light-primary" />
      <p className="font-title text-title-md">{title}</p>
      <p className="text-pretty text-body-sm text-light-on-surface-variant">{text}</p>
      {children}
    </div>
  )
}

export function CapacityBar({ count, max }: { count: number; max: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-light-surface-container-highest">
      <div className="h-full rounded-full bg-light-primary" style={{ width: `${(count / max) * 100}%` }} />
    </div>
  )
}
