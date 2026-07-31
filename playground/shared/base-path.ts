/**
 * Helper base path deployment — Vite mengisi `import.meta.env.BASE_URL`
 * dari flag `--base` (mis. "/react-ui-kit/" saat build GitHub Pages,
 * "/" saat dev lokal). Semua navigasi path-based di playground harus
 * lewat helper ini supaya tetap berada di dalam base deployment.
 */

const RAW_BASE = import.meta.env.BASE_URL ?? "/";

/** "" saat dev lokal, "/react-ui-kit" saat build GitHub Pages. */
export const BASE_PATH = RAW_BASE === "/" ? "" : RAW_BASE.replace(/\/$/, "");

/** Prefix path app dengan base deployment — pakai untuk push()/replace()/href. */
export const withBase = (path: string) => `${BASE_PATH}${path}`;

/** Buang base dari path browser sebelum dicocokkan dengan route app. */
export const stripBase = (path: string) => {
  if (BASE_PATH && path.startsWith(BASE_PATH)) {
    const stripped = path.slice(BASE_PATH.length);
    return stripped === "" || stripped.startsWith("?") ? `/${stripped}` : stripped;
  }
  return path;
};
