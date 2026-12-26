export type StorageBucket = string;

export interface StorageFile {
  id: string;
  name: string;
  mime_type?: string;
  size?: number;
  bucket?: StorageBucket;
  download_link?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

export type StorageConfig = {
  endpoint: string;
  accessTokenKey?: string;
  // When true, all storage calls target the admin-scoped API (/v1/admin/...).
  // Per-call isAdmin overrides still win over this default.
  isAdmin?: boolean;
}

export interface StorageService {
  config: StorageConfig;
  uploadFile: (bucket: StorageBucket, file: File, isAdmin?: boolean) => Promise<StorageFile>;
  getFile: (fileId: string, isAdmin?: boolean) => Promise<StorageFile>;
  getFiles: (fileIds: string[], isAdmin?: boolean) => Promise<StorageFile[]>;
}