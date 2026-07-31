# Storage (Upload File)

Upload file terintegrasi storage service: `StorageProvider` (konfigurasi global), `StorageFileUploader` (dropzone/trigger custom), dan `useStorageFiles` (fetch metadata file lama).

> Untuk file besar, pakai [Chunk Storage](./chunk-storage.md) — upload per chunk dengan progress bar, lebih tahan koneksi tidak stabil.

## Setup — StorageProvider

Pasang **sekali** di root aplikasi:

```tsx
import { StorageProvider } from "@ubud-ui/react-ui-kit";

const App = () => (
  <StorageProvider
    config={{
      endpoint: import.meta.env.VITE_STORAGE_ENDPOINT, // base URL storage service
      accessTokenKey: "access_token", // NAMA key di localStorage tempat token disimpan (opsional)
    }}
  >
    <MyRoutes />
  </StorageProvider>
);
```

> `accessTokenKey` adalah **nama key localStorage**, bukan nilai tokennya. Service membaca token dari `localStorage.getItem(accessTokenKey)` saat upload/fetch.

## StorageFileUploader

```tsx
import { Button, StorageFileUploader, useStorageFiles, type StorageFile } from "@ubud-ui/react-ui-kit";

const handleChange = (response: { uploadedFiles: StorageFile[]; files?: File[] }) => {
  // simpan response.uploadedFiles.map((f) => f.id) ke form kamu
};

// Dropzone default
<StorageFileUploader
  bucket="documents"                     // nama bucket tujuan upload
  maxFiles={3}
  maxSize={500000}                       // dalam bytes
  onChange={handleChange}
/>

// asChild → trigger upload pakai elemen sendiri (mis. Button)
<StorageFileUploader bucket="documents" maxFiles={1} maxSize={500000} onChange={handleChange} asChild>
  <Button>Upload File</Button>
</StorageFileUploader>
```

## useStorageFiles — menampilkan file yang sudah tersimpan

Untuk form edit yang sudah punya file ID tersimpan, fetch metadatanya lalu suplai sebagai `initialFiles`:

```tsx
const storageFiles = useStorageFiles(fileIds); // { files, loading, refetch }

<StorageFileUploader
  bucket="documents"
  initialFiles={storageFiles.files}
  initialLoading={storageFiles.loading}
  maxFiles={3}
  maxSize={500000}
  onChange={handleChange}
/>;
```

## Catatan

- Konfigurasi di-cache saat provider dibuat — bila endpoint/token bisa berubah saat runtime (jarang), remount provider dengan `key`.
- Demo interaktif (endpoint & token bisa diisi manual): playground → section **Storage**.
