import { StorageBucket, StorageConfig, StorageFile, StorageService } from "../types";

let globalStorageConfig: StorageConfig | null = null;

export function setStorageConfig(config: StorageConfig) {
  globalStorageConfig = config;
}

function getConfig(): StorageConfig {
  if (!globalStorageConfig) {
    throw new Error("Storage config is not initialized");
  }
  return globalStorageConfig as any;
}

export function createStorageService(): StorageService {
  const config = getConfig();

  function uploadFile(bucket: StorageBucket, file: File, isAdmin?: boolean): Promise<StorageFile> {
    return new Promise(async (resolve, reject) => {
      const formData = new FormData();
      formData.append("file", file);

      const token = config.accessTokenKey ? localStorage.getItem(config.accessTokenKey) : localStorage.getItem("ubud.oauth_access_token");

      const path = isAdmin
        ? `/v1/admin/buckets/${bucket}/files/upload`
        : `/v1/buckets/${bucket}/files/upload`;

      const res = await fetch(`${config.endpoint}${path}`, {
        method: "POST",
        headers: token ? {
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`
        } : {
          "Accept": "application/json",
        },
        body: formData,
      });

      const response = await res.json().catch(() => reject());

      if (!res.ok && !response.data) {
        const message = response?.message || res.statusText || "Unknown error";

        reject({ error: true, message: message });
        return;
      }

      return resolve(response.data);
    });
  }

  function getFile(fileId: string): Promise<StorageFile> {
    return new Promise(async (resolve, reject) => {
      const token = config.accessTokenKey ? localStorage.getItem(config.accessTokenKey) : localStorage.getItem("ubud.oauth_access_token");

      const res = await fetch(`${config.endpoint}/v1/files/${fileId}`, {
        method: "GET",
        headers: token ? {
          "Accept": "application/json",
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        } : {
          "Accept": "application/json",
          "Content-Type": "application/json",
        },
      });

      const response = await res.json().catch(() => reject());

      if (!res.ok && !response.data) {
        const message = response?.message || res.statusText || "Unknown error";

        reject({ error: true, message: message });
        return;
      }

      return resolve(response.data);
    });
  }

  function getFiles(fileIds: string[]): Promise<StorageFile[]> {
    return new Promise(async (resolve, reject) => {
      const token = config.accessTokenKey ? localStorage.getItem(config.accessTokenKey) : localStorage.getItem("ubud.oauth_access_token");

      const res = await fetch(`${config.endpoint}/v1/files/download-links`, {
        method: "POST",
        headers: token ? {
          "Accept": "application/json",
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        } : {
          "Accept": "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          file_ids: fileIds,
        }),
      });

      const response = await res.json().catch(() => reject());

      if (!res.ok && !response.data) {
        const message = response?.message || res.statusText || "Unknown error";

        reject({ error: true, message: message });
        return;
      }

      return resolve(response.data);
    });
  }

  return {
    config,
    uploadFile,
    getFile,
    getFiles,
  }
}