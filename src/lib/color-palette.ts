'use client';

/**
 * Extracts a dominant + accent color palette from an image URL using canvas pixel sampling.
 * Falls back to a neutral red palette if the image can't be loaded (CORS, network, etc.).
 */
export interface ColorPalette {
  dominant: string; // hex, e.g. '#d97706'
  accent: string;   // hex, average color
  bg: string;       // rgba tint for surfaces, e.g. 'rgba(217, 119, 6, 0.15)'
  text: string;     // '#000000' or '#ffffff' based on luminance
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function getLuminance(r: number, g: number, b: number): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function extractPalette(imageUrl: string | null | undefined): Promise<ColorPalette> {
  return new Promise((resolve) => {
    if (!imageUrl) {
      resolve(fallbackPalette());
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(fallbackPalette());
          return;
        }
        const size = 60;
        canvas.width = size;
        canvas.height = size;
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;

        const counts: Record<string, number> = {};
        let totalR = 0,
          totalG = 0,
          totalB = 0,
          count = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 128) continue;

          const qR = Math.floor(r / 16) * 16;
          const qG = Math.floor(g / 16) * 16;
          const qB = Math.floor(b / 16) * 16;
          const key = `${qR},${qG},${qB}`;
          counts[key] = (counts[key] || 0) + 1;

          totalR += r;
          totalG += g;
          totalB += b;
          count += 1;
        }

        let maxCount = 0;
        let dominantR = 100;
        let dominantG = 100;
        let dominantB = 100;
        for (const [key, cnt] of Object.entries(counts)) {
          if (cnt > maxCount) {
            maxCount = cnt;
            const [r, g, b] = key.split(',').map(Number);
            dominantR = r;
            dominantG = g;
            dominantB = b;
          }
        }

        const avgR = count ? Math.round(totalR / count) : 100;
        const avgG = count ? Math.round(totalG / count) : 100;
        const avgB = count ? Math.round(totalB / count) : 100;

        const dominant = rgbToHex(dominantR, dominantG, dominantB);
        const accent = rgbToHex(avgR, avgG, avgB);
        const lum = getLuminance(dominantR, dominantG, dominantB);

        resolve({
          dominant,
          accent,
          bg: `rgba(${dominantR}, ${dominantG}, ${dominantB}, 0.15)`,
          text: lum > 0.5 ? '#000000' : '#ffffff',
        });
      } catch {
        resolve(fallbackPalette());
      }
    };
    img.onerror = () => resolve(fallbackPalette());
    img.src = imageUrl;
  });
}

function fallbackPalette(): ColorPalette {
  return {
    dominant: '#e50914',
    accent: '#ff1f2d',
    bg: 'rgba(229, 9, 20, 0.15)',
    text: '#ffffff',
  };
}
