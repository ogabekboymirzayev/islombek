export class BadImageError extends Error {}

const MAX_SIDE = 1920
const THUMB_SIDE = 480

function toJpeg(src: ImageBitmap, scale: number, quality: number): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(src.width * scale))
  canvas.height = Math.max(1, Math.round(src.height * scale))
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff' // shaffof PNG qora bo'lib qolmasligi uchun
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(src, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new BadImageError())), 'image/jpeg', quality),
  )
}

/** Telefon kamerasi surati ham sig'ishi uchun rasmni kichraytiradi va ro'yxat uchun kichik nusxa yasaydi. */
export async function prepareImage(file: Blob): Promise<{ image: Blob; thumb: Blob }> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new BadImageError()
  }
  try {
    const long = Math.max(bitmap.width, bitmap.height)
    const short = Math.min(bitmap.width, bitmap.height)
    const image = await toJpeg(bitmap, Math.min(1, MAX_SIDE / long), 0.85)
    const thumb = await toJpeg(bitmap, Math.min(1, THUMB_SIDE / short), 0.75)
    return { image, thumb }
  } finally {
    bitmap.close()
  }
}
