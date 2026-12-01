export type PixelIconName =
  | "cursor"
  | "browser"
  | "phone"
  | "brackets"
  | "server"
  | "check"
  | "envelope";

export const PIXEL_GRIDS: Record<PixelIconName, readonly string[]> = {
  cursor: [
    "k........",
    "kk.......",
    "kck......",
    "kcck.....",
    "kccck....",
    "kcccckk..",
    "kcckck...",
    "kck.kck..",
    "kk...kk..",
  ],
  browser: [
    "kkkkkkkkk",
    "kcslllllk",
    "kkkkkkkkk",
    "kssssllsk",
    "kssssllsk",
    "klllllllk",
    "klllllllk",
    "klllccllk",
    "kkkkkkkkk",
  ],
  phone: [
    ".kkkkkkk.",
    ".ksssssk.",
    ".ksllssk.",
    ".ksssssk.",
    ".kllllsk.",
    ".ksssssk.",
    ".kscccsk.",
    ".kkkkkkk.",
    ".........",
  ],
  brackets: [
    ".........",
    ".....c...",
    "..k..ck..",
    ".k..c..k.",
    "k...c...k",
    ".k..c..k.",
    "..kc..k..",
    "...c.....",
    ".........",
  ],
  server: [
    ".kkkkkkk.",
    ".kssssck.",
    ".kkkkkkk.",
    ".kssssck.",
    ".kkkkkkk.",
    ".kssssck.",
    ".kkkkkkk.",
    "...k.k...",
    "..kkkkk..",
  ],
  check: [
    "kkkkkkkkk",
    "kssssssck",
    "kssssscsk",
    "kcssscssk",
    "kscscsssk",
    "ksscssssk",
    "ksssssssk",
    "ksssssssk",
    "kkkkkkkkk",
  ],
  envelope: [
    "kkkkkkkkk",
    "kcsssssck",
    "kscssscsk",
    "ksscscssk",
    "kssscsssk",
    "ksssssssk",
    "ksssssssk",
    "ksssssssk",
    "kkkkkkkkk",
  ],
};

const COLOR_MAP: Record<string, string> = {
  k: "var(--pk, #16181D)",
  c: "var(--color-cobalt, #3155FF)",
  s: "var(--color-sage, #A8D5BA)",
  l: "var(--color-line, #E6D9BC)",
};

export interface PixelRect {
  x: number;
  y: number;
  fill: string;
}

export function getPixelRects(name: PixelIconName): PixelRect[] {
  const grid = PIXEL_GRIDS[name];
  const rects: PixelRect[] = [];
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const fill = COLOR_MAP[ch];
      if (fill) {
        rects.push({ x, y, fill });
      }
    }
  }
  return rects;
}

