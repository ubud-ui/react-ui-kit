import { createContext } from "react";
import { setStorageConfig } from "../libs/storage-service";
import { StorageConfig as Config } from "../types";

export const StorageProviderContext = createContext<Config | null>(null);

export function StorageProvider({ config, children }: { children: React.ReactNode; config: Config }) {
  setStorageConfig({
    ...config,
  });

  return (
    <StorageProviderContext.Provider
      value={{
        ...config,
      }}
    >
      {children}
    </StorageProviderContext.Provider>
  );
}
