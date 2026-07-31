import { Button, Input, Label, StorageFile, StorageFileUploader, StorageProvider, useStorageFiles } from "@/components";
import { useState } from "react";

// Di app nyata (mis. backoffice) StorageProvider dipasang sekali di App root
// dengan endpoint dari env dan accessTokenKey milik auth-nya. Di playground,
// provider dipasang di widget ini supaya endpoint & token bisa diisi manual
// untuk testing — tanpa config valid, demo tidak melakukan request apa pun.

// accessTokenKey = nama key localStorage tempat service membaca token.
// Token dari input disimpan ke key khusus playground ini, meniru token
// hasil login pada app nyata.
const PLAYGROUND_TOKEN_KEY = "ubud-playground_storage_token";
const PLAYGROUND_ENDPOINT_KEY = "ubud-playground_storage_endpoint";
const PLAYGROUND_BUCKET_KEY = "ubud-playground_storage_bucket";

type StorageDemoConfig = {
  endpoint: string;
  bucket: string;
  fileIds: string[];
};

export function StorageWidget() {
  const [endpoint, setEndpoint] = useState(() => localStorage.getItem(PLAYGROUND_ENDPOINT_KEY) ?? "");
  const [token, setToken] = useState(() => localStorage.getItem(PLAYGROUND_TOKEN_KEY) ?? "");
  const [bucket, setBucket] = useState(() => localStorage.getItem(PLAYGROUND_BUCKET_KEY) ?? "documents");
  const [fileIdsInput, setFileIdsInput] = useState("");
  const [applied, setApplied] = useState<StorageDemoConfig | null>(null);

  const canApply = endpoint.trim().length > 0 && bucket.trim().length > 0;

  const applyConfig = () => {
    const trimmedEndpoint = endpoint.trim().replace(/\/$/, "");
    const trimmedBucket = bucket.trim();
    // Endpoint, bucket & token dipersist supaya tidak perlu isi ulang tiap refresh.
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
          Di app nyata StorageProvider dipasang di App root dengan endpoint dari env — di playground diisi manual di sini.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="storage-endpoint" className="text-xs">
              Endpoint API
            </Label>
            <Input
              id="storage-endpoint"
              placeholder="https://storage.example.com"
              value={endpoint}
              onChange={(event) => setEndpoint(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="storage-token" className="text-xs">
              Access token (opsional)
            </Label>
            <Input
              id="storage-token"
              type="password"
              placeholder="Bearer token valid untuk endpoint di atas"
              value={token}
              onChange={(event) => setToken(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="storage-bucket" className="text-xs">
              Bucket
            </Label>
            <Input id="storage-bucket" placeholder="documents" value={bucket} onChange={(event) => setBucket(event.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="storage-file-ids" className="text-xs">
              Initial file IDs (opsional, pisahkan dengan koma)
            </Label>
            <Input
              id="storage-file-ids"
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
        <StorageProvider
          key={`${applied.endpoint}|${applied.bucket}|${applied.fileIds.join(",")}`}
          config={{ endpoint: applied.endpoint, accessTokenKey: PLAYGROUND_TOKEN_KEY }}
        >
          <StorageUploaderDemo bucket={applied.bucket} fileIds={applied.fileIds} />
        </StorageProvider>
      ) : (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          Isi endpoint (dan token bila perlu) lalu klik “Terapkan & muat demo” untuk mencoba upload widget.
        </p>
      )}
    </div>
  );
}

/** Demo uploader — dirender hanya setelah StorageProvider terpasang. */
function StorageUploaderDemo({ bucket, fileIds }: { bucket: string; fileIds: string[] }) {
  const storageFiles = useStorageFiles(fileIds);

  const handleChange = (response: { uploadedFiles: StorageFile[]; files?: File[] }) => {
    console.log(response.uploadedFiles, response.files);
  };

  return (
    <div className="flex flex-wrap items-start gap-3">
      <StorageFileUploader
        bucket={bucket}
        initialFiles={storageFiles.files}
        initialLoading={storageFiles.loading}
        maxFiles={3}
        onChange={handleChange}
        maxSize={500000}
      />
      <StorageFileUploader
        bucket={bucket}
        initialFiles={storageFiles.files}
        initialLoading={storageFiles.loading}
        maxFiles={1}
        onChange={handleChange}
        maxSize={500000}
        asChild
      >
        <Button>Testing</Button>
      </StorageFileUploader>
      <Button onClick={storageFiles.refetch}>Refetch</Button>
    </div>
  );
}
