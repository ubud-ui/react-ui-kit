export type ChunkStorageCode = string;

export interface ChunkStorageFile {
  id: string;
  name: string;
  mime_type?: string;
  size?: number;
  bucket_id?: string;
  download_link?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

export type ChunkStorageConfig = {
  /** Base URL storage service, mis. https://api.example.com/storage */
  endpoint: string;
  /** Nama key localStorage tempat token disimpan (bukan nilai tokennya). */
  accessTokenKey?: string;
  /** Ukuran per chunk dalam bytes. Default: 512 * 512 (256KB, mengikuti config Resumable.js). */
  chunkSize?: number;
  /** Jumlah chunk yang diupload paralel. Default: 3. */
  simultaneousUploads?: number;
};

export type ChunkUploadProgress = {
  /** Persentase 0-100 berdasarkan chunk yang sudah terupload. */
  percent: number;
  uploadedChunks: number;
  totalChunks: number;
};

export interface ChunkStorageService {
  config: ChunkStorageConfig;
  uploadFile: (
    storage: ChunkStorageCode,
    file: File,
    options?: { onProgress?: (progress: ChunkUploadProgress) => void },
  ) => Promise<ChunkStorageFile>;
  getFile: (storage: ChunkStorageCode, fileId: string) => Promise<ChunkStorageFile>;
}
