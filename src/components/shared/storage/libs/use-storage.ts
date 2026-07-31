import { useRef } from "react";
import { StorageService } from "../types";
import { createStorageService } from "./storage-service";

export function useStorage(): StorageService {
  const clientRef = useRef<StorageService | null>();

  if (!clientRef.current) {
    clientRef.current = createStorageService();
  }

  return clientRef.current;
}
