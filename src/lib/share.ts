import { Capacitor } from '@capacitor/core'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

const CHUNK = 3 * 512 * 1024 // 3 ga bo'linadi, shunda base64 bo'laklari to'g'ri ulanadi

function base64(part: Uint8Array): string {
  let s = ''
  for (let i = 0; i < part.length; i += 0x8000) s += String.fromCharCode(...part.subarray(i, i + 0x8000))
  return btoa(s)
}

/** Telefonda "Ulashish" oynasini ochadi, brauzerda faylni yuklab oladi. Bekor qilinsa false qaytaradi. */
export async function shareFile(name: string, data: Uint8Array<ArrayBuffer>): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    const url = URL.createObjectURL(new Blob([data], { type: 'application/zip' }))
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
    return true
  }
  const target = { path: name, directory: Directory.Cache }
  await Filesystem.writeFile({ ...target, data: base64(data.subarray(0, CHUNK)) })
  for (let i = CHUNK; i < data.length; i += CHUNK) {
    await Filesystem.appendFile({ ...target, data: base64(data.subarray(i, i + CHUNK)) })
  }
  const { uri } = await Filesystem.getUri(target)
  try {
    await Share.share({ title: name, files: [uri] })
    return true
  } catch (e) {
    if (e instanceof Error && /cancel/i.test(e.message)) return false
    throw e
  }
}
