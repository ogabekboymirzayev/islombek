import { useState, type ChangeEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { DeleteSheet } from '../components/DeleteSheet'
import { DistrictForm } from '../components/DistrictForm'
import { AdminChip, BottomNav } from '../components/Nav'
import { PhotoForm } from '../components/PhotoForm'
import { CapacityBar, Icon, PhotoImg, Screen, Sheet } from '../components/ui'
import { MAX_PHOTOS } from '../data/districts'
import { packArchive, unpackArchive } from '../lib/archive'
import { shareFile } from '../lib/share'
import { formatDate, today } from '../lib/text'
import { useStore } from '../store'
import type { DistrictInfo, Photo } from '../types'

type Open =
  | { kind: 'add'; file?: File }
  | { kind: 'edit' | 'delete'; photo: Photo }
  | { kind: 'district' }
  | { kind: 'restore'; photos: Photo[]; districts: DistrictInfo[] }
  | null

export function Admin() {
  const store = useStore()
  const { districts, photos: all, byDistrict, admin, lastDistrict, setLastDistrict, notify } = store
  const [sheet, setSheet] = useState<Open>(null)
  const [busy, setBusy] = useState(false)

  if (!admin) return <Navigate to="/" replace />

  const district = districts.find((d) => d.id === lastDistrict)!
  const photos = byDistrict(district.id)
  const left = MAX_PHOTOS - photos.length

  function drop(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) setSheet({ kind: 'add', file })
  }

  async function exportArchive() {
    setBusy(true)
    try {
      const infos = districts.map(({ id, subtitle, about }) => ({ id, subtitle, about }))
      const done = await shareFile(`andijon-atlasi-${today()}.zip`, await packArchive(all, infos))
      if (done) notify('Arxiv fayli tayyor')
    } catch {
      notify("Arxiv faylini tayyorlab bo'lmadi. Qayta urinib ko'ring.", true)
    } finally {
      setBusy(false)
    }
  }

  async function openArchive(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      setSheet({ kind: 'restore', ...unpackArchive(new Uint8Array(await file.arrayBuffer())) })
    } catch {
      notify("Bu fayl Andijon atlasi arxivi emas yoki buzilgan. Hech narsa o'zgarmadi.", true)
    } finally {
      setBusy(false)
    }
  }

  async function restore(data: { photos: Photo[]; districts: DistrictInfo[] }) {
    setBusy(true)
    try {
      await store.restore(data.photos, data.districts)
      setSheet(null)
      notify(`Arxiv ochildi: ${data.photos.length} ta rasm`)
    } catch {
      notify("Arxivni ochib bo'lmadi. Avvalgi rasmlar joyida qoldi.", true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Screen
        nav={<BottomNav districtId={district.id} />}
        header={
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-display text-display-lg-mobile">Boshqaruv</h1>
              <p className="text-body-sm text-light-on-surface-variant">Admin fotoarxiv paneli</p>
            </div>
            <AdminChip onLabel="Admin: Faol" />
          </div>
        }
      >
        <section
          aria-label="Tuman tanlash va sig'im"
          className="flex flex-col gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md"
        >
          <label className="flex flex-col gap-gutter-xs font-label text-label-sm text-light-on-surface-variant">
            Tuman bo'yicha boshqaruv
            <select
              value={district.id}
              onChange={(e) => setLastDistrict(e.target.value)}
              className="field !bg-light-surface-container-lowest"
            >
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="text-body-sm text-light-on-surface-variant">Tuman kvotasi</span>
            <span className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-0.5 font-mono text-mono-sm tabular-nums text-light-primary">
              {photos.length} / {MAX_PHOTOS} band
            </span>
          </div>
          <CapacityBar count={photos.length} max={MAX_PHOTOS} />
          <button type="button" onClick={() => setSheet({ kind: 'district' })} className="btn btn-outline !py-2.5">
            <Icon name="edit" className="text-title-lg" />
            Tuman ma'lumotini tahrirlash
          </button>
        </section>

        {left > 0 ? (
          <label className="relative flex w-full cursor-pointer flex-col items-center justify-center gap-gutter-xs rounded-md border border-dashed border-light-outline bg-light-surface-container-low p-gutter-lg text-center transition-colors duration-state-change hover:bg-light-surface-container">
            <Icon name="upload_file" className="text-headline-md text-light-primary" />
            <span className="font-title text-title-md">Yangi rasm yuklash — JPG yoki PNG</span>
            <span className="text-body-sm text-light-on-surface-variant">
              Katta rasm avtomatik kichraytiriladi · {left} ta bo'sh o'rin qoldi
            </span>
            <input type="file" accept="image/*" className="sr-only" onChange={drop} />
          </label>
        ) : (
          <p className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-lg text-center text-body-md text-light-on-surface-variant">
            Bu tumanda barcha {MAX_PHOTOS} ta o'rin band. Yangi rasm uchun birortasini almashtiring yoki o'chiring.
          </p>
        )}

        <section aria-label="Yuklangan suratlar ro'yxati" className="flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md">Arxivdagi suratlar</h2>
            <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">{MAX_PHOTOS} o'rin</span>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            {photos.map((p) => (
              <article
                key={p.id}
                className="flex items-center gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-sm"
              >
                <Link
                  to={`/tuman/${district.id}/rasm/${p.id}`}
                  draggable={false}
                  className="flex min-w-0 flex-1 items-center gap-gutter-md rounded"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded bg-light-surface-container-high">
                    <PhotoImg photo={p} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex min-w-0 flex-col gap-gutter-xs">
                    <h3 className="truncate font-title text-title-md">{p.title}</h3>
                    <p className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                      {formatDate(p.uploadedAt)}
                    </p>
                  </div>
                </Link>
                <div className="flex shrink-0 items-center gap-gutter-xs">
                  <button
                    type="button"
                    aria-label={`Rasmni almashtirish: ${p.title}`}
                    onClick={() => setSheet({ kind: 'edit', photo: p })}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-light-surface-container text-light-primary hover:bg-light-surface-container-high"
                  >
                    <Icon name="swap_horiz" className="text-title-lg" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Rasmni o'chirish: ${p.title}`}
                    onClick={() => setSheet({ kind: 'delete', photo: p })}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-light-error-container text-light-on-error-container hover:bg-light-error hover:text-light-on-error"
                  >
                    <Icon name="delete" className="text-title-lg" />
                  </button>
                </div>
              </article>
            ))}
            {left > 0 && (
              <button
                type="button"
                onClick={() => setSheet({ kind: 'add' })}
                className="flex items-center gap-gutter-md rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-low p-gutter-sm text-left hover:bg-light-surface-container"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded bg-light-surface-container text-light-primary">
                  <Icon name="add_a_photo" className="text-title-lg" />
                </span>
                <span className="flex min-w-0 flex-col gap-gutter-xs">
                  <span className="font-title text-title-md text-light-primary">Bo'sh joy — rasm yuklang</span>
                  <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                    {photos.length + 1} / {MAX_PHOTOS} o'rin
                  </span>
                </span>
              </button>
            )}
          </div>
        </section>

        <section aria-label="Arxiv fayli" className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md">Arxiv fayli</h2>
            <p className="text-pretty text-body-sm text-light-on-surface-variant">
              Barcha tumanlarning rasm va matnlari bitta faylga yig'iladi. Uni Telegram orqali yuborib, boshqa telefonda
              ochish yoki zaxira nusxa sifatida saqlash mumkin.
            </p>
          </div>
          <button type="button" disabled={busy} onClick={exportArchive} className="btn btn-primary">
            <Icon name="ios_share" className="text-title-lg" />
            {busy ? 'Kutib turing...' : 'Arxivni ulashish'}
          </button>
          <label className={`btn btn-outline relative cursor-pointer ${busy ? 'pointer-events-none opacity-60' : ''}`}>
            <Icon name="archive" className="text-title-lg" />
            Arxiv faylini ochish
            <input
              type="file"
              accept=".zip,application/zip,application/x-zip-compressed"
              disabled={busy}
              className="sr-only"
              onChange={openArchive}
            />
          </label>
        </section>
      </Screen>

      {(sheet?.kind === 'add' || sheet?.kind === 'edit') && (
        <PhotoForm
          districtId={district.id}
          photo={sheet.kind === 'edit' ? sheet.photo : undefined}
          file={sheet.kind === 'add' ? sheet.file : undefined}
          onClose={() => setSheet(null)}
          onSaved={() => {
            notify(sheet.kind === 'edit' ? "O'zgarishlar saqlandi" : "Rasm arxivga qo'shildi")
            setSheet(null)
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
      {sheet?.kind === 'district' && <DistrictForm district={district} onClose={() => setSheet(null)} />}
      {sheet?.kind === 'restore' && (
        <Sheet title="Arxiv almashtirilsinmi?" onClose={() => !busy && setSheet(null)}>
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md">Arxiv almashtirilsinmi?</h2>
              <p className="text-pretty text-body-md text-light-on-surface-variant">
                Fayldagi {sheet.photos.length} ta rasm ochiladi. Bu telefondagi hozirgi {all.length} ta rasm o'chib ketadi.
                Kerak bo'lsa, avval "Arxivni ulashish" orqali nusxasini saqlab oling.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <button type="button" disabled={busy} onClick={() => restore(sheet)} className="btn btn-primary">
                {busy ? 'Ochilmoqda...' : 'Almashtirish'}
              </button>
              <button type="button" disabled={busy} onClick={() => setSheet(null)} className="btn btn-quiet">
                Bekor qilish
              </button>
            </div>
          </div>
        </Sheet>
      )}
    </>
  )
}
