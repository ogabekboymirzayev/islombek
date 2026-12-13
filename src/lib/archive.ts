import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from 'fflate'
import { DISTRICTS, MAX_PHOTOS } from '../data/districts'
import seed from '../data/seed.json'
import { CATEGORIES, type Credit, type DistrictInfo, type Photo } from '../types'
import { isValidYear } from './text'

export class BadArchiveError extends Error {}

const APP = 'andijon-atlasi'
const VERSION = 1

type ManifestPhoto = Omit<Photo, 'image' | 'thumb'> & { hasImage: boolean }

const bytes = async (b: Blob) => new Uint8Array(await b.arrayBuffer())

/** Barcha rasm va matnlarni bitta .zip faylga yig'adi. Namuna rasmlar ilovaning o'zida bor, ular faqat nomi bilan yoziladi. */
export async function packArchive(photos: Photo[], districts: DistrictInfo[]): Promise<Uint8Array<ArrayBuffer>> {
  const files: Zippable = {}
  const list: ManifestPhoto[] = []
  for (const { image, thumb, ...meta } of photos) {
    list.push({ ...meta, hasImage: !!image })
    if (image && thumb) {
      files[`rasmlar/${meta.id}.jpg`] = await bytes(image)
      files[`kichik/${meta.id}.jpg`] = await bytes(thumb)
    }
  }
  files['arxiv.json'] = strToU8(JSON.stringify({ app: APP, version: VERSION, photos: list, districts }, null, 2))
  return zipSync(files, { level: 0 }) as Uint8Array<ArrayBuffer>
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function text(v: unknown, max: number, required = false): string {
  if (typeof v !== 'string' || v.length > max || (required && !v.trim())) throw new BadArchiveError()
  return v
}

function jpeg(data: Uint8Array | undefined): Blob {
  if (!data || data[0] !== 0xff || data[1] !== 0xd8) throw new BadArchiveError()
  return new Blob([data as Uint8Array<ArrayBuffer>], { type: 'image/jpeg' })
}

/** Faylni to'liq tekshiradi. Biror joyi noto'g'ri bo'lsa BadArchiveError beradi va hech narsa o'zgarmaydi. */
export function unpackArchive(data: Uint8Array): { photos: Photo[]; districts: DistrictInfo[] } {
  try {
    const files = unzipSync(data)
    const manifest: unknown = JSON.parse(strFromU8(files['arxiv.json']))
    if (!isObj(manifest) || manifest.app !== APP || manifest.version !== VERSION) throw new BadArchiveError()
    if (!Array.isArray(manifest.photos) || !Array.isArray(manifest.districts)) throw new BadArchiveError()

    const known = new Set(DISTRICTS.map((d) => d.id))
    const samples = new Map((seed as { file: string; credit: Credit; place?: string }[]).map((s) => [s.file, s]))
    const count = new Map<string, number>()
    const ids = new Set<string>()

    const photos = manifest.photos.map((p: unknown): Photo => {
      if (!isObj(p)) throw new BadArchiveError()
      const id = text(p.id, 80, true)
      const districtId = text(p.districtId, 40, true)
      const n = (count.get(districtId) ?? 0) + 1
      count.set(districtId, n)
      const cat = CATEGORIES.find((c) => c === p.cat)
      const year = text(p.year, 4)
      const uploadedAt = text(p.uploadedAt, 10, true)
      if (ids.has(id) || !known.has(districtId) || n > MAX_PHOTOS || !cat || !isValidYear(year)) throw new BadArchiveError()
      if (!/^\d{4}-\d{2}-\d{2}$/.test(uploadedAt) || typeof p.order !== 'number') throw new BadArchiveError()
      ids.add(id)
      const photo: Photo = {
        id, districtId, cat, year, uploadedAt,
        order: p.order,
        title: text(p.title, 120, true),
        desc: text(p.desc, 2000),
      }
      if (p.hasImage) {
        photo.image = jpeg(files[`rasmlar/${id}.jpg`])
        photo.thumb = jpeg(files[`kichik/${id}.jpg`])
        return photo
      }
      // Muallif ma'lumoti fayldan emas, ilovaning o'zidan olinadi.
      const sample = samples.get(text(p.file, 80, true))
      if (!sample) throw new BadArchiveError()
      return { ...photo, file: sample.file, credit: sample.credit, ...(sample.place ? { place: sample.place } : {}) }
    })

    const districts = manifest.districts.map((d: unknown): DistrictInfo => {
      if (!isObj(d) || !known.has(text(d.id, 40, true))) throw new BadArchiveError()
      return { id: d.id as string, subtitle: text(d.subtitle, 120), about: text(d.about, 2000) }
    })
    return { photos, districts }
  } catch {
    throw new BadArchiveError()
  }
}
