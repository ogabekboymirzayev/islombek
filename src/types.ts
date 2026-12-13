export const CATEGORIES = ['Tarixiy', 'Zamonaviy', 'Tabiat'] as const
export type Category = (typeof CATEGORIES)[number]

export interface Credit {
  author: string
  license: string
  licenseUrl: string
  source: string
}

export interface Photo {
  id: string
  districtId: string
  title: string
  cat: Category
  /** Bo'sh bo'lishi mumkin: yili noma'lum eski suratlar uchun. */
  year: string
  desc: string
  /** yyyy-mm-dd */
  uploadedAt: string
  /** Kichik qiymat ro'yxatda birinchi turadi. */
  order: number
  /** Namuna rasm: public/seed ichidagi fayl nomi. */
  file?: string
  /** Namuna boshqa joyda olingan bo'lsa, o'sha joy nomi. */
  place?: string
  credit?: Credit
  /** Foydalanuvchi yuklagan rasm. */
  image?: Blob
  thumb?: Blob
}

export interface DistrictInfo {
  id: string
  subtitle: string
  about: string
}

export interface District extends DistrictInfo {
  name: string
}
