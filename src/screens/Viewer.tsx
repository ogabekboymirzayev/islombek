import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { DeleteSheet } from '../components/DeleteSheet'
import { PhotoForm } from '../components/PhotoForm'
import { Icon, PhotoImg } from '../components/ui'
import { albumPage } from '../lib/album'
import { formatDate } from '../lib/text'
import { useStore } from '../store'
import type { Photo } from '../types'

const action =
  'flex flex-col items-center justify-center gap-gutter-xs rounded-md border py-2 font-label text-label-sm transition-colors duration-state-change'
const quiet = 'border-dark-outline-variant bg-dark-surface-container hover:bg-dark-surface-container-high'

export function Viewer() {
  const { id = '', photoId = '' } = useParams()
  const { districts, byDistrict, admin, notify } = useStore()
  const navigate = useNavigate()
  const [info, setInfo] = useState(false)
  const [sheet, setSheet] = useState<'edit' | 'delete' | null>(null)
  const startX = useRef<number | null>(null)
  const last = useRef<Photo>(undefined)

  const photos = byDistrict(id)
  const index = photos.findIndex((p) => p.id === photoId)
  // O'chirish tugaguncha (oyna yopilguncha) oxirgi rasm ekranda qoladi
  const photo = photos[index] ?? (sheet === 'delete' ? last.current : undefined)
  last.current = photo
  const district = districts.find((d) => d.id === id)
  const gallery = `/tuman/${id}`

  const step = (by: number) => {
    if (photos.length < 2 || index < 0) return
    navigate(`${gallery}/rasm/${photos[(index + by + photos.length) % photos.length].id}`, { replace: true })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sheet) return
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'ArrowRight') step(1)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  // Galereyaga qaytilganda albom shu rasmda ochiq turadi
  useEffect(() => {
    if (index >= 0) albumPage.set(id, photoId)
  }, [id, photoId, index])

  if (!district) return <Navigate to="/" replace />
  if (!photo) return <Navigate to={gallery} replace />

  return (
    <div className="viewer flex h-full flex-col bg-dark-background text-dark-on-surface">
      <header className="safe-top flex shrink-0 items-center justify-between gap-gutter-sm border-b border-dark-outline-variant bg-dark-surface px-page-margin pb-gutter-md">
        <button
          type="button"
          aria-label="Galereyaga qaytish"
          onClick={() => navigate(gallery, { replace: true })}
          className="btn-round-dark"
        >
          <Icon name="arrow_back" className="text-title-lg" />
        </button>
        <span className="rounded-full border border-dark-outline-variant bg-dark-surface-container px-3 py-1 font-mono text-mono-sm tabular-nums">
          {Math.max(index, 0) + 1} / {photos.length}
        </span>
        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            aria-label="Oldingi rasm"
            disabled={photos.length < 2}
            onClick={() => step(-1)}
            className="btn-round-dark"
          >
            <Icon name="chevron_left" className="text-title-lg" />
          </button>
          <button
            type="button"
            aria-label="Keyingi rasm"
            disabled={photos.length < 2}
            onClick={() => step(1)}
            className="btn-round-dark"
          >
            <Icon name="chevron_right" className="text-title-lg" />
          </button>
        </div>
      </header>

      <main className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        <div className="flex min-h-full flex-col justify-center gap-gutter-lg px-page-margin py-gutter-lg">
          <figure className="flex flex-col gap-gutter-md">
            <div
              onPointerDown={(e) => (startX.current = e.clientX)}
              onPointerUp={(e) => {
                const dx = startX.current === null ? 0 : e.clientX - startX.current
                startX.current = null
                if (Math.abs(dx) > 48) step(dx > 0 ? -1 : 1)
              }}
              onPointerCancel={() => (startX.current = null)}
              className="flex min-h-[220px] touch-pan-y select-none items-center justify-center overflow-hidden rounded-md border border-dark-outline-variant bg-dark-surface-container-low"
            >
              <PhotoImg key={photo.id} photo={photo} full className="fade-in max-h-[56vh] w-full object-contain" />
            </div>
            <figcaption className="flex flex-col gap-gutter-xs pt-gutter-xs">
              <span className="font-label text-label-sm text-dark-primary">{district.name}</span>
              <h1 className="break-words font-headline text-headline-md">{photo.title}</h1>
              <p className="font-mono text-mono-sm tabular-nums text-dark-on-surface-variant">
                Yuklangan sana: {formatDate(photo.uploadedAt)}
              </p>
            </figcaption>
          </figure>

          {info && (
            <section
              aria-label="Arxiv tavsifi"
              className="fade-in flex flex-col gap-gutter-sm rounded-md border border-dark-outline-variant bg-dark-surface-container p-gutter-md"
            >
              <span className="font-label text-label-sm text-dark-primary">
                {photo.cat}
                {photo.year && ` · ${photo.year}-yil`}
              </span>
              <p className="whitespace-pre-line text-pretty break-words text-body-md">
                {photo.desc || 'Bu rasmga hali tavsif yozilmagan.'}
              </p>
              {photo.place && (
                <p className="text-body-sm text-dark-on-surface-variant">Namuna rasm. Olingan joyi: {photo.place}.</p>
              )}
              {photo.credit && (
                <p className="text-body-sm text-dark-on-surface-variant">
                  Foto: {photo.credit.author},{' '}
                  {photo.credit.licenseUrl ? (
                    <a href={photo.credit.licenseUrl} target="_blank" rel="noreferrer" className="underline">
                      {photo.credit.license}
                    </a>
                  ) : (
                    photo.credit.license
                  )}
                  ,{' '}
                  <a href={photo.credit.source} target="_blank" rel="noreferrer" className="underline">
                    Wikimedia Commons
                  </a>{' '}
                  (hajmi kichraytirilgan)
                </p>
              )}
            </section>
          )}
        </div>
      </main>

      <footer className="safe-bottom shrink-0 border-t border-dark-outline-variant bg-dark-surface-container-low px-page-margin pt-gutter-md">
        <div className={`grid gap-gutter-sm ${admin ? 'grid-cols-3' : 'grid-cols-1'}`}>
          {admin && (
            <>
              <button type="button" onClick={() => setSheet('edit')} className={`${action} ${quiet}`}>
                <Icon name="swap_horiz" className="text-title-lg" />
                Almashtirish
              </button>
              <button
                type="button"
                onClick={() => setSheet('delete')}
                className={`${action} border-dark-error bg-dark-error-container text-dark-error hover:opacity-90`}
              >
                <Icon name="delete" className="text-title-lg" />
                O'chirish
              </button>
            </>
          )}
          <button
            type="button"
            aria-expanded={info}
            onClick={() => setInfo(!info)}
            className={`${action} ${info ? 'border-dark-primary bg-dark-surface-container-high' : quiet}`}
          >
            <Icon name="info" className="text-title-lg" />
            Tavsif
          </button>
        </div>
      </footer>

      {sheet === 'edit' && (
        <PhotoForm
          photo={photo}
          onClose={() => setSheet(null)}
          onSaved={() => {
            setSheet(null)
            notify("O'zgarishlar saqlandi")
          }}
        />
      )}
      {sheet === 'delete' && (
        <DeleteSheet
          photo={photo}
          districtName={district.name}
          onClose={() => setSheet(null)}
          onDeleted={(addNew) => navigate(gallery, { replace: true, state: addNew ? { add: true } : null })}
        />
      )}
    </div>
  )
}
