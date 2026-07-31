/*
 * Generates src/styles/theme-palette.css — single source of truth untuk semua
 * variabel warna ui-kit, mengikuti STANDARD VARIABEL MagangHub organizer app
 * (@sisnaker-react-core/react-ui-kit): skala brand primary/secondary/tertiary
 * + semantic warning/success/danger/orange/purple, nilai hex mentah di
 * var(--{name}-{shade}), foreground = shade 50, tanpa quaternary/shade 10.
 *
 * Strategi:
 * - Palet Tailwind (gray/neutral/red/...) dipetakan di tailwind/index.js ke
 *   `rgb(var(--tw-<palette>-<shade>) / <alpha>)`. File ini emit nilai light
 *   (default Tailwind) di :root dan nilai dark di .dark, sehingga class
 *   hardcoded seperti `bg-white`, `text-gray-500`, `bg-amber-50` otomatis
 *   flip di dark mode tanpa menyentuh komponen. Nilai-nilai ini identik
 *   dengan theme-palette.css maganghub (satu lineage generator).
 * - Accent palettes di-mirror (50<->950, 100<->900, ...) supaya pasangan
 *   kontras badge seperti `bg-red-50 text-red-700` tetap terjaga.
 * - Gray/neutral TIDAK di-mirror, tapi pakai ladder zinc hand-tuned supaya
 *   surface tetap netral (mirror murni membuat gray-50 terlalu pekat).
 * - Skala brand & semantic di-mirror juga untuk dark; foreground di-pin ke
 *   shade 50 asli supaya teks di atas warna solid tetap terbaca.
 *
 * Theming multi-kode:
 * - Setiap theme di THEMES mendefinisikan skala primary/secondary/tertiary
 *   (hex). Semantic warning/success/danger/orange/purple SHARED lintas theme
 *   (standard old ui-kit) dan hanya di-emit di :root/.dark.
 * - Theme pertama ("default") di-emit ke :root/.dark; theme lain di-emit ke
 *   [data-theme="<kode>"] dan .dark[data-theme="<kode>"]. Aktifkan dengan
 *   set attribute data-theme di <html> (lihat hook useColorTheme di libs).
 * - Theme "midnight" = MagangHub apa adanya TANPA switch primary/secondary
 *   di tailwind config: primary = biru MagangHub (#0b60ea), secondary = teal
 *   (#09b8a7). MagangHub app tinggal pakai preset ui-kit + data-theme="midnight".
 *
 * Untuk re-theme: ubah/tambah entry THEMES di bawah, lalu jalankan ulang.
 *
 * Run: node scripts/generate-theme-palette.cjs
 */
const fs = require("fs");
const path = require("path");
const colors = require("tailwindcss/colors");

const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

// Shade yang dipakai alias DEFAULT (--{name}) per skala — default 500.
// Catatan: old ui-kit memakai alias tertiary → 800, tapi itu bikin dark mode
// rusak (skala di-mirror sehingga base jatuh di warna pastel terang dan
// hover/active loncat tidak konsisten). Sebagai gantinya skala tertiary
// di-re-center: shade 500 = warna gelap yang dulunya di 800, alias tetap 500
// sehingga perilaku dark mode identik dengan primary/secondary.
const DEFAULT_ALIAS_SHADE = { success: 600 };

// Kodefikasi theme. Key = kode theme (dipakai sebagai nilai data-theme).
// Tiap theme mendefinisikan skala brand primary/secondary/tertiary (hex).
const THEMES = {
  // Default ui-kit: primary cyan-blue; secondary indigo & tertiary deep teal
  // dipilih satu keluarga cool-tone dengan primary (skala tertiary
  // re-centered — shade 500 sudah gelap, alias DEFAULT standar 500).
  default: {
    primary: {
      50: "#f1fafe",
      100: "#e3f5fc",
      200: "#bee9f9",
      300: "#86d8f4",
      400: "#46c5ec",
      500: "#1db0dd",
      600: "#0f8bb8",
      700: "#0d6f96",
      800: "#0e5c7b",
      900: "#134e67",
      950: "#0d3648",
    },
    secondary: {
      50: "#f0f5ff",
      100: "#dbe7ff",
      200: "#bdd4ff",
      300: "#8fb7ff",
      400: "#4b8ffb",
      500: "#0b60ea",
      600: "#0a56d1",
      700: "#0748b0",
      800: "#0b3d8e",
      900: "#103570",
      950: "#0c2246",
    },
    tertiary: {
      50: "#f0fdfa",
      100: "#ccfbf1",
      200: "#5eead4",
      300: "#14b8a6",
      400: "#0f766e",
      500: "#115e59",
      600: "#134e4a",
      700: "#042f2e",
      800: "#032523",
      900: "#021c1a",
      950: "#011312",
    },
  },
  // MagangHub tanpa switch di tailwind: primary = biru MagangHub (landing-page
  // --seed-primary ≈ #0b60ea), secondary = teal brand, tertiary = royal blue.
  midnight: {
    primary: {
      50: "#f0f5ff",
      100: "#dbe7ff",
      200: "#bdd4ff",
      300: "#8fb7ff",
      400: "#4b8ffb",
      500: "#0b60ea",
      600: "#0a56d1",
      700: "#0748b0",
      800: "#0b3d8e",
      900: "#103570",
      950: "#0c2246",
    },
    secondary: {
      50: "#effefa",
      100: "#c9fef4",
      200: "#9de3dc",
      300: "#55f3dc",
      400: "#22dfc9",
      500: "#09b8a7",
      600: "#049d91",
      700: "#079386",
      800: "#0c635e",
      900: "#0f524e",
      950: "#013232",
    },
    tertiary: {
      50: "#eff3ff",
      100: "#dbe3fe",
      200: "#93acfd",
      300: "#3b67f6",
      400: "#1d49d8",
      500: "#1e40af",
      600: "#1e378a",
      700: "#172554",
      800: "#111c40",
      900: "#0c142e",
      950: "#070d1f",
    },
  },
  // Palet default old ui-kit / Kemnaker Core: primary teal #09b8a7,
  // secondary sky-blue #339af0, tertiary royal blue #3b67f6.
  greenly: {
    primary: {
      50: "#effefa",
      100: "#c9fef4",
      200: "#9de3dc",
      300: "#55f3dc",
      400: "#22dfc9",
      500: "#09b8a7",
      600: "#049d91",
      700: "#079386",
      800: "#0c635e",
      900: "#0f524e",
      950: "#013232",
    },
    secondary: {
      50: "#eff9ff",
      100: "#dceffd",
      200: "#c1e5fc",
      300: "#96d6fa",
      400: "#64bdf6",
      500: "#339af0",
      600: "#2a84e6",
      700: "#226dd3",
      800: "#2259ab",
      900: "#214c87",
      950: "#192f52",
    },
    tertiary: {
      50: "#eff3ff",
      100: "#dbe3fe",
      200: "#93acfd",
      300: "#3b67f6",
      400: "#1d49d8",
      500: "#1e40af",
      600: "#1e378a",
      700: "#172554",
      800: "#111c40",
      900: "#0c142e",
      950: "#070d1f",
    },
  },
};

// Skala semantic shared lintas theme — nilai persis old ui-kit / maganghub.
const SEMANTICS = {
  warning: {
    50: "#fff8eb",
    100: "#feeac7",
    200: "#fdd28a",
    300: "#fcbb4d",
    400: "#fbab24",
    500: "#f59e0b",
    600: "#d98b06",
    700: "#b47409",
    800: "#92610e",
    900: "#78510f",
    950: "#452c03",
  },
  success: {
    50: "#ecfdf5",
    100: "#d1fae5",
    200: "#a6f4d0",
    300: "#6de8b7",
    400: "#33d499",
    500: "#0fba81",
    600: "#049769",
    700: "#037957",
    800: "#056046",
    900: "#064e3b",
    950: "#022c22",
  },
  danger: {
    50: "#fff1f3",
    100: "#ffe4e9",
    200: "#fecdd5",
    300: "#fda4b3",
    400: "#fb7189",
    500: "#f43f5e",
    600: "#e11d3f",
    700: "#be122f",
    800: "#9f122a",
    900: "#881327",
    950: "#4c0511",
  },
  orange: {
    50: "#fff7ed",
    100: "#ffedd5",
    200: "#fed7aa",
    300: "#fdba74",
    400: "#fb923c",
    500: "#f97317",
    600: "#ea570c",
    700: "#c2410c",
    800: "#9a3412",
    900: "#7c2d12",
    950: "#431407",
  },
  purple: {
    50: "#f7f3ff",
    100: "#efe9fe",
    200: "#e2d6fe",
    300: "#cbb5fd",
    400: "#ad8bfa",
    500: "#8b5cf6",
    600: "#713aed",
    700: "#5e28d9",
    800: "#4e21b6",
    900: "#421d95",
    950: "#2a1065",
  },
};

// Palet Tailwind yang dipetakan lewat --tw-* (light = default Tailwind).
const MIRRORED_ACCENTS = ["red", "green", "emerald", "amber", "blue", "sky", "violet", "teal", "cyan"];

// Ladder dark hand-tuned untuk gray/neutral: background makin gelap, teks
// makin terang — setiap class `gray-*` yang ada tetap terbaca di dark mode.
const GRAY_DARK = {
  50: "#1f1f23",
  100: "#27272a",
  200: "#303034",
  300: "#3f3f46",
  400: "#71717a",
  500: "#a1a1aa",
  600: "#bcbcc2",
  700: "#d4d4d8",
  800: "#e4e4e7",
  900: "#f4f4f5",
  950: "#fafafa",
};

// "white" menjadi elevated dark surface (card, panel, popover).
const WHITE_LIGHT = "255 255 255";
const WHITE_DARK = "24 24 27";

const hexToRgb = (hex) => {
  let value = hex.replace("#", "");
  if (value.length === 3)
    value = value
      .split("")
      .map((c) => c + c)
      .join("");
  const num = parseInt(value, 16);
  return `${(num >> 16) & 255} ${(num >> 8) & 255} ${num & 255}`;
};

const mirror = (palette) => Object.fromEntries(SHADES.map((shade, index) => [shade, palette[SHADES[SHADES.length - 1 - index]]]));

const twVarLines = (name, palette, indent = "  ") =>
  SHADES.map((shade) => `${indent}--tw-${name}-${shade}: ${hexToRgb(palette[shade])};`).join("\n");

const scaleVarLines = (name, palette, indent = "  ") => SHADES.map((shade) => `${indent}--${name}-${shade}: ${palette[shade]};`).join("\n");

// Blok light: skala hex + alias DEFAULT (shade per standard) + foreground = 50.
const scaleLightBlock = (name, palette) => {
  const aliasShade = DEFAULT_ALIAS_SHADE[name] ?? 500;
  return `${scaleVarLines(name, palette)}\n  --${name}: var(--${name}-${aliasShade});\n  --${name}-foreground: var(--${name}-50);`;
};

// Blok dark: skala di-mirror; foreground di-pin ke shade 50 asli (alias
// DEFAULT tidak di-emit ulang — var indirection mengikuti skala mirrored,
// perilaku yang sama dengan theme-palette.css maganghub).
const scaleDarkBlock = (name, palette) => `${scaleVarLines(name, mirror(palette))}\n  --${name}-foreground: ${palette[50]};`;

const brandLightBlocks = (brand) =>
  Object.entries(brand)
    .map(([name, palette]) => scaleLightBlock(name, palette))
    .join("\n\n");

const brandDarkBlocks = (brand) =>
  Object.entries(brand)
    .map(([name, palette]) => scaleDarkBlock(name, palette))
    .join("\n\n");

// --- Default theme (:root / .dark) + semantic + palet Tailwind ---
const [defaultCode, ...altCodes] = Object.keys(THEMES);

const semanticLight = Object.entries(SEMANTICS)
  .map(([name, palette]) => scaleLightBlock(name, palette))
  .join("\n\n");
const semanticDark = Object.entries(SEMANTICS)
  .map(([name, palette]) => scaleDarkBlock(name, palette))
  .join("\n\n");

const twLight = [`  --tw-white: ${WHITE_LIGHT};`];
for (const name of ["gray", "neutral", ...MIRRORED_ACCENTS]) {
  twLight.push(twVarLines(name, colors[name]));
}

const twDark = [`  --tw-white: ${WHITE_DARK};`];
for (const name of ["gray", "neutral"]) {
  twDark.push(twVarLines(name, GRAY_DARK));
}
for (const name of MIRRORED_ACCENTS) {
  twDark.push(twVarLines(name, mirror(colors[name])));
}

// --- Theme alternatif ([data-theme="<kode>"]) — hanya skala brand ---
const themeBlocks = altCodes
  .map((code) => {
    return `/* Theme "${code}" — aktifkan via <html data-theme="${code}"> */
[data-theme="${code}"] {
${brandLightBlocks(THEMES[code])}
}

.dark[data-theme="${code}"] {
${brandDarkBlocks(THEMES[code])}
}`;
  })
  .join("\n\n");

const css = `/*
 * GENERATED FILE — jangan edit manual.
 * Regenerate: node scripts/generate-theme-palette.cjs
 *
 * Nilai light/dark untuk semua palet warna ui-kit, mengikuti standard
 * variabel MagangHub: skala brand (primary/secondary/tertiary) per theme,
 * semantic (warning/success/danger/orange/purple) shared, dan palet Tailwind
 * yang dipetakan lewat --tw-* di preset tailwind/index.js. Consumer app dapat
 * meng-override variabel manapun di CSS mereka (dimuat setelah styles.css).
 *
 * Theming: kode theme selain "default" di-emit sebagai [data-theme="<kode>"].
 * Pilih dari kodingan dengan set attribute di <html> (atau pakai hook
 * useColorTheme dari @ubud-ui/react-ui-kit). MagangHub app cukup pakai
 * data-theme="midnight" tanpa switch warna di tailwind config.
 */

:root {
${brandLightBlocks(THEMES[defaultCode])}

${semanticLight}

${twLight.join("\n\n")}
}

.dark {
${brandDarkBlocks(THEMES[defaultCode])}

${semanticDark}

${twDark.join("\n\n")}
}

${themeBlocks}
`;

const target = path.join(__dirname, "..", "src", "styles", "theme-palette.css");
fs.writeFileSync(target, css);
console.log(`Written ${target}`);
