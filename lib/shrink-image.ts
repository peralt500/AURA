/**
 * Achica la foto en el navegador antes de subirla. Vercel rechaza envíos de más de 4.5 MB
 * y las fotos de teléfono suelen pasarse. Si el navegador no puede leerla, se manda igual.
 */
export async function shrinkImage(file: File, maxSide = 1800): Promise<File> {
  if (file.type === 'image/gif' || file.size < 1_000_000) return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.88))
    return blob ? new File([blob], 'foto.jpg', { type: 'image/jpeg' }) : file
  } catch {
    return file
  }
}
