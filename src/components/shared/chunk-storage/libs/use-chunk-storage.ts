import { useRef } from "react";
import { ChunkStorageService } from "../types";
import { createChunkStorageService } from "./chunk-storage-service";

export function useChunkStorage(): ChunkStorageService {
  const clientRef = useRef<ChunkStorageService | null>();

  if (!clientRef.current) {
    clientRef.current = createChunkStorageService();
  }

  return clientRef.current;
}
