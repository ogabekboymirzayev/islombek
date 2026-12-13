import 'fake-indexeddb/auto'
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { beforeAll, describe, expect, it } from 'vitest'
import { DISTRICTS, MAX_PHOTOS } from '../data/districts'
import { BadArchiveError, packArchive, unpackArchive } from './archive'
import { addPhoto, deletePhoto, DistrictFullError, loadAll, replaceAll, seedPhotos } from './db'
import { isValidYear, normalize } from './text'

const jpeg = (fill: number) => new Blob([new Uint8Array([0xff, 0xd8, fill, fill])], { type: 'image/jpeg' })
const mine = { districtId: 'ulugnor', title: 'Sinov', cat: 'Tabiat', year: '2026', desc: "O'zim yozdim" } as const

function edit(zip: Uint8Array, change: (m: any) => void) {
  const files = unzipSync(zip)
  const manifest = JSON.parse(strFromU8(files['arxiv.json']))
  change(manifest)
  files['arxiv.json'] = strToU8(JSON.stringify(manifest))
  return zipSync(files)
}

describe('namuna rasmlar', () => {
  it("har bir tumanda kamida bitta, ko'pi bilan 10 ta rasm bor va muallifi ko'rsatilgan", () => {
    const seed = seedPhotos()
    for (const d of DISTRICTS) {
      const n = seed.filter((p) => p.districtId === d.id).length
      expect(n, d.name).toBeGreaterThan(0)
      expect(n, d.name).toBeLessThanOrEqual(MAX_PHOTOS)
    }
    expect(seed.every((p) => p.credit?.author && p.credit.license && p.credit.source && isValidYear(p.year))).toBe(true)
  })
})

describe('baza', () => {
  it("yangi rasm ro'yxat boshiga tushadi va 10 tadan ortig'i qabul qilinmaydi", async () => {
    const before = (await loadAll()).photos.filter((p) => p.districtId === 'ulugnor').length
    for (let i = before; i < MAX_PHOTOS; i++) await addPhoto({ ...mine, title: `Sinov ${i}` })
    const list = (await loadAll()).photos.filter((p) => p.districtId === 'ulugnor')
    expect(list).toHaveLength(MAX_PHOTOS)
    expect(list[0].title).toBe(`Sinov ${MAX_PHOTOS - 1}`)
    await expect(addPhoto(mine)).rejects.toBeInstanceOf(DistrictFullError)
    await deletePhoto(list[0].id)
    expect((await addPhoto(mine)).title).toBe('Sinov')
  })
})

describe('arxiv fayli', () => {
  let zip: Uint8Array
  beforeAll(async () => {
    const own = { ...mine, id: 'p-1', order: -1, uploadedAt: '2026-12-13', image: jpeg(1), thumb: jpeg(2) }
    const { photos } = { photos: seedPhotos().filter((p) => p.districtId !== 'ulugnor') }
    zip = await packArchive([own, ...photos], [{ id: 'asaka', subtitle: 'Yangi izoh', about: 'Matn' }])
  })

  it("saqlab qayta ochganda rasm, matn va muallif o'zgarmaydi", async () => {
    const out = unpackArchive(zip)
    const own = out.photos.find((p) => p.id === 'p-1')!
    expect(own).toMatchObject(mine)
    expect([...new Uint8Array(await own.image!.arrayBuffer())]).toEqual([0xff, 0xd8, 1, 1])
    const sample = seedPhotos()[0]
    expect(out.photos.find((p) => p.id === sample.id)).toEqual(sample)
    expect(out.districts).toEqual([{ id: 'asaka', subtitle: 'Yangi izoh', about: 'Matn' }])

    await replaceAll(out.photos, out.districts)
    expect((await loadAll()).photos).toHaveLength(out.photos.length)
  })

  it.each<[string, (m: any) => void]>([
    ['boshqa ilova fayli', (m) => (m.app = 'boshqa')],
    ["noma'lum tuman", (m) => (m.photos[0].districtId = 'toshkent')],
    ["noto'g'ri bo'lim", (m) => (m.photos[0].cat = 'Boshqa')],
    ['takror id', (m) => (m.photos[1].id = m.photos[0].id)],
    ["yo'q namuna fayli", (m) => (m.photos[1].file = '../../x.jpg')],
    ['rasmsiz yozuv', (m) => (m.photos[0].id = 'p-2')],
    ["10 tadan ko'p rasm", (m) => m.photos.forEach((p: any) => (p.districtId = 'asaka'))],
  ])('%s rad etiladi', (_name, change) => {
    expect(() => unpackArchive(edit(zip, change))).toThrow(BadArchiveError)
  })

  it('zip bo\'lmagan fayl rad etiladi', () => {
    expect(() => unpackArchive(strToU8('salom'))).toThrow(BadArchiveError)
  })
})

describe('qidiruv', () => {
  it("turli tutuq belgilarini bir xil ko'radi", () => {
    for (const q of ["qo'rg'on", 'qoʻrgʻon', 'QO‘RG‘ON', 'qorgon', 'qo`rg`on']) {
      expect(normalize("Qo'rg'ontepa tumani")).toContain(normalize(q))
    }
  })
})
