import { createContext } from "react";
import { setChunkStorageConfig } from "../libs/chunk-storage-service";
import { ChunkStorageConfig as Config } from "../types";

export const ChunkStorageProviderContext = createContext<Config | null>(null);

export function ChunkStorageProvider({ config, children }: { children: React.ReactNode; config: Config }) {
  setChunkStorageConfig({
    ...config,
  });

  return (
    <ChunkStorageProviderContext.Provider
      value={{
        ...config,
      }}
    >
      {children}
    </ChunkStorageProviderContext.Provider>
  );
}
