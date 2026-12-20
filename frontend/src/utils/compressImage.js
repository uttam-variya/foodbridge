/**
 * Compress an image file using the Canvas API.
 *
 * @param {File} file           - The original image file
 * @param {object} [opts]
 * @param {number} [opts.maxWidth=800]   - Max width in pixels
 * @param {number} [opts.maxHeight=800]  - Max height in pixels
 * @param {number} [opts.quality=0.8]    - JPEG quality (0–1)
 * @returns {Promise<string>}  - Base64 data URL of the compressed image
 */
export default function compressImage(file, opts = {}) {
  const { maxWidth = 800, maxHeight = 800, quality = 0.8 } = opts

  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      const img = new Image()

      img.onload = () => {
        let { width, height } = img

        // Scale down if larger than max dimensions
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height)
          width = Math.round(width * ratio)
          height = Math.round(height * ratio)
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)

        const compressed = canvas.toDataURL('image/jpeg', quality)
        resolve(compressed)
      }

      img.onerror = () => reject(new Error('Failed to load image for compression'))
      img.src = e.target.result
    }

    reader.onerror = () => reject(new Error('Failed to read image file'))
    reader.readAsDataURL(file)
  })
}
