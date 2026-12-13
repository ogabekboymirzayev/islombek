import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { DISTRICTS } from './data/districts'
import * as db from './lib/db'
import type { District, DistrictInfo, Photo } from './types'

interface Toast {
  text: string
  error: boolean
}

interface Store {
  photos: Photo[]
  districts: District[]
  byDistrict: (id: string) => Photo[]
  admin: boolean
  setAdmin: (on: boolean) => void
  lastDistrict: string
  setLastDistrict: (id: string) => void
  add: (p: Parameters<typeof db.addPhoto>[0]) => Promise<void>
  update: (p: Photo) => Promise<void>
  remove: (id: string) => Promise<void>
  saveDistrict: (d: DistrictInfo) => Promise<void>
  restore: (photos: Photo[], districts: DistrictInfo[]) => Promise<void>
  toast: Toast | null
  notify: (text: string, error?: boolean) => void
}

const Ctx = createContext<Store | null>(null)

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider topilmadi')
  return s
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<{ photos: Photo[]; infos: DistrictInfo[] } | null>(null)
  const [failed, setFailed] = useState(false)
  const [admin, setAdminState] = useState(() => sessionStorage.getItem('admin') === '1')
  const [lastDistrict, setLast] = useState(() => {
    const saved = localStorage.getItem('lastDistrict')
    return DISTRICTS.some((d) => d.id === saved) ? saved! : 'asaka'
  })
  const [toast, setToast] = useState<Toast | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const reload = useCallback(async () => {
    const { photos, districts } = await db.loadAll()
    setData({ photos, infos: districts })
  }, [])

  useEffect(() => {
    reload().catch(() => setFailed(true))
  }, [reload])

  const notify = useCallback((text: string, error = false) => {
    clearTimeout(timer.current)
    setToast({ text, error })
    timer.current = setTimeout(() => setToast(null), error ? 5000 : 2800)
  }, [])

  const setAdmin = useCallback((on: boolean) => {
    sessionStorage.setItem('admin', on ? '1' : '0')
    setAdminState(on)
  }, [])

  const setLastDistrict = useCallback((id: string) => {
    localStorage.setItem('lastDistrict', id)
    setLast(id)
  }, [])

  const store = useMemo<Store | null>(() => {
    if (!data) return null
    const groups = new Map<string, Photo[]>()
    for (const p of data.photos) {
      const list = groups.get(p.districtId)
      if (list) list.push(p)
      else groups.set(p.districtId, [p])
    }
    const infos = new Map(data.infos.map((d) => [d.id, d]))
    const after = <A extends unknown[]>(fn: (...a: A) => Promise<unknown>) => async (...a: A) => {
      await fn(...a)
      await reload()
    }
    return {
      photos: data.photos,
      districts: DISTRICTS.map((d) => ({ about: '', ...d, ...infos.get(d.id) })),
      byDistrict: (id) => groups.get(id) ?? [],
      admin, setAdmin, lastDistrict, setLastDistrict, toast, notify,
      add: async (p) => {
        // Brauzer joy yetmaganda rasmlarni o'chirib yubormasligi uchun
        void navigator.storage?.persist?.()
        await after(db.addPhoto)(p)
      },
      update: after(db.putPhoto),
      remove: after(db.deletePhoto),
      saveDistrict: after(db.putDistrict),
      restore: after(db.replaceAll),
    }
  }, [data, admin, setAdmin, lastDistrict, setLastDistrict, toast, notify, reload])

  if (failed) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-gutter-md bg-light-surface p-section text-center">
        <span className="icon text-[40px] text-light-error">error</span>
        <p className="font-title text-title-lg">Arxivni ochib bo'lmadi</p>
        <p className="text-body-md text-light-on-surface-variant">
          Telefonda bo'sh joy borligini tekshiring va qayta urinib ko'ring. Brauzerda maxfiy (inkognito) oynani yoping.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => location.reload()}>
          Qayta urinish
        </button>
      </div>
    )
  }
  if (!store) return <div className="h-full bg-light-surface" />
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}
