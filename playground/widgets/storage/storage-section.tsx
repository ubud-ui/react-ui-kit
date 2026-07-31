import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";
import { StorageWidget } from "./storage-widget";

export const StorageSection = () => (
  <Section
    id="storage"
    title="Storage"
    description="Widget upload berbasis StorageProvider — provider dipasang di widget ini (bukan App root) supaya endpoint & token bisa diisi manual untuk testing."
  >
    <StorageWidget />
    <UsageDocs>
      <CodeSnippet
        title="StorageProvider — pasang sekali di root aplikasi"
        code={`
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
`}
      />
      <CodeSnippet
        title="StorageFileUploader + useStorageFiles"
        code={`
import { Button, StorageFileUploader, useStorageFiles, type StorageFile } from "@ubud-ui/react-ui-kit";

// useStorageFiles: fetch metadata file berdasarkan ID (mis. dari data form yang sudah tersimpan)
const storageFiles = useStorageFiles(fileIds); // { files, loading, refetch }

const handleChange = (response: { uploadedFiles: StorageFile[]; files?: File[] }) => {
  // simpan response.uploadedFiles.map((f) => f.id) ke form kamu
};

{/* Dropzone default */}
<StorageFileUploader
  bucket="documents"                     // nama bucket tujuan upload
  initialFiles={storageFiles.files}      // file lama tampil sebagai sudah terupload
  initialLoading={storageFiles.loading}
  maxFiles={3}
  maxSize={500000}                       // dalam bytes
  onChange={handleChange}
/>

{/* asChild → trigger upload pakai elemen sendiri (mis. Button) */}
<StorageFileUploader bucket="documents" maxFiles={1} maxSize={500000} onChange={handleChange} asChild>
  <Button>Upload File</Button>
</StorageFileUploader>
`}
      />
    </UsageDocs>
  </Section>
);
