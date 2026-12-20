/**
 * Compresses the hero image for faster page loads.
 *
 * Usage:
 *   cd frontend
 *   npm install sharp --save-dev
 *   node compress-hero.js
 *
 * This will create optimized versions of the hero image:
 *   - public/hero-food-donation.webp  (WebP, ~60-80% smaller)
 *   - public/hero-food-donation.jpg   (JPEG, ~60-70% smaller)
 *   - public/hero-food-donation-mobile.webp (Mobile-optimized WebP)
 */

const sharp = require('sharp')
const path = require('path')
const fs = require('fs')

const INPUT = path.join(__dirname, 'public', 'WhatsApp Image 2026-08-30 at 12.39.05 PM.jpeg')
const OUTPUT_DIR = path.join(__dirname, 'public')

async function compress() {
  if (!fs.existsSync(INPUT)) {
    console.error('❌ Input image not found:', INPUT)
    process.exit(1)
  }

  const inputStats = fs.statSync(INPUT)
  console.log(`📸 Original: ${(inputStats.size / 1024 / 1024).toFixed(2)} MB`)

  // Desktop WebP (1200px wide, quality 80)
  const webpDesktop = path.join(OUTPUT_DIR, 'hero-food-donation.webp')
  await sharp(INPUT)
    .resize(1200, null, { withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(webpDesktop)
  const webpDesktopStats = fs.statSync(webpDesktop)
  console.log(`✅ Desktop WebP: ${(webpDesktopStats.size / 1024).toFixed(0)} KB`)

  // Desktop JPEG (1200px wide, quality 82)
  const jpgDesktop = path.join(OUTPUT_DIR, 'hero-food-donation.jpg')
  await sharp(INPUT)
    .resize(1200, null, { withoutEnlargement: true })
    .jpeg({ quality: 82, progressive: true })
    .toFile(jpgDesktop)
  const jpgDesktopStats = fs.statSync(jpgDesktop)
  console.log(`✅ Desktop JPEG: ${(jpgDesktopStats.size / 1024).toFixed(0)} KB`)

  // Mobile WebP (640px wide, quality 75)
  const webpMobile = path.join(OUTPUT_DIR, 'hero-food-donation-mobile.webp')
  await sharp(INPUT)
    .resize(640, null, { withoutEnlargement: true })
    .webp({ quality: 75 })
    .toFile(webpMobile)
  const webpMobileStats = fs.statSync(webpMobile)
  console.log(`✅ Mobile WebP:  ${(webpMobileStats.size / 1024).toFixed(0)} KB`)

  // Mobile JPEG (640px wide, quality 78)
  const jpgMobile = path.join(OUTPUT_DIR, 'hero-food-donation-mobile.jpg')
  await sharp(INPUT)
    .resize(640, null, { withoutEnlargement: true })
    .jpeg({ quality: 78, progressive: true })
    .toFile(jpgMobile)
  const jpgMobileStats = fs.statSync(jpgMobile)
  console.log(`✅ Mobile JPEG:  ${(jpgMobileStats.size / 1024).toFixed(0)} KB`)

  console.log('\n🎉 Done! Images compressed and saved to public/')
  console.log('   Next: Update landing pages to use <picture> with srcset')
}

compress().catch((err) => {
  console.error('❌ Error:', err.message)
  process.exit(1)
})
