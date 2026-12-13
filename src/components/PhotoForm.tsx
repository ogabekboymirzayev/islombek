import { useState, type ChangeEvent, type FormEvent } from 'react'
import { MAX_PHOTOS } from '../data/districts'
import { DistrictFullError } from '../lib/db'
import { BadImageError, prepareImage } from '../lib/image'
import { isValidYear, pad2 } from '../lib/text'
import { useStore } from '../store'
import { CATEGORIES, type Category, type Photo } from '../types'
import { Icon, PhotoImg, Sheet, SheetHeader, useBlobUrl } from './ui'

const BAD_IMAGE = "Bu faylni ochib bo'lmadi. JPG yoki PNG rasm tanlang."

interface Props {
  /** Tahrirlanayotgan rasm. Berilmasa, yangi rasm qo'shiladi. */
  photo?: Photo
  districtId?: string
  file?: File
  onClose: () => void
  onSaved: (districtId: string) => void
}

export function PhotoForm({ photo, districtId, file, onClose, onSaved }: Props) {
  const { districts, byDistrict, add, update } = useStore()
  const hasRoom = (id: string) => byDistrict(id).length < MAX_PHOTOS
  const [district, setDistrict] = useState(
    photo?.districtId ?? districtId ?? districts.find((d) => hasRoom(d.id))?.id ?? '',
  )
  const [picked, setPicked] = useState<Blob | undefined>(file)
  const [title, setTitle] = useState(photo?.title ?? '')
  const [year, setYear] = useState(photo?.year ?? String(new Date().getFullYear()))
  const [cat, setCat] = useState<Category>(photo?.cat ?? 'Zamonaviy')
  const [desc, setDesc] = useState(photo?.desc ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const preview = useBlobUrl(picked)

  const heading = photo ? 'Rasmni almashtirish' : "Yangi rasm qo'shish"
  const full = !photo && !saving && (!district || !hasRoom(district))
  const close = () => {
    if (!saving) onClose()
  }

  function pick(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setError('')
    setPicked(f)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (saving) return
    if (!photo && !picked) return setError('Avval rasm tanlang.')
    if (!title.trim()) return setError('Rasm nomini yozing.')
    if (!isValidYear(year))
      return setError(`Yil 1800 va ${new Date().getFullYear()} orasida bo'lsin yoki bo'sh qoldiring.`)
    setError('')
    setSaving(true)
    const fields = { title: title.trim(), year, cat, desc: desc.trim() }
    try {
      const images = picked && (await prepareImage(picked))
      if (!photo) {
        await add({ districtId: district, ...fields, ...images! })
      } else if (images) {
        // Yangi rasm namunaning o'rnini oladi, shuning uchun namuna muallifi va joyi qolmaydi.
        const { file: _file, place: _place, credit: _credit, ...rest } = photo
        await update({ ...rest, ...fields, ...images })
      } else {
        await update({ ...photo, ...fields })
      }
      onSaved(district)
    } catch (err) {
      setSaving(false)
      if (err instanceof DistrictFullError) setError(`Bu tumanda ${MAX_PHOTOS} ta rasm bor. Boshqa tuman tanlang.`)
      else if (err instanceof BadImageError) setError(BAD_IMAGE)
      else if (err instanceof DOMException && err.name === 'QuotaExceededError')
        setError("Telefonda joy yetmadi. Biroz joy bo'shating va qayta urinib ko'ring.")
      else setError("Saqlab bo'lmadi. Qayta urinib ko'ring.")
    }
  }

  return (
    <Sheet title={heading} onClose={close}>
      <SheetHeader title={heading} onClose={close} />
      <form onSubmit={submit} noValidate className="flex flex-col gap-gutter-md">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-low">
          {preview ? (
            <img
              src={preview}
              alt="Tanlangan rasm"
              onError={() => {
                setPicked(undefined)
                setError(BAD_IMAGE)
              }}
              className="h-full w-full object-contain"
            />
          ) : photo ? (
            <PhotoImg photo={photo} full className="h-full w-full object-contain" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-gutter-xs text-light-on-surface-variant">
              <Icon name="image" className="text-headline-lg text-light-primary" />
              <span className="text-body-sm">Rasm tanlanmagan</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-gutter-sm">
          <label className="btn btn-outline relative cursor-pointer !px-3 !py-2.5">
            <Icon name="photo_library" className="text-title-lg" />
            Galereyadan
            <input type="file" accept="image/*" className="sr-only" onChange={pick} />
          </label>
          <label className="btn btn-outline relative cursor-pointer !px-3 !py-2.5">
            <Icon name="photo_camera" className="text-title-lg" />
            Kamera
            <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pick} />
          </label>
        </div>
        {photo && (
          <p className="text-body-sm text-light-on-surface-variant">
            Yangi rasm tanlang yoki rasmni qoldirib, faqat ma'lumotlarini o'zgartiring.
          </p>
        )}

        {!photo && !districtId && (
          <label className="flex flex-col gap-gutter-xs font-label text-label-lg">
            Tuman (maks. {MAX_PHOTOS} rasm)
            <select value={district} onChange={(e) => setDistrict(e.target.value)} className="field">
              {districts.map((d) => (
                <option key={d.id} value={d.id} disabled={!hasRoom(d.id)}>
                  {d.name} ({pad2(byDistrict(d.id).length)}/{MAX_PHOTOS})
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="flex flex-col gap-gutter-xs font-label text-label-lg">
          Rasm nomi
          <input
            value={title}
            maxLength={80}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Masalan: Chinorli eski ko'cha"
            className="field"
          />
        </label>
        <div className="grid grid-cols-2 gap-gutter-sm">
          <label className="flex flex-col gap-gutter-xs font-label text-label-lg">
            Yil
            <input
              value={year}
              inputMode="numeric"
              maxLength={4}
              onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))}
              placeholder="Noma'lum"
              className="field"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs font-label text-label-lg">
            Bo'lim
            <select value={cat} onChange={(e) => setCat(e.target.value as Category)} className="field">
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="flex flex-col gap-gutter-xs font-label text-label-lg">
          Tavsif (ixtiyoriy)
          <textarea
            value={desc}
            rows={3}
            maxLength={1000}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Joy tarixi, manzili yoki rasm haqida ma'lumot"
            className="field resize-none"
          />
        </label>

        {(error || full) && (
          <p
            role="alert"
            className="flex items-center gap-gutter-sm rounded bg-light-error-container px-3 py-2 text-body-md text-light-on-error-container"
          >
            <Icon name="error" className="text-title-lg" />
            {error || `Joy qolmagan: ${MAX_PHOTOS} ta rasm yuklangan.`}
          </p>
        )}
        <button type="submit" disabled={saving || full} className={`btn ${photo ? 'btn-primary' : 'btn-secondary'}`}>
          {!photo && <Icon name="upload_file" className="text-title-lg" />}
          {saving ? 'Saqlanmoqda...' : photo ? 'Saqlash' : "Arxivga qo'shish"}
        </button>
      </form>
    </Sheet>
  )
}
