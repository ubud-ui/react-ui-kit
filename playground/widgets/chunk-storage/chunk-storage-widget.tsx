import { Button, ChunkStorageFile, ChunkStorageFileUploader, ChunkStorageProvider, Input, Label, useChunkStorage } from "@/components";
import { useEffect, useState } from "react";

// Sama seperti StorageWidget: di app nyata ChunkStorageProvider dipasang
// sekali di App root dengan endpoint dari env. Di playground, provider
// dipasang di widget ini supaya endpoint & token bisa diisi manual untuk
// testing — tanpa config valid, demo tidak melakukan request apa pun.

// accessTokenKey = nama key localStorage tempat service membaca token.
const PLAYGROUND_TOKEN_KEY = "ubud-playground_chunk_storage_token";
const PLAYGROUND_ENDPOINT_KEY = "ubud-playground_chunk_storage_endpoint";
const PLAYGROUND_BUCKET_KEY = "ubud-playground_chunk_storage_bucket";

type ChunkStorageDemoConfig = {
  endpoint: string;
  bucket: string;
  fileIds: string[];
};

export function ChunkStorageWidget() {
  const [endpoint, setEndpoint] = useState(() => localStorage.getItem(PLAYGROUND_ENDPOINT_KEY) ?? "");
  const [token, setToken] = useState(() => localStorage.getItem(PLAYGROUND_TOKEN_KEY) ?? "");
  const [bucket, setBucket] = useState(() => localStorage.getItem(PLAYGROUND_BUCKET_KEY) ?? "documents");
  const [fileIdsInput, setFileIdsInput] = useState("");
  const [applied, setApplied] = useState<ChunkStorageDemoConfig | null>(null);

  const canApply = endpoint.trim().length > 0 && bucket.trim().length > 0;

  const applyConfig = () => {
    const trimmedEndpoint = endpoint.trim().replace(/\/$/, "");
    const trimmedBucket = bucket.trim();
    // Endpoint, storage code & token dipersist supaya tidak perlu isi ulang tiap refresh.
    localStorage.setItem(PLAYGROUND_ENDPOINT_KEY, trimmedEndpoint);
    localStorage.setItem(PLAYGROUND_BUCKET_KEY, trimmedBucket);
    if (token.trim()) localStorage.setItem(PLAYGROUND_TOKEN_KEY, token.trim());
    else localStorage.removeItem(PLAYGROUND_TOKEN_KEY);

    setApplied({
      endpoint: trimmedEndpoint,
      bucket: trimmedBucket,
      fileIds: fileIdsInput
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean),
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-muted/30 p-4">
        <p className="text-sm font-medium">Konfigurasi testing</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Chunk storage punya endpoint & token sendiri (terpisah dari storage biasa) — upload dilakukan per chunk 256KB mengikuti protokol
          Resumable.js: init → upload chunks → complete.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="chunk-storage-endpoint" className="text-xs">
              Endpoint API
            </Label>
            <Input
              id="chunk-storage-endpoint"
              placeholder="https://api.example.com/storage"
              value={endpoint}
              onChange={(event) => setEndpoint(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="chunk-storage-token" className="text-xs">
              Access token (opsional)
            </Label>
            <Input
              id="chunk-storage-token"
              type="password"
              placeholder="Bearer token valid untuk endpoint di atas"
              value={token}
              onChange={(event) => setToken(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="chunk-storage-bucket" className="text-xs">
              Storage code
            </Label>
            <Input id="chunk-storage-bucket" placeholder="documents" value={bucket} onChange={(event) => setBucket(event.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="chunk-storage-file-ids" className="text-xs">
              Initial file IDs (opsional, pisahkan dengan koma)
            </Label>
            <Input
              id="chunk-storage-file-ids"
              placeholder="386d4865-…, ef2aef7c-…"
              value={fileIdsInput}
              onChange={(event) => setFileIdsInput(event.target.value)}
            />
          </div>
        </div>
        <Button size="sm" className="mt-3" disabled={!canApply} onClick={applyConfig}>
          Terapkan & muat demo
        </Button>
      </div>

      {applied ? (
        // key → remount saat config berganti (service meng-cache config saat dibuat)
        <ChunkStorageProvider
          key={`${applied.endpoint}|${applied.bucket}|${applied.fileIds.join(",")}`}
          config={{ endpoint: applied.endpoint, accessTokenKey: PLAYGROUND_TOKEN_KEY }}
        >
          <ChunkStorageUploaderDemo bucket={applied.bucket} fileIds={applied.fileIds} />
        </ChunkStorageProvider>
      ) : (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          Isi endpoint (dan token bila perlu) lalu klik “Terapkan & muat demo” untuk mencoba chunk upload widget.
        </p>
      )}
    </div>
  );
}

/** Demo uploader — dirender hanya setelah ChunkStorageProvider terpasang. */
function ChunkStorageUploaderDemo({ bucket, fileIds }: { bucket: string; fileIds: string[] }) {
  const storage = useChunkStorage();
  const [initialFiles, setInitialFiles] = useState<ChunkStorageFile[]>([]);
  const [initialLoading, setInitialLoading] = useState(false);

  // Chunk storage tidak punya endpoint batch download-links — fetch per file ID.
  useEffect(() => {
    if (!fileIds.length) return;

    let active = true;
    setInitialLoading(true);
    Promise.all(fileIds.map((id) => storage.getFile(bucket, id).catch(() => null)))
      .then((results) => {
        if (!active) return;
        setInitialFiles(results.filter((file): file is ChunkStorageFile => Boolean(file)));
      })
      .finally(() => {
        if (active) setInitialLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bucket, fileIds.join(",")]);

  const handleChange = (response: { uploadedFiles: ChunkStorageFile[]; files?: File[] }) => {
    console.log(response.uploadedFiles, response.files);
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="w-full sm:max-w-md">
        <ChunkStorageFileUploader
          bucket={bucket}
          label="Dokumen pendukung"
          required
          initialFiles={initialFiles}
          initialLoading={initialLoading}
          maxFiles={3}
          onChange={handleChange}
          maxSize={50 * 1024 * 1024}
        />
      </div>
      <ChunkStorageFileUploader bucket={bucket} maxFiles={1} onChange={handleChange} maxSize={50 * 1024 * 1024} asChild>
        <Button>Upload via Button</Button>
      </ChunkStorageFileUploader>
    </div>
  );
}
