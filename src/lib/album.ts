/** Har tuman albomi qaysi varaqda ochiq qolgani. Bosh sahifaga qaytilganda albomlar yopiladi. */
export const albumPage = new Map<string, string>()

export type GalleryView = 'album' | 'grid'

let choice: { admin: boolean; view: GalleryView } | null = null

/** Odatda oddiy foydalanuvchiga albom, adminga boshqarish qulay bo'lgan ro'yxat ochiladi. */
export function galleryView(admin: boolean): GalleryView {
  return choice?.admin === admin ? choice.view : admin ? 'grid' : 'album'
}

export function chooseGalleryView(admin: boolean, view: GalleryView) {
  choice = { admin, view }
}
