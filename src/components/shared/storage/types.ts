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
}

export interface StorageService {
  config: StorageConfig;
  uploadFile: (bucket: StorageBucket, file: File, isAdmin?: boolean) => Promise<StorageFile>;
  getFile: (fileId: string) => Promise<StorageFile>;
  getFiles: (fileIds: string[]) => Promise<StorageFile[]>;
}