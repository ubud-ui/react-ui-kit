# Storage (File Upload)

File upload integrated with a storage service: `StorageProvider` (global config), `StorageFileUploader` (dropzone/custom trigger), and `useStorageFiles` (fetch metadata for existing files).

> For large files, use [Chunk Storage](./chunk-storage.md) — chunked upload with a progress bar, far more resilient on unstable connections.

## Setup — StorageProvider

Mount it **once** at the application root:

```tsx
import { StorageProvider } from "@ubud-ui/react-ui-kit";

const App = () => (
  <StorageProvider
    config={{
      endpoint: import.meta.env.VITE_STORAGE_ENDPOINT, // storage service base URL
      accessTokenKey: "access_token", // NAME of the localStorage key holding the token (optional)
    }}
  >
    <MyRoutes />
  </StorageProvider>
);
```

> `accessTokenKey` is the **localStorage key name**, not the token value itself. The service reads the token from `localStorage.getItem(accessTokenKey)` on upload/fetch.

## StorageFileUploader

```tsx
import { Button, StorageFileUploader, useStorageFiles, type StorageFile } from "@ubud-ui/react-ui-kit";

const handleChange = (response: { uploadedFiles: StorageFile[]; files?: File[] }) => {
  // store response.uploadedFiles.map((f) => f.id) into your form
};

// Default dropzone
<StorageFileUploader
  bucket="documents"                     // target bucket name
  maxFiles={3}
  maxSize={500000}                       // in bytes
  onChange={handleChange}
/>

// asChild → use your own element as the upload trigger (e.g. Button)
<StorageFileUploader bucket="documents" maxFiles={1} maxSize={500000} onChange={handleChange} asChild>
  <Button>Upload File</Button>
</StorageFileUploader>
```

## useStorageFiles — displaying already-stored files

For edit forms that already hold stored file IDs, fetch their metadata and pass it as `initialFiles`:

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

## Notes

- The configuration is cached when the provider is created — if the endpoint/token can change at runtime (rare), remount the provider using `key`.
- Interactive demo (endpoint & token can be entered manually): playground → **Storage** section.
