import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { PhotoForm } from './PhotoForm'
import { Icon, Sheet } from './ui'

function Item({ icon, label, active = false, onClick }: { icon: string; label: string; active?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-gutter-xs rounded-md py-1.5 transition-colors duration-state-change ${
        active ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-primary'
      }`}
    >
      <Icon name={icon} fill={active} className="text-[22px]" />
      <span className="font-label text-label-sm">{label}</span>
    </button>
  )
}

/** `districtId` berilsa, "Yuklash" shu tumanga yuklaydi; berilmasa formada tuman tanlanadi. */
export function BottomNav({ districtId }: { districtId?: string }) {
  const { admin, setAdmin, lastDistrict, notify } = useStore()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [sheet, setSheet] = useState<'ask' | 'form' | null>(null)
  const inGallery = pathname.startsWith('/tuman/')
  const go = (to: string) => {
    if (to !== pathname) navigate(to)
  }

  return (
    <>
      <nav
        aria-label="Asosiy menyu"
        className="safe-bottom z-30 shrink-0 border-t border-light-outline-variant bg-light-surface-container-lowest px-page-margin pt-gutter-sm"
      >
        <div className={`grid gap-gutter-sm ${admin ? 'grid-cols-4' : 'grid-cols-3'}`}>
          <Item icon="photo_library" label="Tumanlar" active={pathname === '/'} onClick={() => go('/')} />
          <Item icon="add_a_photo" label="Yuklash" onClick={() => setSheet(admin ? 'form' : 'ask')} />
          {admin && (
            <Item
              icon="admin_panel_settings"
              label="Boshqaruv"
              active={pathname === '/boshqaruv'}
              onClick={() => go('/boshqaruv')}
            />
          )}
          <Item
            icon="collections"
            label="Galereya"
            active={inGallery}
            onClick={() => {
              if (!inGallery) go(`/tuman/${lastDistrict}`)
            }}
          />
        </div>
      </nav>

      {sheet === 'ask' && (
        <Sheet title="Admin rejimi yoqilsinmi?" onClose={() => setSheet(null)}>
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md">Admin rejimi yoqilsinmi?</h2>
              <p className="text-pretty text-body-md text-light-on-surface-variant">
                Rasm yuklash, almashtirish va o'chirish admin rejimida ishlaydi. Uni istalgan payt o'chirib qo'yishingiz
                mumkin.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setAdmin(true)
                  setSheet('form')
                }}
              >
                Yoqish va davom etish
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => setSheet(null)}>
                Bekor qilish
              </button>
            </div>
          </div>
        </Sheet>
      )}
      {sheet === 'form' && (
        <PhotoForm
          districtId={districtId}
          onClose={() => setSheet(null)}
          onSaved={(id) => {
            setSheet(null)
            notify("Rasm arxivga qo'shildi")
            if (pathname === '/') go(`/tuman/${id}`)
          }}
        />
      )}
    </>
  )
}

export function AdminChip({ onLabel }: { onLabel: string }) {
  const { admin, setAdmin } = useStore()
  return (
    <button
      type="button"
      aria-pressed={admin}
      onClick={() => setAdmin(!admin)}
      className={`chip !px-3 ${
        admin
          ? 'border-light-secondary bg-light-secondary text-light-on-secondary'
          : 'border-light-outline-variant bg-light-surface-container text-light-primary hover:bg-light-surface-container-high'
      }`}
    >
      <Icon name="admin_panel_settings" className="text-[16px]" />
      {admin ? onLabel : 'Admin rejimi'}
    </button>
  )
}
