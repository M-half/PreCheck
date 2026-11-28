"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
  title: string;
}

export function CameraCaptureModal({
  isOpen,
  onClose,
  onCapture,
  title,
}: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  // Stop camera stream safely
  const stopStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  // Start camera stream
  const startCamera = useCallback(async (mode: "environment" | "user") => {
    setIsLoading(true);
    setCameraError(null);
    stopStream();

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Browser Anda tidak mendukung akses kamera langsung.");
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal membuka kamera. Pastikan izin kamera telah diberikan di browser.";
      setCameraError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [stopStream]);

  // Handle modal open/close lifecycle
  useEffect(() => {
    if (isOpen) {
      setCapturedBlob(null);
      setCapturedPreview(null);
      startCamera(facingMode);
    } else {
      stopStream();
    }

    return () => {
      stopStream();
    };
  }, [isOpen, facingMode, startCamera, stopStream]);

  // Shutter / Capture current frame
  const takeSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setCapturedBlob(blob);
        setCapturedPreview(URL.createObjectURL(blob));
      },
      "image/jpeg",
      0.92
    );
  };

  // Retake photo
  const handleRetake = () => {
    if (capturedPreview) {
      URL.revokeObjectURL(capturedPreview);
    }
    setCapturedBlob(null);
    setCapturedPreview(null);
  };

  // Confirm photo and convert to File
  const handleConfirm = () => {
    if (!capturedBlob) return;

    const fileName = `precheck-foto-${Date.now()}.jpg`;
    const file = new File([capturedBlob], fileName, { type: "image/jpeg" });

    onCapture(file);
    handleClose();
  };

  const handleClose = () => {
    handleRetake();
    stopStream();
    onClose();
  };

  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-4">
      <div className="relative flex flex-col w-full max-w-xl max-h-[95vh] rounded-3xl bg-slate-950 border border-slate-800 text-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800/80 bg-slate-900/90 z-20">
          <div className="flex items-center gap-2">
            <span className="text-xl">📸</span>
            <div>
              <h3 className="font-bold text-sm text-slate-100">
                Kamera Produk: {title}
              </h3>
              <p className="text-[11px] text-teal-400">
                Gunakan garis bantu simetri untuk meluruskan pakaian
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="rounded-full p-2 text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            aria-label="Tutup Kamera"
          >
            ✕
          </button>
        </div>

        {/* Viewfinder Video / Canvas Area */}
        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[380px] max-h-[60vh] overflow-hidden select-none">
          {cameraError ? (
            <div className="p-6 text-center max-w-sm">
              <span className="text-4xl block mb-3">⚠️</span>
              <h4 className="font-bold text-rose-400 text-sm mb-1">
                Kamera Tidak Dapat Diakses
              </h4>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                {cameraError}
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => startCamera(facingMode)}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold transition"
                >
                  Coba Akses Lagi
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
                >
                  Gunakan Unggah File Biasa
                </button>
              </div>
            </div>
          ) : capturedPreview ? (
            /* Captured Snapshot Preview */
            <div className="relative w-full h-full flex items-center justify-center bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={capturedPreview}
                alt="Hasil Jepretan Kamera"
                className="max-h-[60vh] w-auto object-contain"
              />

              {/* Symmetry Grid Overlay over Preview */}
              {showGrid && (
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-0 grid grid-cols-3">
                    <div className="border-r border-teal-400/30"></div>
                    <div className="border-r border-teal-400/30"></div>
                  </div>
                  <div className="absolute inset-0 grid grid-rows-3">
                    <div className="border-b border-teal-400/30"></div>
                    <div className="border-b border-teal-400/30"></div>
                  </div>
                  <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-rose-500/80 -translate-x-1/2"></div>
                  <div className="absolute left-0 right-0 top-1/3 h-0.5 bg-amber-400/70"></div>
                </div>
              )}
            </div>
          ) : (
            /* Live Camera Stream */
            <div className="relative w-full h-full flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="max-h-[60vh] w-full object-contain"
              />

              {/* Real-Time Live Symmetry Viewfinder Grid */}
              {showGrid && (
                <div className="absolute inset-0 pointer-events-none">
                  {/* 3x3 Grid */}
                  <div className="absolute inset-0 grid grid-cols-3">
                    <div className="border-r border-teal-400/35"></div>
                    <div className="border-r border-teal-400/35"></div>
                  </div>
                  <div className="absolute inset-0 grid grid-rows-3">
                    <div className="border-b border-teal-400/35"></div>
                    <div className="border-b border-teal-400/35"></div>
                  </div>

                  {/* Red Center Vertical Axis Line */}
                  <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-rose-500/85 -translate-x-1/2 shadow-xs"></div>

                  {/* Yellow Shoulder Balance Line */}
                  <div className="absolute left-0 right-0 top-1/3 h-0.5 bg-amber-400/75 shadow-xs"></div>

                  {/* Viewfinder Framing Corners */}
                  <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-teal-400"></div>
                  <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-teal-400"></div>
                  <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-teal-400"></div>
                  <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-teal-400"></div>

                  {/* Center Target Dot */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                    <div className="w-full h-px bg-white/80"></div>
                    <div className="h-full w-px bg-white/80 absolute"></div>
                  </div>

                  {/* Live Hint Floating Chip */}
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-md px-3 py-1 rounded-full border border-teal-500/40 text-[10px] text-teal-200 font-medium whitespace-nowrap shadow-md">
                    🎯 Sejajarkan kerah di garis merah & pundak di garis kuning
                  </div>
                </div>
              )}

              {isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70">
                  <div className="animate-spin text-3xl mb-2">🔄</div>
                  <p className="text-xs text-slate-300">Menghubungkan ke kamera...</p>
                </div>
              )}
            </div>
          )}

          {/* Hidden Canvas for snapshot drawing */}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Bottom Action Bar */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-3 z-20">
          {/* Left: Grid Toggle */}
          <button
            type="button"
            onClick={() => setShowGrid(!showGrid)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              showGrid
                ? "bg-teal-900/80 text-teal-300 border border-teal-600/50"
                : "bg-slate-800 text-slate-400 hover:text-white border border-slate-700"
            }`}
          >
            <span>📐</span>
            <span>Grid {showGrid ? "Aktif" : "Mati"}</span>
          </button>

          {/* Center: Shutter Button or Confirm/Retake */}
          {capturedPreview ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRetake}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
              >
                🔄 Foto Ulang
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-lg transition cursor-pointer flex items-center gap-1.5"
              >
                <span>✓</span>
                <span>Gunakan Foto Ini</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={takeSnapshot}
              disabled={isLoading || !!cameraError}
              className="relative flex items-center justify-center h-16 w-16 rounded-full bg-white hover:bg-slate-100 text-slate-900 shadow-xl transition cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group"
              aria-label="Ambil Foto"
            >
              <div className="h-13 w-13 rounded-full border-2 border-slate-950 flex items-center justify-center">
                <div className="h-10 w-10 rounded-full bg-teal-600 group-hover:bg-teal-700 transition"></div>
              </div>
            </button>
          )}

          {/* Right: Switch Front/Back Camera */}
          <button
            type="button"
            onClick={toggleFacingMode}
            disabled={isLoading || !!capturedPreview}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40"
            title="Ganti kamera belakang/depan"
          >
            <span>🔄</span>
            <span className="hidden sm:inline">
              {facingMode === "environment" ? "Kamera Belakang" : "Kamera Depan"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
