"use client";

import * as React from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X } from "lucide-react";
import imageCompression from "browser-image-compression";
import { cn } from "@/lib/utils";

export interface ProcessedImage {
  file: File;
  preview: string;
  base64: string;
}

interface FileUploadProps {
  onUpload: (images: ProcessedImage[]) => void;
  maxFiles?: number;
  maxSizeMB?: number;
  label?: React.ReactNode;
  sublabel?: string;
  value?: ProcessedImage[];
  className?: string;
}

async function processImage(file: File): Promise<ProcessedImage> {
  // Compress image
  const options = {
    maxSizeMB: 1,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
  };

  const compressedFile = await imageCompression(file, options);
  const preview = URL.createObjectURL(compressedFile);

  // Convert to base64
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(",")[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(compressedFile);
  });

  return {
    file: compressedFile,
    preview,
    base64,
  };
}

export function FileUpload({
  onUpload,
  maxFiles = 1,
  maxSizeMB = 10,
  label = "Drag & drop image",
  sublabel = "or click to browse",
  value = [],
  className,
}: FileUploadProps) {
  const [isProcessing, setIsProcessing] = React.useState(false);

  const onDrop = React.useCallback(
    async (acceptedFiles: File[]) => {
      setIsProcessing(true);
      try {
        const filesToProcess = acceptedFiles.slice(0, maxFiles - value.length);
        const processed = await Promise.all(filesToProcess.map(processImage));
        onUpload([...value, ...processed]);
      } catch (error) {
        console.error("Error processing images:", error);
      } finally {
        setIsProcessing(false);
      }
    },
    [onUpload, maxFiles, value],
  );

  const removeImage = (index: number) => {
    const newValue = [...value];
    URL.revokeObjectURL(newValue[index].preview);
    newValue.splice(index, 1);
    onUpload(newValue);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp"],
    },
    maxFiles: maxFiles - value.length,
    maxSize: maxSizeMB * 1024 * 1024,
    disabled: isProcessing || value.length >= maxFiles,
  });

  return (
    <div className={cn("space-y-4", className)}>
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
          isDragActive
            ? "border-[var(--accent)] bg-sky-50"
            : "border-[var(--border)] hover:border-[var(--border-hover)]",
          (isProcessing || value.length >= maxFiles) &&
            "opacity-50 cursor-not-allowed",
        )}
      >
        <input {...getInputProps()} />
        {isProcessing ? (
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
            <p className="text-sm text-[var(--text-secondary)]">
              Processing...
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Upload className="h-10 w-10 text-[var(--text-muted)]" />
            <p className="text-sm text-black">{label}</p>
            <p className="text-xs text-[var(--text-secondary)]">{sublabel}</p>
            <p className="text-xs text-[var(--text-muted)]">
              PNG, JPG up to {maxSizeMB}MB
            </p>
          </div>
        )}
      </div>

      {/* Preview grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {value.map((image, index) => (
            <div key={index} className="relative group">
              <img
                src={image.preview}
                alt={`Upload ${index + 1}`}
                className="w-full aspect-square object-cover rounded-lg border border-[var(--border)]"
              />
              <button
                onClick={() => removeImage(index)}
                className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
