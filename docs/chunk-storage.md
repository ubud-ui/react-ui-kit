# Chunk Storage (Large File Upload)

Chunked upload of large files following the Resumable.js protocol (init → upload chunks → complete): `ChunkStorageProvider` (global config), `ChunkStorageFileUploader` (drag & drop dropzone with a progress bar + image preview), and `useChunkStorage` (direct service access). Endpoint & token are configured **separately** from the regular [Storage](./storage.md).

## Import

```tsx
import { ChunkStorageFileUploader, ChunkStorageProvider, useChunkStorage, type ChunkStorageFile } from "@ubud-ui/react-ui-kit";
```

## Setup — ChunkStorageProvider

Mount it **once** at the application root:

```tsx
import { ChunkStorageProvider } from "@ubud-ui/react-ui-kit";

const App = () => (
  <ChunkStorageProvider
    config={{
      endpoint: import.meta.env.VITE_CHUNK_STORAGE_ENDPOINT, // storage service base URL
      accessTokenKey: "access_token", // NAME of the localStorage key holding the token (optional)
      // chunkSize: 512 * 512,        // optional, defaults to 256KB per chunk
      // simultaneousUploads: 3,      // optional, defaults to 3 parallel chunks
    }}
  >
    <MyRoutes />
  </ChunkStorageProvider>
);
```

> `accessTokenKey` is the **localStorage key name**, not the token value itself — same as StorageProvider. The configuration is cached when the provider is created; if it changes at runtime, remount the provider using `key`.

### Upload mechanism

1. `POST /v1/storages/{code}/files/init` → the server returns a `fileId` (used as `resumableIdentifier`)
2. The file is split into chunks (256KB by default) and uploaded in parallel (3 workers by default) to `POST /v1/storages/{code}/files/upload` with Resumable.js protocol parameters (`resumableChunkNumber`, `resumableTotalChunks`, etc.)
3. `PATCH /v1/storages/{code}/files/{fileId}/complete` → the server assembles the chunks and returns the final file metadata

## ChunkStorageFileUploader

A drag & drop dropzone with a **built-in progress bar** (advancing as each chunk completes, disappearing automatically once the upload finishes or fails) and **thumbnail previews** for image files:

```tsx
import { Button, ChunkStorageFileUploader, type ChunkStorageFile } from "@ubud-ui/react-ui-kit";

const handleChange = (response: { uploadedFiles: ChunkStorageFile[]; files?: File[] }) => {
  // store response.uploadedFiles.map((f) => f.id) into your form
};

// Default dropzone
<ChunkStorageFileUploader
  bucket="documents"                     // target storage code
  label="Supporting documents"           // optional: label + required marker
  required
  maxFiles={3}
  maxSize={50 * 1024 * 1024}             // in bytes
  onChange={handleChange}
/>

// asChild → use your own element as the upload trigger (e.g. Button)
<ChunkStorageFileUploader bucket="documents" maxFiles={1} onChange={handleChange} asChild>
  <Button>Upload File</Button>
</ChunkStorageFileUploader>
```

### Props

| Prop             | Type                        | Default           | Description                                                           |
| ---------------- | --------------------------- | ----------------- | --------------------------------------------------------------------- |
| `bucket`         | `string`                    | —                 | Target storage code for the upload (`storages/{code}/files/...`)      |
| `maxFiles`       | `number \| "indeterminate"` | `"indeterminate"` | File count limit; the dropzone hides once all slots are filled        |
| `accept`         | `string`                    | `".pdf, image/*"` | File format filter (client-side validation + input attribute)         |
| `maxSize`        | `number`                    | —                 | Maximum size per file in bytes                                        |
| `label`          | `string`                    | —                 | Label above the dropzone                                              |
| `required`       | `boolean`                   | —                 | Red `*` marker next to the label                                      |
| `helperText`     | `string`                    | automatic         | Override the helper text (default is built from `maxSize` + `accept`) |
| `disabled`       | `boolean`                   | —                 | Disable all interaction                                               |
| `initialFiles`   | `ChunkStorageFile[]`        | —                 | Existing files shown as already uploaded (edit forms)                 |
| `initialLoading` | `boolean`                   | —                 | Loading state while fetching the initial files                        |
| `onChange`       | `(data) => void`            | —                 | Called whenever the file list changes: `{ uploadedFiles, files }`     |
| `asChild`        | `boolean`                   | —                 | Use your own element (children) as the upload trigger                 |

Default behavior: image files render as thumbnail previews (from `download_link`, falling back to a local object URL), file sizes are shown, multiple files are uploaded sequentially (limited to the remaining slots), and in `asChild` mode with all slots filled the last file is replaced.

## useChunkStorage — direct service access

For custom flows (e.g. uploading outside the uploader component):

```tsx
import { useChunkStorage } from "@ubud-ui/react-ui-kit";

const storage = useChunkStorage();

// Manual upload with a progress callback fired per completed chunk
const uploaded = await storage.uploadFile("documents", file, {
  onProgress: ({ percent, uploadedChunks, totalChunks }) => setProgress(percent),
});

// Fetch metadata of an existing file (for initialFiles in edit forms)
const detail = await storage.getFile("documents", fileId);
```

> Chunk storage has no batch endpoint like `useStorageFiles` — for several existing files, call `getFile` per ID.

## Which one to use when

- **[Storage](./storage.md)** (`StorageFileUploader`): small–medium files, ordinary single-request upload.
- **Chunk Storage** (`ChunkStorageFileUploader`): large files — chunked upload is far more resilient on unstable connections, with a per-chunk progress bar.

## Notes

- Interactive demo (endpoint, token & storage code can be entered manually): playground → **Chunk Storage** section.
