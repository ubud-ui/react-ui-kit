import { useCallback, useEffect, useRef, useState } from "react";
import { StorageFile } from "../types";
import { useStorage } from "./use-storage";

export function useStorageFiles(fileIds: string[]) {
  const storage = useStorage();
  const [files, setFiles] = useState<StorageFile[]>([]);
  const [loading, setLoading] = useState(false);

  const lastKeyRef = useRef<string | null>(null);

  const key = fileIds.join(",");

  const fetchFiles = useCallback(async () => {
    if (!fileIds.length) {
      setFiles([]);
      return;
    }

    setLoading(true);
    try {
      const result = await storage.getFiles(fileIds);
      setFiles(result);
    } finally {
      setLoading(false);
    }
  }, [key, storage]);

  useEffect(() => {
    if (lastKeyRef.current === key) return;

    lastKeyRef.current = key;
    fetchFiles();
  }, [key, fetchFiles]);

  const refetch = useCallback(async () => {
    lastKeyRef.current = null;
    await fetchFiles();
  }, [fetchFiles]);

  return {
    files,
    loading,
    refetch,
  };
}