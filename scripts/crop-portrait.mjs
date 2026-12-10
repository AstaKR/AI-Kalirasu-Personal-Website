// One-off: crops the twin's face from the hero photo. Run: node scripts/crop-portrait.mjs
import sharp from "sharp";

const box = { left: 280, top: 30, width: 380, height: 380 };
await sharp("public/hero.webp").extract(box).resize(480, 480, { kernel: "lanczos3" }).webp({ quality: 82 }).toFile("public/twin/portrait.webp");
console.log("wrote public/twin/portrait.webp", box);
