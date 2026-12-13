import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Album } from '../components/Album'
import { DeleteSheet } from '../components/DeleteSheet'
import { AdminChip, BottomNav } from '../components/Nav'
import { PhotoForm } from '../components/PhotoForm'
import { CapacityBar, Empty, Icon, PhotoImg, Screen } from '../components/ui'
import { MAX_PHOTOS } from '../data/districts'
import { chooseGalleryView, galleryView, type GalleryView } from '../lib/album'
import { pad2 } from '../lib/text'
import { useStore } from '../store'
import { CATEGORIES, type Category, type Photo } from '../types'

type Open = { kind: 'add' } | { kind: 'edit' | 'delete'; photo: Photo } | null

export function Gallery() {
  const { id = '' } = useParams()
  const { districts, byDistrict, admin, setLastDistrict, notify } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [cat, setCat] = useState<Category | 'all'>('all')
  const [sheet, setSheet] = useState<Open>(null)
  const [, redraw] = useState(0)
  const view = galleryView(admin)
  const district = districts.find((d) => d.id === id)
  const exists = !!district

  useEffect(() => {
    if (exists) setLastDistrict(id)
  }, [exists, id, setLastDistrict])

  // Ko'rish oynasida "O'chirish va yangisini yuklash" bosilganda shu yerga qaytiladi
  useEffect(() => {
    if (location.state?.add) {
      setSheet({ kind: 'add' })
      navigate('.', { replace: true, state: null })
    }
  }, [location.state, navigate])

  if (!district) return <Navigate to="/" replace />

  const photos = byDistrict(id)
  const shown = cat === 'all' ? photos : photos.filter((p) => p.cat === cat)
  const left = MAX_PHOTOS - photos.length

  return (
    <>
      <Screen
        key={view}
        fill={view === 'album'}
        nav={<BottomNav districtId={id} />}
        header={
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex min-w-0 items-center gap-gutter-sm">
              <button type="button" aria-label="Orqaga qaytish" onClick={() => navigate('/')} className="btn-round">
                <Icon name="arrow_back" className="text-title-lg" />
              </button>
              <div className="flex min-w-0 flex-col">
                <h1 className="line-clamp-2 font-headline text-[19px] font-semibold leading-6">{district.name}</h1>
                <p className="truncate text-body-sm text-light-on-surface-variant">Tuman foto galereyasi</p>
              </div>
            </div>
            <AdminChip onLabel="Admin: Faol" />
          </div>
        }
      >
        <div
          role="group"
          aria-label="Ko'rinish"
          className="grid shrink-0 grid-cols-2 rounded-full bg-light-surface-container p-1"
        >
          {(
            [
              ['album', 'Albom'],
              ['grid', "Ro'yxat"],
            ] as [GalleryView, string][]
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => {
                chooseGalleryView(admin, v)
                redraw((n) => n + 1)
              }}
              className={`rounded-full py-2 font-label text-label-lg transition-colors duration-state-change ${
                view === v ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface-variant'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {view === 'album' && <Album key={id} district={district} photos={photos} />}
        {view === 'grid' && (
          <>
            <section
              aria-label="Arxiv sig'imi"
              className="flex flex-col gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Tuman limiti (maks. {MAX_PHOTOS} ta)
                  </span>
                  <p className="text-body-md">
                    {left > 0 ? `${left} ta bo'sh o'rin mavjud` : "Barcha o'rinlar to'lgan"}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1 font-mono text-mono-sm tabular-nums text-light-primary">
                  {pad2(photos.length)} / {MAX_PHOTOS} rasm
                </span>
              </div>
              <CapacityBar count={photos.length} max={MAX_PHOTOS} />
              {admin && (
                <button
                  type="button"
                  disabled={left <= 0}
                  onClick={() => setSheet({ kind: 'add' })}
                  className="btn btn-secondary"
                >
                  <Icon name="add_a_photo" className="text-title-lg" />
                  {left > 0 ? "Yangi rasm qo'shish" : `Limit to'ldi (${MAX_PHOTOS}/${MAX_PHOTOS})`}
                </button>
              )}
            </section>

            {district.about && (
              <section className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-md">Tuman haqida</h2>
                <p className="whitespace-pre-line text-pretty break-words text-body-md text-light-on-surface-variant">
                  {district.about}
                </p>
              </section>
            )}

            <section aria-label="Tuman suratlari" className="flex flex-col gap-gutter-lg">
              <div className="no-scrollbar -mx-page-margin flex items-center gap-gutter-sm overflow-x-auto px-page-margin">
                {(['all', ...CATEGORIES] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={cat === c}
                    onClick={() => setCat(c)}
                    className={`chip ${cat === c ? 'chip-on' : 'chip-off'}`}
                  >
                    {c === 'all' ? 'Barchasi' : c}
                  </button>
                ))}
              </div>

              {shown.length === 0 ? (
                <Empty
                  icon="add_a_photo"
                  title={photos.length === 0 ? "Bu tumanda hali rasm yo'q" : "Bu bo'limda rasm yo'q"}
                  text={
                    admin ? "Rasmni yuqoridagi tugma orqali qo'shing." : "Rasm qo'shish uchun admin rejimini yoqing."
                  }
                />
              ) : (
                <div className="grid grid-cols-2 items-stretch gap-gutter-md">
                  {shown.map((p) => (
                    <article
                      key={p.id}
                      className="flex h-full flex-col gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-sm"
                    >
                      <Link
                        to={`/tuman/${id}/rasm/${p.id}`}
                        draggable={false}
                        className="flex flex-col gap-gutter-sm rounded"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded bg-light-surface-container-high">
                          <PhotoImg photo={p} className="h-full w-full object-cover" />
                          {p.place && (
                            <span className="absolute bottom-1 left-1 max-w-[calc(100%-8px)] truncate rounded-full bg-light-scrim/70 px-2 py-0.5 font-label text-label-sm text-white">
                              Namuna: {p.place}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col gap-gutter-xs">
                          <h3 className="break-words font-title text-title-md">{p.title}</h3>
                          <p className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                            {p.year && `${p.year}-yil · `}
                            {p.cat}
                          </p>
                        </div>
                      </Link>
                      {admin && (
                        <footer className="mt-auto flex items-center justify-between gap-gutter-xs border-t border-light-outline-variant pt-gutter-sm">
                          <button
                            type="button"
                            onClick={() => setSheet({ kind: 'edit', photo: p })}
                            className="inline-flex h-9 items-center gap-1 rounded-full bg-light-surface-container px-2.5 font-label text-label-sm text-light-primary hover:bg-light-surface-container-high"
                          >
                            <Icon name="swap_horiz" className="text-[16px]" />
                            Almashtir
                          </button>
                          <button
                            type="button"
                            aria-label={`Rasmni o'chirish: ${p.title}`}
                            onClick={() => setSheet({ kind: 'delete', photo: p })}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-light-error-container text-light-on-error-container hover:bg-light-error hover:text-light-on-error"
                          >
                            <Icon name="delete" className="text-[16px]" />
                          </button>
                        </footer>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </Screen>

      {(sheet?.kind === 'add' || sheet?.kind === 'edit') && (
        <PhotoForm
          districtId={id}
          photo={sheet.kind === 'edit' ? sheet.photo : undefined}
          onClose={() => setSheet(null)}
          onSaved={() => {
            notify(sheet.kind === 'edit' ? "O'zgarishlar saqlandi" : "Rasm arxivga qo'shildi")
            setSheet(null)
            if (sheet.kind === 'add') setCat('all')
          }}
        />
      )}
      {sheet?.kind === 'delete' && (
        <DeleteSheet
          photo={sheet.photo}
          districtName={district.name}
          onClose={() => setSheet(null)}
          onDeleted={(addNew) => setSheet(addNew ? { kind: 'add' } : null)}
        />
      )}
    </>
  )
}
