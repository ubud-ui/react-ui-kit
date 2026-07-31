# Chunk Storage (Upload File Besar)

Upload file besar per chunk mengikuti protokol Resumable.js (init → upload chunks → complete): `ChunkStorageProvider` (konfigurasi global), `ChunkStorageFileUploader` (dropzone drag & drop dengan progress bar + preview gambar), dan `useChunkStorage` (akses service langsung). Endpoint & token dikonfigurasi **terpisah** dari [Storage](./storage.md) biasa.

## Import

```tsx
import { ChunkStorageFileUploader, ChunkStorageProvider, useChunkStorage, type ChunkStorageFile } from "@ubud-ui/react-ui-kit";
```

## Setup — ChunkStorageProvider

Pasang **sekali** di root aplikasi:

```tsx
import { ChunkStorageProvider } from "@ubud-ui/react-ui-kit";

const App = () => (
  <ChunkStorageProvider
    config={{
      endpoint: import.meta.env.VITE_CHUNK_STORAGE_ENDPOINT, // base URL storage service
      accessTokenKey: "access_token", // NAMA key di localStorage tempat token disimpan (opsional)
      // chunkSize: 512 * 512,        // opsional, default 256KB per chunk
      // simultaneousUploads: 3,      // opsional, default 3 chunk paralel
    }}
  >
    <MyRoutes />
  </ChunkStorageProvider>
);
```

> `accessTokenKey` adalah **nama key localStorage**, bukan nilai tokennya — sama seperti StorageProvider. Konfigurasi di-cache saat provider dibuat; bila berubah saat runtime, remount provider dengan `key`.

### Mekanisme upload

1. `POST /v1/storages/{code}/files/init` → server mengembalikan `fileId` (dipakai sebagai `resumableIdentifier`)
2. File dipecah per chunk (default 256KB) dan diupload paralel (default 3 worker) ke `POST /v1/storages/{code}/files/upload` dengan parameter protokol Resumable.js (`resumableChunkNumber`, `resumableTotalChunks`, dst.)
3. `PATCH /v1/storages/{code}/files/{fileId}/complete` → server merakit chunk dan mengembalikan metadata file final

## ChunkStorageFileUploader

Dropzone drag & drop dengan **progress bar bawaan** (bertambah per chunk selesai, hilang otomatis setelah upload selesai/gagal) dan **thumbnail preview** untuk file gambar:

```tsx
import { Button, ChunkStorageFileUploader, type ChunkStorageFile } from "@ubud-ui/react-ui-kit";

const handleChange = (response: { uploadedFiles: ChunkStorageFile[]; files?: File[] }) => {
  // simpan response.uploadedFiles.map((f) => f.id) ke form kamu
};

// Dropzone default
<ChunkStorageFileUploader
  bucket="documents"                     // storage code tujuan upload
  label="Dokumen pendukung"              // opsional: label + tanda wajib
  required
  maxFiles={3}
  maxSize={50 * 1024 * 1024}             // dalam bytes
  onChange={handleChange}
/>

// asChild → trigger upload pakai elemen sendiri (mis. Button)
<ChunkStorageFileUploader bucket="documents" maxFiles={1} onChange={handleChange} asChild>
  <Button>Upload File</Button>
</ChunkStorageFileUploader>
```

### Props

| Prop             | Tipe                        | Default           | Keterangan                                                        |
| ---------------- | --------------------------- | ----------------- | ----------------------------------------------------------------- |
| `bucket`         | `string`                    | —                 | Storage code tujuan upload (`storages/{code}/files/...`)          |
| `maxFiles`       | `number \| "indeterminate"` | `"indeterminate"` | Batas jumlah file; dropzone tersembunyi saat slot penuh           |
| `accept`         | `string`                    | `".pdf, image/*"` | Filter format file (validasi client-side + atribut input)         |
| `maxSize`        | `number`                    | —                 | Ukuran maksimum per file dalam bytes                              |
| `label`          | `string`                    | —                 | Label di atas dropzone                                            |
| `required`       | `boolean`                   | —                 | Tanda `*` merah di samping label                                  |
| `helperText`     | `string`                    | otomatis          | Override helper text (default dibangun dari `maxSize` + `accept`) |
| `disabled`       | `boolean`                   | —                 | Matikan seluruh interaksi                                         |
| `initialFiles`   | `ChunkStorageFile[]`        | —                 | File lama tampil sebagai sudah terupload (form edit)              |
| `initialLoading` | `boolean`                   | —                 | State loading saat fetch initial files                            |
| `onChange`       | `(data) => void`            | —                 | Dipanggil tiap daftar file berubah: `{ uploadedFiles, files }`    |
| `asChild`        | `boolean`                   | —                 | Trigger upload pakai elemen sendiri (children)                    |

Perilaku bawaan: file gambar tampil sebagai thumbnail preview (dari `download_link`, fallback object URL lokal), ukuran file ditampilkan, multiple file diupload berurutan (dibatasi sisa slot), dan pada mode `asChild` dengan slot penuh file terakhir digantikan.

## useChunkStorage — akses service langsung

Untuk flow custom (mis. upload di luar komponen uploader):

```tsx
import { useChunkStorage } from "@ubud-ui/react-ui-kit";

const storage = useChunkStorage();

// Upload manual dengan callback progress per chunk selesai
const uploaded = await storage.uploadFile("documents", file, {
  onProgress: ({ percent, uploadedChunks, totalChunks }) => setProgress(percent),
});

// Fetch metadata file lama (untuk initialFiles pada form edit)
const detail = await storage.getFile("documents", fileId);
```

> Chunk storage tidak punya endpoint batch seperti `useStorageFiles` — untuk beberapa file lama, panggil `getFile` per ID.

## Kapan pakai yang mana

- **[Storage](./storage.md)** (`StorageFileUploader`): file kecil–sedang, upload single-request biasa.
- **Chunk Storage** (`ChunkStorageFileUploader`): file besar — upload per chunk lebih tahan koneksi tidak stabil, dengan progress bar per chunk.

## Catatan

- Demo interaktif (endpoint, token & storage code bisa diisi manual): playground → section **Chunk Storage**.
