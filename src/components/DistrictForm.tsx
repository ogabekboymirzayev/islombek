import { useState, type FormEvent } from 'react'
import { useStore } from '../store'
import type { District } from '../types'
import { Sheet, SheetHeader } from './ui'

export function DistrictForm({ district, onClose }: { district: District; onClose: () => void }) {
  const { saveDistrict, notify } = useStore()
  const [subtitle, setSubtitle] = useState(district.subtitle)
  const [about, setAbout] = useState(district.about)

  async function submit(e: FormEvent) {
    e.preventDefault()
    try {
      await saveDistrict({ id: district.id, subtitle: subtitle.trim(), about: about.trim() })
      notify("Tuman ma'lumoti saqlandi")
      onClose()
    } catch {
      notify("Saqlab bo'lmadi. Qayta urinib ko'ring.", true)
    }
  }

  return (
    <Sheet title={district.name} onClose={onClose}>
      <SheetHeader title={district.name} onClose={onClose} />
      <form onSubmit={submit} className="flex flex-col gap-gutter-md">
        <label className="flex flex-col gap-gutter-xs font-label text-label-lg">
          Qisqa izoh (bosh sahifada ko'rinadi)
          <input value={subtitle} maxLength={60} onChange={(e) => setSubtitle(e.target.value)} className="field" />
        </label>
        <label className="flex flex-col gap-gutter-xs font-label text-label-lg">
          Tuman haqida (galereyada ko'rinadi)
          <textarea
            value={about}
            rows={6}
            maxLength={2000}
            onChange={(e) => setAbout(e.target.value)}
            placeholder="Tuman tarixi, diqqatga sazovor joylari, aholisi..."
            className="field resize-none"
          />
        </label>
        <button type="submit" className="btn btn-primary">
          Saqlash
        </button>
      </form>
    </Sheet>
  )
}
