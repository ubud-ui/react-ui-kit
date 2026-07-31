import {
  ChunkStorageCode,
  ChunkStorageConfig,
  ChunkStorageFile,
  ChunkStorageService,
  ChunkUploadProgress,
} from "../types";

// Mengikuti config Resumable.js pada implementasi Angular:
// chunkSize: 1 * 512 * 512, simultaneousUploads: 3
const DEFAULT_CHUNK_SIZE = 1 * 512 * 512;
const DEFAULT_SIMULTANEOUS_UPLOADS = 3;

let globalChunkStorageConfig: ChunkStorageConfig | null = null;

export function setChunkStorageConfig(config: ChunkStorageConfig) {
  globalChunkStorageConfig = config;
}

function getConfig(): ChunkStorageConfig {
  if (!globalChunkStorageConfig) {
    throw new Error("Chunk storage config is not initialized");
  }
  return globalChunkStorageConfig;
}

function getAuthHeaders(config: ChunkStorageConfig): Record<string, string> {
  const token = config.accessTokenKey
    ? localStorage.getItem(config.accessTokenKey)
    : localStorage.getItem("ubud.oauth_access_token");

  return token
    ? { Accept: "application/json", Authorization: `Bearer ${token}` }
    : { Accept: "application/json" };
}

function normalizeFile(raw: any, fallback?: Partial<ChunkStorageFile>): ChunkStorageFile {
  const data = raw?.data ?? raw ?? {};
  return {
    ...data,
    id: data.id ?? fallback?.id ?? "",
    name: data.name ?? fallback?.name ?? "",
    download_link: data.download_link ?? data.downloadLink ?? data.download_file_link ?? data.downloadFileLink ?? undefined,
  };
}

export function createChunkStorageService(): ChunkStorageService {
  const config = getConfig();

  const chunkSize = config.chunkSize ?? DEFAULT_CHUNK_SIZE;
  const simultaneousUploads = config.simultaneousUploads ?? DEFAULT_SIMULTANEOUS_UPLOADS;

  async function uploadFile(
    storage: ChunkStorageCode,
    file: File,
    options?: { onProgress?: (progress: ChunkUploadProgress) => void },
  ): Promise<ChunkStorageFile> {
    const baseUrl = `${config.endpoint}/v1/storages/${storage}/files`;
    const authHeaders = getAuthHeaders(config);

    // Step 1: init upload → dapat fileId sebagai resumableIdentifier
    const initRes = await fetch(`${baseUrl}/init`, {
      method: "POST",
      headers: { ...authHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ name: file.name }),
    });

    const initData = await initRes.json().catch(() => null);
    if (!initRes.ok) {
      throw { error: true, message: initData?.message || initRes.statusText || "Gagal menginisialisasi upload file." };
    }

    const fileId: string | undefined = initData?.data?.id || initData?.id;
    if (!fileId) {
      throw { error: true, message: "ID file tidak ditemukan dari server." };
    }

    // Step 2: upload per chunk mengikuti protokol Resumable.js
    const totalChunks = Math.max(1, Math.ceil(file.size / chunkSize));
    let uploadedChunks = 0;

    const reportProgress = () => {
      options?.onProgress?.({
        percent: Math.round((uploadedChunks / totalChunks) * 100),
        uploadedChunks,
        totalChunks,
      });
    };
    reportProgress();

    const uploadChunk = async (chunkNumber: number) => {
      const start = (chunkNumber - 1) * chunkSize;
      const end = Math.min(start + chunkSize, file.size);
      const chunk = file.slice(start, end);

      const formData = new FormData();
      formData.append("file", chunk, file.name);
      formData.append("resumableChunkNumber", String(chunkNumber));
      formData.append("resumableTotalChunks", String(totalChunks));
      formData.append("resumableChunkSize", String(chunkSize));
      formData.append("resumableTotalSize", String(file.size));
      formData.append("resumableIdentifier", String(fileId));
      formData.append("resumableFilename", file.name);
      formData.append("resumableRelativePath", file.name);
      formData.append("resumableType", file.type || "application/octet-stream");
      formData.append("resumableCurrentChunkSize", String(end - start));

      const chunkRes = await fetch(`${baseUrl}/upload`, {
        method: "POST",
        headers: authHeaders,
        body: formData,
      });

      if (!chunkRes.ok) {
        throw { error: true, message: `Gagal mengupload chunk ${chunkNumber}/${totalChunks}.` };
      }

      uploadedChunks += 1;
      reportProgress();
    };

    // Worker terbatas (simultaneousUploads) mengambil chunk dari queue
    const queue = Array.from({ length: totalChunks }, (_, i) => i + 1);
    const processQueue = async () => {
      while (queue.length > 0) {
        const chunkNumber = queue.shift()!;
        await uploadChunk(chunkNumber);
      }
    };
    await Promise.all(Array.from({ length: Math.min(simultaneousUploads, totalChunks) }, () => processQueue()));

    // Step 3: complete upload → response metadata file final
    const completeRes = await fetch(`${baseUrl}/${fileId}/complete`, {
      method: "PATCH",
      headers: { ...authHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    const completeData = await completeRes.json().catch(() => null);
    if (!completeRes.ok) {
      throw { error: true, message: completeData?.message || completeRes.statusText || "Gagal menyelesaikan upload file." };
    }

    return normalizeFile(completeData, { id: fileId, name: file.name });
  }

  async function getFile(storage: ChunkStorageCode, fileId: string): Promise<ChunkStorageFile> {
    const authHeaders = getAuthHeaders(config);

    const res = await fetch(`${config.endpoint}/v1/storages/${storage}/files/${fileId}`, {
      method: "GET",
      headers: { ...authHeaders, "Content-Type": "application/json" },
    });

    const response = await res.json().catch(() => null);
    if (!res.ok) {
      throw { error: true, message: response?.message || res.statusText || "Gagal mengambil detail file." };
    }

    return normalizeFile(response);
  }

  return {
    config,
    uploadFile,
    getFile,
  };
}
