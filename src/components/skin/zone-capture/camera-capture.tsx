"use client";

import * as React from "react";
import { Camera, RotateCcw, AlertCircle } from "lucide-react";
import imageCompression from "browser-image-compression";
import type { ProcessedImage } from "@/components/ui/file-upload";

interface CameraCaptureProps {
  onCapture: (image: ProcessedImage) => void;
  tips?: string[];
}

type CameraState = "initializing" | "ready" | "captured" | "error";

export function CameraCapture({ onCapture, tips = [] }: CameraCaptureProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);

  const [cameraState, setCameraState] =
    React.useState<CameraState>("initializing");
  const [capturedPreview, setCapturedPreview] = React.useState<string | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  // Start camera on mount
  React.useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraState("initializing");
    setErrorMessage(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraState("ready");
      }
    } catch (error) {
      console.error("Camera error:", error);
      setCameraState("error");

      if (error instanceof Error) {
        if (error.name === "NotAllowedError") {
          setErrorMessage(
            "Camera access denied. Please allow camera access and try again.",
          );
        } else if (error.name === "NotFoundError") {
          setErrorMessage("No camera found. Please use the upload option.");
        } else if (error.name === "NotReadableError") {
          setErrorMessage(
            "Camera is in use by another app. Please close it and try again.",
          );
        } else {
          setErrorMessage(
            "Could not access camera. Please use the upload option.",
          );
        }
      }
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const capture = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Get preview URL
    const previewUrl = canvas.toDataURL("image/jpeg", 0.9);
    setCapturedPreview(previewUrl);
    setCameraState("captured");

    // Stop camera stream to show captured image
    stopCamera();
  };

  const retake = () => {
    setCapturedPreview(null);
    startCamera();
  };

  const confirm = async () => {
    if (!canvasRef.current) return;

    try {
      // Convert canvas to blob
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvasRef.current?.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Failed to create blob"));
          },
          "image/jpeg",
          0.9,
        );
      });

      // Create file from blob
      const file = new File([blob], `capture-${Date.now()}.jpg`, {
        type: "image/jpeg",
      });

      // Compress the image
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

      const processedImage: ProcessedImage = {
        file: compressedFile,
        preview,
        base64,
      };

      onCapture(processedImage);
    } catch (error) {
      console.error("Error processing capture:", error);
      setErrorMessage("Failed to process image. Please try again.");
    }
  };

  return (
    <div className="space-y-4">
      {/* Camera View / Captured Preview */}
      <div className="relative aspect-[4/3] bg-black rounded-lg overflow-hidden">
        {cameraState === "error" ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-400 mb-4" />
            <p className="text-white text-sm">{errorMessage}</p>
          </div>
        ) : cameraState === "captured" && capturedPreview ? (
          <img
            src={capturedPreview}
            alt="Captured"
            className="w-full h-full object-cover"
          />
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ transform: "scaleX(-1)" }} // Mirror for selfie camera
            />
            {cameraState === "initializing" && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              </div>
            )}
          </>
        )}

        {/* Hidden canvas for capturing */}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Controls */}
      {cameraState === "error" ? (
        <button
          onClick={startCamera}
          className="w-full py-3 px-4 bg-black text-white rounded-lg font-medium hover:bg-black/90 transition-colors flex items-center justify-center gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          Try Again
        </button>
      ) : cameraState === "captured" ? (
        <div className="flex gap-3">
          <button
            onClick={retake}
            className="flex-1 py-3 px-4 bg-[#f5f5f5] text-[#666] rounded-lg font-medium hover:bg-[#eaeaea] transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Retake
          </button>
          <button
            onClick={confirm}
            className="flex-1 py-3 px-4 bg-black text-white rounded-lg font-medium hover:bg-black/90 transition-colors"
          >
            Use Photo
          </button>
        </div>
      ) : (
        <button
          onClick={capture}
          disabled={cameraState !== "ready"}
          className="w-full py-3 px-4 bg-black text-white rounded-lg font-medium hover:bg-black/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Camera className="h-5 w-5" />
          Capture
        </button>
      )}

      {/* Tips - only show when camera is ready */}
      {cameraState === "ready" && tips.length > 0 && (
        <div className="p-4 bg-[#fafafa] rounded-lg">
          <p className="text-sm font-medium text-black mb-2">Tips:</p>
          <ul className="space-y-1">
            {tips.map((tip, index) => (
              <li
                key={index}
                className="text-sm text-[#666] flex items-start gap-2"
              >
                <span className="text-[#999]">•</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
