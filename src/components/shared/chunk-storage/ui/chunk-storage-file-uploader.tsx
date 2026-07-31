import { Button, Progress } from "@/components/shadcn";
import { cn } from "@/libs";
import { DocumentIcon, XMarkIcon } from "@heroicons/react/24/outline";
import React, { ChangeEvent, cloneElement, useEffect, useRef, useState } from "react";
import { useChunkStorage } from "../libs/use-chunk-storage";
import { ChunkStorageCode, ChunkStorageFile } from "../types";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

function getFileExtension(fileName: string): string {
  return fileName.slice(((fileName.lastIndexOf(".") - 1) >>> 0) + 2).toLowerCase();
}

function isImageFile(fileName: string, fileType?: string): boolean {
  if (fileType?.startsWith("image/")) return true;
  const imageExtensions = ["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg"];
  return imageExtensions.includes(getFileExtension(fileName));
}

function isAcceptedFile(file: File, accept?: string): boolean {
  if (!accept) return true;
  const patterns = accept
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (patterns.length === 0) return true;

  const extension = getFileExtension(file.name);

  for (const pattern of patterns) {
    if (pattern === "*" || pattern === "*/*") return true;
    if (pattern.endsWith("/*")) {
      const prefix = pattern.replace("/*", "/");
      if (file.type.startsWith(prefix)) return true;
    }
    if (pattern.startsWith(".")) {
      if (extension === pattern.replace(".", "").toLowerCase()) return true;
    }
    if (file.type === pattern) return true;
  }

  return false;
}

function buildAcceptLabel(accept?: string): string {
  if (!accept) return "Semua format";

  const mimeLabels: Record<string, string> = {
    "image/*": "Gambar",
    "image/jpeg": "JPG",
    "image/jpg": "JPG",
    "image/png": "PNG",
    "image/gif": "GIF",
    "image/webp": "WEBP",
    "image/svg+xml": "SVG",
    "application/pdf": "PDF",
    "application/msword": "DOC",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  };

  const extensionLabels: Record<string, string> = {
    jpg: "JPG",
    jpeg: "JPG",
    png: "PNG",
    gif: "GIF",
    webp: "WEBP",
    svg: "SVG",
    pdf: "PDF",
    doc: "DOC",
    docx: "DOCX",
  };

  const labels = accept
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith(".")) {
        const ext = part.replace(".", "").toLowerCase();
        return extensionLabels[ext] || ext.toUpperCase();
      }
      return mimeLabels[part] || part.toUpperCase();
    });

  return Array.from(new Set(labels)).join(", ");
}

export function ChunkStorageFileUploader({
  bucket,
  maxFiles = "indeterminate",
  accept = ".pdf, image/*",
  maxSize,
  initialFiles,
  initialLoading,
  onChange,
  asChild,
  children,
  label,
  helperText,
  required,
  disabled,
}: {
  /** Storage code tujuan upload (storages/{code}/files/...). */
  bucket: ChunkStorageCode;
  maxFiles?: number | "indeterminate";
  accept?: string;
  maxSize?: number;
  initialFiles?: ChunkStorageFile[];
  initialLoading?: boolean;
  onChange?: (data: { uploadedFiles: ChunkStorageFile[]; files?: File[] }) => void;
  asChild?: boolean;
  children?: React.ReactElement;
  label?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  const [loading, setLoading] = useState<boolean>(false);
  // null = tidak sedang upload → progress bar disembunyikan
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<ChunkStorageFile[] | undefined>(initialFiles || undefined);
  const [tempFiles, setTempFiles] = useState<File[] | undefined>(undefined);
  const [fileSizes, setFileSizes] = useState<Record<string, number>>({});
  // Preview lokal (object URL) untuk gambar yang belum punya download_link
  const [localPreviews, setLocalPreviews] = useState<Record<string, string>>({});
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    setLoading(initialLoading || false);
  }, [initialLoading]);

  useEffect(() => {
    setFiles(initialFiles || undefined);
    setTempFiles(initialFiles ? initialFiles.map((it) => new File([], it.name)) : undefined);
    setFileSizes(
      initialFiles
        ? Object.fromEntries(initialFiles.filter((it) => typeof it.size === "number").map((it) => [it.id, it.size as number]))
        : {},
    );
  }, [initialFiles]);

  // Revoke semua object URL saat unmount
  useEffect(() => {
    return () => {
      Object.values(localPreviews).forEach((url) => URL.revokeObjectURL(url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const storage = useChunkStorage();

  const remainingSlots = maxFiles === "indeterminate" ? Number.MAX_SAFE_INTEGER : Math.max(0, maxFiles - (files?.length || 0));
  const canUploadMore = remainingSlots > 0;

  const appendUploaded = (uploaded: ChunkStorageFile, source: File) => {
    setFiles((prev = []) => {
      if (asChild && maxFiles !== "indeterminate" && prev.length >= maxFiles) {
        const updated = [...prev];
        updated[updated.length - 1] = uploaded;
        return updated;
      }
      return [...prev, uploaded];
    });
    setTempFiles((prev = []) => {
      if (asChild && maxFiles !== "indeterminate" && prev.length >= maxFiles) {
        const updated = [...prev];
        updated[updated.length - 1] = source;
        return updated;
      }
      return [...prev, source];
    });
    setFileSizes((prev) => ({ ...prev, [uploaded.id]: source.size }));
    if (!uploaded.download_link && isImageFile(source.name, source.type)) {
      setLocalPreviews((prev) => ({ ...prev, [uploaded.id]: URL.createObjectURL(source) }));
    }
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    if (disabled || loading) return;
    if (!asChild && !canUploadMore) return;

    setError(null);

    // asChild dengan slot penuh → file terakhir digantikan (replace), lainnya dibatasi sisa slot
    const filesData = asChild ? Array.from(fileList).slice(0, 1) : Array.from(fileList).slice(0, remainingSlots);

    for (const file of filesData) {
      if (maxSize && file.size > maxSize) {
        setError(`Ukuran file ${file.name} melebihi batas maksimum ${formatBytes(maxSize)}.`);
        continue;
      }

      if (!isAcceptedFile(file, accept)) {
        setError(`Format file ${file.name} tidak didukung.`);
        continue;
      }

      setLoading(true);
      setProgress(0);

      try {
        const response = await storage.uploadFile(bucket, file, {
          onProgress: ({ percent }) => setProgress(percent),
        });

        if (response.id) {
          appendUploaded(response, file);
        }
      } catch (err: any) {
        setError(err?.message || `Gagal mengupload ${file.name}.`);
      } finally {
        // Progress bar hilang setelah upload selesai (sukses maupun gagal)
        setLoading(false);
        setProgress(null);
      }
    }

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFiles(event.target.files);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleRemoveFile = (index: number) => {
    const removed = files?.[index];
    if (removed && localPreviews[removed.id]) {
      URL.revokeObjectURL(localPreviews[removed.id]);
      setLocalPreviews((prev) => {
        const next = { ...prev };
        delete next[removed.id];
        return next;
      });
    }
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

  const openFileDialog = () => {
    if (disabled || loading) return;
    inputRef.current?.click();
  };

  const defaultHelperText =
    maxSize || accept ? `${maxSize ? `Ukuran maksimum ${formatBytes(maxSize)} • ` : ""}Format ${buildAcceptLabel(accept)}` : undefined;
  const displayHelperText = helperText ?? defaultHelperText;

  const progressBar =
    progress !== null ? (
      <div className="mt-2 flex items-center gap-3">
        <Progress value={progress} className="h-2 flex-1" />
        <span className="min-w-9 text-right text-xs font-medium text-gray-600 tabular-nums">{progress}%</span>
      </div>
    ) : null;

  const fileList =
    files && files.length > 0 ? (
      <div className="mt-3 space-y-3">
        {files.map((file, index) => {
          const previewUrl = file.download_link || localPreviews[file.id];
          const fileSize = fileSizes[file.id];

          return (
            <div key={`${file.id}-${index}`} className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3">
              {isImageFile(file.name, file.mime_type) && previewUrl ? (
                <div className="h-12 w-12 min-w-12 overflow-hidden rounded bg-gray-100">
                  <img src={previewUrl} alt={file.name} className="h-full w-full object-cover" />
                </div>
              ) : (
                <div className="flex h-12 w-12 min-w-12 items-center justify-center rounded bg-gray-100">
                  <DocumentIcon className="h-6 w-6 text-gray-500" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-gray-900">
                  {file.download_link ? (
                    <a
                      href={file.download_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-primary hover:underline"
                      onClick={(event) => event.stopPropagation()}
                    >
                      {file.name}
                    </a>
                  ) : (
                    file.name
                  )}
                </div>
                {fileSize !== undefined && <div className="text-xs text-gray-500">{formatBytes(fileSize)}</div>}
              </div>

              <button
                type="button"
                onClick={() => handleRemoveFile(index)}
                disabled={disabled || loading}
                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
          );
        })}
      </div>
    ) : null;

  if (asChild && children) {
    return (
      <>
        {cloneElement(children, {
          onClick: (e: any) => {
            children.props.onClick?.(e);
            openFileDialog();
          },
          disabled: disabled || loading || children.props.disabled,
          "data-loading": loading,
          "data-disabled": loading,
        })}

        {progressBar}

        {error && <div className="mt-2 text-xs text-red-500">{error}</div>}

        <input type="file" ref={inputRef} className="hidden" onChange={handleInputChange} disabled={disabled || loading} accept={accept} />
      </>
    );
  }

  return (
    <div className="w-full">
      {label && (
        <label className="mb-2 block text-sm font-medium text-gray-900">
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      {canUploadMore && (
        <div
          onClick={openFileDialog}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            "flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-dashed bg-white p-3 transition-colors",
            isDragging ? "border-primary bg-primary-50" : "border-gray-300 hover:border-gray-400",
            (disabled || loading) && "cursor-not-allowed opacity-60",
          )}
        >
          <div className="text-sm text-gray-600">
            Klik dan letakkan file di sini atau <span className="font-semibold text-primary">Pilih File</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || loading}
            onClick={(event) => {
              event.stopPropagation();
              openFileDialog();
            }}
            className="text-sm font-bold"
          >
            {loading ? (
              <span className="inline-block size-4 min-w-4 animate-spin rounded-full border-l-2 border-r-2 border-t-2 border-gray-900"></span>
            ) : null}
            Pilih File
          </Button>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept={accept}
            multiple={maxFiles !== 1}
            disabled={disabled || loading}
            onChange={handleInputChange}
          />
        </div>
      )}

      {displayHelperText && <div className="mt-2 text-xs text-gray-500">{displayHelperText}</div>}

      {progressBar}

      {error && <div className="mt-2 text-xs text-red-500">{error}</div>}

      {fileList}
    </div>
  );
}
