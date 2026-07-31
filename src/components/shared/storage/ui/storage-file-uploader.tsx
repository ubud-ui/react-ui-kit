import { Button } from "@/components/shadcn";
import { cn } from "@/libs";
import { ArrowDownTrayIcon, ArrowUpTrayIcon, XMarkIcon } from "@heroicons/react/24/outline";
import React, { ChangeEvent, cloneElement, useEffect, useRef, useState } from "react";
import { useStorage } from "../libs/use-storage";
import { StorageBucket, StorageFile } from "../types";

export function StorageFileUploader({
  bucket,
  maxFiles = "indeterminate",
  accept = ".pdf, image/*",
  maxSize,
  initialFiles,
  initialLoading,
  onChange,
  asChild,
  children,
  isAdmin,
}: {
  bucket: StorageBucket;
  maxFiles?: number | "indeterminate";
  accept?: string;
  maxSize?: number;
  initialFiles?: StorageFile[];
  initialLoading?: boolean;
  onChange?: (data: { uploadedFiles: StorageFile[]; files?: File[] }) => void;
  asChild?: boolean;
  children?: React.ReactElement;
  isAdmin?: boolean;
}) {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<StorageFile[] | undefined>(initialFiles || undefined);
  const [tempFiles, setTempFiles] = useState<File[] | undefined>(undefined);

  useEffect(() => {
    setLoading(initialLoading || false);
  }, [initialLoading]);

  useEffect(() => {
    setFiles(initialFiles || undefined);
    setTempFiles(initialFiles ? initialFiles.map((it) => new File([], it.name)) : undefined);
  }, [initialFiles]);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const storage = useStorage();

  const bytesToMB = (bytes: number, precision = 2): number => {
    if (!bytes || bytes < 0) return 0;
    return +(bytes / (1024 * 1024)).toFixed(precision);
  };

  const isFilesLengthEqualWithMaxFiles = () => {
    return maxFiles !== "indeterminate" && (files?.length || 0) >= maxFiles;
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    if (!asChild && isFilesLengthEqualWithMaxFiles()) return;

    const filesData = Array.from(selectedFiles);

    if (maxSize && filesData[0].size > maxSize) {
      setError(`Ukuran file (${bytesToMB(filesData[0].size)} MB) tidak boleh lebih dari ${bytesToMB(maxSize)} MB`);
      return;
    } else {
      setError(null);
    }

    setLoading(true);

    const response = await storage.uploadFile(bucket, filesData[0], isAdmin);
    if (response.id) {
      setLoading(false);
      setFiles((prev = []) => {
        if (asChild && maxFiles !== "indeterminate" && prev.length >= maxFiles) {
          const updated = [...prev];
          updated[updated.length - 1] = response;
          return updated;
        }

        return [...prev, response];
      });
      setTempFiles((prev = []) => {
        if (asChild && maxFiles !== "indeterminate" && prev.length >= maxFiles) {
          const updated = [...prev];
          updated[updated.length - 1] = filesData[0];
          return updated;
        }

        return [...prev, filesData[0]];
      });
    } else {
      setLoading(false);
    }

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleRemoveFile = (index: number) => {
    setFiles((prev) => {
      if (!prev) return prev;
      return prev.filter((_, i) => i !== index);
    });
    setTempFiles((prev) => {
      if (!prev) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  useEffect(() => {
    if (onChange) {
      onChange({
        uploadedFiles: files || [],
        files: tempFiles || [],
      });
    }
  }, [files]);

  const handleTriggerClick = () => {
    if (loading) return;
    inputRef.current?.click();
  };

  if (asChild && children) {
    return (
      <>
        {cloneElement(children, {
          onClick: (e: any) => {
            children.props.onClick?.(e);
            handleTriggerClick();
          },
          disabled: loading || children.props.disabled,
          "data-loading": loading,
          "data-disabled": loading,
        })}

        {error ? <div className="mt-2 bg-red-50 text-red-700 py-2 px-3 rounded-xl flex items-start gap-4">{error}</div> : null}

        <input type="file" ref={inputRef} className="hidden" onChange={handleFileChange} disabled={loading} accept={accept} />
      </>
    );
  }

  return (
    <div className="relative rounded-xl bg-white border border-input p-2">
      <div
        className={cn(
          "bg-gray-100 rounded-xl p-4 flex items-start gap-2 relative",
          isFilesLengthEqualWithMaxFiles() || loading ? "opacity-60" : "hover:opacity-80",
        )}
      >
        <div className="flex-1">
          <h4 className="text-base font-semibold">Upload file</h4>
          <p className="text-sm mt-1 text-gray-700 hidden sm:block">Klik atau drag file untuk mengupload dengan tipe: {accept}</p>
          <p className="text-sm mt-1 text-gray-700 block sm:hidden">Tipe file: {accept}</p>
          {maxSize && <div className="text-xs text-gray-500 mt-2">Ukuran maksimal: {bytesToMB(maxSize)} MB</div>}
        </div>
        <Button size="sm" className="font-bold text-sm mt-2" variant="outline">
          {loading ? (
            <span className="size-5 min-w-5 rounded-full border-t-2 border-l-2 border-r-2 border-gray-900 inline-block animate-spin"></span>
          ) : (
            <ArrowUpTrayIcon className="size-5 min-w-5" />
          )}
          <span className="hidden sm:inline-block">Upload</span>
        </Button>
        <input
          type="file"
          ref={inputRef}
          className="absolute top-0 left-0 w-full h-full cursor-pointer opacity-0"
          onChange={handleFileChange}
          disabled={isFilesLengthEqualWithMaxFiles() || loading}
          accept={accept}
        />
      </div>
      {error ? <div className="mt-2 bg-red-50 text-red-700 py-2 px-3 rounded-xl flex items-start gap-4">{error}</div> : null}
      {files && files.length > 0 && (
        <div className="mt-2 space-y-1">
          {files.map((file, index) => {
            return (
              <div key={file.name + "-" + index} className="bg-primary-50 py-2 px-3 rounded-xl flex items-start gap-4">
                <div className="flex-1 space-y-1">
                  <h4 className="font-medium text-sm">
                    {file.download_link ? (
                      <>
                        <a href={file.download_link} target="_blank" className="hover:underline inline-flex items-center gap-1">
                          <ArrowDownTrayIcon className="size-4 min-w-4" />
                          <span>{file.name}</span>
                        </a>
                      </>
                    ) : (
                      <>{file.name}</>
                    )}
                  </h4>
                  <p className="text-xs text-gray-500">{file.mime_type}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs size-6 min-w-5"
                  onClick={() => handleRemoveFile(index)}
                  disabled={loading}
                >
                  <XMarkIcon className="size-4" />
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
