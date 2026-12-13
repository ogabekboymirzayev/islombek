import { useState } from 'react'
import { formatDate } from '../lib/text'
import { useStore } from '../store'
import type { Photo } from '../types'
import { PhotoImg, Sheet } from './ui'

interface Props {
  photo: Photo
  districtName: string
  onClose: () => void
  /** `addNew` rost bo'lsa, foydalanuvchi o'rniga yangi rasm yuklamoqchi. */
  onDeleted: (addNew: boolean) => void
}

export function DeleteSheet({ photo, districtName, onClose, onDeleted }: Props) {
  const { remove, notify } = useStore()
  const [busy, setBusy] = useState(false)

  async function run(addNew: boolean) {
    setBusy(true)
    try {
      await remove(photo.id)
      notify("Rasm o'chirildi")
      onDeleted(addNew)
    } catch {
      setBusy(false)
      notify("O'chirib bo'lmadi. Qayta urinib ko'ring.", true)
    }
  }

  return (
    <Sheet title="Rasm o'chirilsinmi?" onClose={onClose}>
      <div className="flex flex-col gap-gutter-lg">
        <div className="mx-auto h-1 w-10 rounded-full bg-light-outline-variant" />
        <div className="flex items-center gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-sm">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded">
            <PhotoImg photo={photo} className="h-full w-full object-cover" />
          </div>
          <div className="flex min-w-0 flex-col gap-gutter-xs">
            <span className="truncate font-title text-title-md">{photo.title}</span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              {districtName} · {formatDate(photo.uploadedAt)}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md">Rasm o'chirilsinmi?</h2>
          <p className="text-pretty text-body-md text-light-on-surface-variant">
            O'chirilgan rasm o'rniga yangisini yuklashingiz mumkin.
          </p>
        </div>
        <div className="flex flex-col gap-gutter-sm">
          <button type="button" disabled={busy} onClick={() => run(true)} className="btn btn-primary">
            O'chirish va yangisini yuklash
          </button>
          <button type="button" disabled={busy} onClick={() => run(false)} className="btn btn-danger">
            Faqat o'chirish
          </button>
          <button type="button" disabled={busy} onClick={onClose} className="btn btn-quiet">
            Bekor qilish
          </button>
        </div>
      </div>
    </Sheet>
  )
}
