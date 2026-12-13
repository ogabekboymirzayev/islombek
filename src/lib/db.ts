import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { MAX_PHOTOS } from '../data/districts'
import seed from '../data/seed.json'
import type { DistrictInfo, Photo } from '../types'
import { today } from './text'

interface Schema extends DBSchema {
  photos: { key: string; value: Photo; indexes: { district: string } }
  districts: { key: string; value: DistrictInfo }
}

export class DistrictFullError extends Error {}

let connection: Promise<IDBPDatabase<Schema>> | undefined

export const seedPhotos = (): Photo[] =>
  (seed as Omit<Photo, 'uploadedAt' | 'order'>[]).map((p, i) => ({ ...p, uploadedAt: today(), order: i }))

function db() {
  connection ??= openDB<Schema>('andijon-atlasi', 1, {
    // Namuna rasmlar faqat baza birinchi marta yaratilganda yoziladi,
    // shuning uchun o'chirilgan namuna qayta paydo bo'lmaydi.
    upgrade(database, _old, _new, tx) {
      database.createObjectStore('photos', { keyPath: 'id' }).createIndex('district', 'districtId')
      database.createObjectStore('districts', { keyPath: 'id' })
      for (const p of seedPhotos()) void tx.objectStore('photos').add(p)
    },
  })
  return connection
}

const byOrder = (a: Photo, b: Photo) => a.order - b.order

export async function loadAll() {
  const d = await db()
  const [photos, districts] = await Promise.all([d.getAll('photos'), d.getAll('districts')])
  return { photos: photos.sort(byOrder), districts }
}

/** Yangi rasmni tuman ro'yxatining boshiga qo'shadi. 10 ta limit shu yerda tekshiriladi. */
export async function addPhoto(photo: Omit<Photo, 'id' | 'order' | 'uploadedAt'>): Promise<Photo> {
  const tx = (await db()).transaction('photos', 'readwrite')
  const current = await tx.store.index('district').getAll(photo.districtId)
  if (current.length >= MAX_PHOTOS) {
    await tx.done
    throw new DistrictFullError()
  }
  const saved: Photo = {
    ...photo,
    id: `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    uploadedAt: today(),
    order: Math.min(0, ...current.map((p) => p.order)) - 1,
  }
  await Promise.all([tx.store.add(saved), tx.done])
  return saved
}

export async function putPhoto(photo: Photo) {
  await (await db()).put('photos', photo)
}

export async function deletePhoto(id: string) {
  await (await db()).delete('photos', id)
}

export async function putDistrict(info: DistrictInfo) {
  await (await db()).put('districts', info)
}

/** Butun arxivni almashtiradi. Bitta tranzaksiya: xato bo'lsa, eski arxiv joyida qoladi. */
export async function replaceAll(photos: Photo[], districts: DistrictInfo[]) {
  const tx = (await db()).transaction(['photos', 'districts'], 'readwrite')
  const ps = tx.objectStore('photos')
  const ds = tx.objectStore('districts')
  await Promise.all([ps.clear(), ds.clear(), ...photos.map((p) => ps.put(p)), ...districts.map((d) => ds.put(d)), tx.done])
}
