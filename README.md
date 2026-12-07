# Deva Dino Zoom — Isometric Zoo Tycoon rebuild

## Upload ke GitHub
1. Extract ZIP.
2. Upload and replace `index.html`, `package.json`, and folder `src/` at repository root.
3. Upload folder `public/` including `world/`, `dinos/`, and `deva-character.webp` (merge/replace contents, do not delete other useful assets).
4. Commit changes to a test branch first if available; let Vercel create a Preview deployment.

## Catatan implementasi
- Kebun memakai background artwork isometrik 2.5D pre-rendered (`public/world/dino-park-isometric.png`).
- 15 spesies menggunakan PNG karakter transparan di `public/dinos/`.
- Dinosaurus bergerak otomatis dengan animasi CSS wander/bob. Ini prototipe gerak karakter, belum skeletal/frame-by-frame walk cycle.
- Progress koleksi dan skor tersimpan di localStorage.
- Penggalian memiliki 5 layer yang benar-benar tersingkir saat tombol ditekan.
