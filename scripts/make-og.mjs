// Builds public/og.png (1200x630), the picture shown when the site is shared on LinkedIn,
// WhatsApp, etc. Uses the real portrait from public/hero.webp. Run: node scripts/make-og.mjs
import sharp from "sharp";

const W = 1200, H = 630;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const lines = [
  { y: 250, size: 64, weight: 800, fill: "#F4F8FF", text: "Kalirasu K" },
  { y: 305, size: 30, weight: 600, fill: "#19B6FF", text: "IT Manager &" },
  { y: 345, size: 30, weight: 600, fill: "#19B6FF", text: "Healthcare IT Consultant" },
  { y: 405, size: 24, weight: 400, fill: "#C9D6EA", text: "14 hospital branches · 85+ stores" },
  { y: 440, size: 24, weight: 400, fill: "#C9D6EA", text: "Chennai, Tamil Nadu" },
];
const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0.38" stop-color="#050B18" stop-opacity="0"/>
    <stop offset="0.58" stop-color="#050B18" stop-opacity="0.86"/>
    <stop offset="1" stop-color="#050B18" stop-opacity="0.94"/>
  </linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect x="700" y="180" width="64" height="4" rx="2" fill="#19B6FF"/>
  ${lines.map((l) => `<text x="700" y="${l.y}" font-family="Segoe UI, Arial, sans-serif" font-size="${l.size}" font-weight="${l.weight}" fill="${l.fill}">${esc(l.text)}</text>`).join("\n  ")}
  <text x="700" y="540" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="#F4F8FF" opacity="0.85">Full-time · Part-time · Freelance</text>
</svg>`;

await sharp("public/hero.webp")
  .resize(W, H, { fit: "cover", position: "left" })
  .composite([{ input: Buffer.from(svg) }])
  .png({ compressionLevel: 9, palette: true, quality: 90 })
  .toFile("public/og.png");
console.log("public/og.png written");
