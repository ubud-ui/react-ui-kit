import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";
import { ChunkStorageWidget } from "./chunk-storage-widget";

export const ChunkStorageSection = () => (
  <Section
    id="chunk-storage"
    title="Chunk Storage"
    description="Upload file besar per chunk (protokol Resumable.js: init → upload chunks → complete) dengan progress bar — endpoint & token dikonfigurasi terpisah dari storage biasa."
  >
    <ChunkStorageWidget />
    <UsageDocs>
      <CodeSnippet
        title="ChunkStorageProvider — pasang sekali di root aplikasi"
        code={`
import { ChunkStorageProvider } from "@ubud-ui/react-ui-kit";

const App = () => (
  <ChunkStorageProvider
    config={{
      endpoint: import.meta.env.VITE_CHUNK_STORAGE_ENDPOINT, // base URL storage service
      accessTokenKey: "access_token", // NAMA key di localStorage tempat token disimpan (opsional)
      // chunkSize: 512 * 512,        // opsional, default 256KB
      // simultaneousUploads: 3,      // opsional, default 3 chunk paralel
    }}
  >
    <MyRoutes />
  </ChunkStorageProvider>
);
`}
      />
      <CodeSnippet
        title="ChunkStorageFileUploader — progress bar bawaan"
        code={`
import { Button, ChunkStorageFileUploader, type ChunkStorageFile } from "@ubud-ui/react-ui-kit";

const handleChange = (response: { uploadedFiles: ChunkStorageFile[]; files?: File[] }) => {
  // simpan response.uploadedFiles.map((f) => f.id) ke form kamu
};

{/* Dropzone drag & drop — progress bar muncul saat upload & hilang setelah selesai,
    file gambar tampil sebagai thumbnail preview */}
<ChunkStorageFileUploader
  bucket="documents"                     // storage code tujuan upload
  label="Dokumen pendukung"              // opsional: label + tanda wajib
  required
  maxFiles={3}
  maxSize={50 * 1024 * 1024}             // dalam bytes
  onChange={handleChange}
  // accept=".pdf, image/*"              // default; helper text dibangun otomatis
  // helperText="..."                    // override helper text default
/>

{/* asChild → trigger upload pakai elemen sendiri */}
<ChunkStorageFileUploader bucket="documents" maxFiles={1} onChange={handleChange} asChild>
  <Button>Upload File</Button>
</ChunkStorageFileUploader>
`}
      />
      <CodeSnippet
        title="Akses service langsung — useChunkStorage"
        code={`
import { useChunkStorage } from "@ubud-ui/react-ui-kit";

const storage = useChunkStorage();

// Upload manual dengan callback progress (percent 0-100 per chunk selesai)
const uploaded = await storage.uploadFile("documents", file, {
  onProgress: ({ percent, uploadedChunks, totalChunks }) => setProgress(percent),
});

// Fetch metadata file lama (untuk initialFiles pada form edit)
const detail = await storage.getFile("documents", fileId);
`}
      />
    </UsageDocs>
  </Section>
);
