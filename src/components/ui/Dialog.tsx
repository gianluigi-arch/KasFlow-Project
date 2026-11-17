"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  className,
}: ModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Dialog Surface (Bottom drawer on mobile, centered dialog on desktop) */}
      <div
        className={cn(
          "relative w-full z-10 max-h-[90vh] overflow-y-auto rounded-t-3xl md:rounded-2xl bg-zinc-950/90 backdrop-blur-xl border border-white/[0.08] text-zinc-100 shadow-2xl p-6 md:max-w-lg transition-transform",
          className
        )}
      >
        {/* Mobile Pull Handle */}
        <div className="flex md:hidden justify-center -mt-2 mb-3">
          <div className="w-12 h-1.5 rounded-full bg-zinc-700/60" />
        </div>

        <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80 mb-4">
          <div>
            <h3 className="text-lg font-semibold text-zinc-100 tracking-tight">{title}</h3>
            {description && <p className="text-xs text-zinc-400 mt-0.5">{description}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
}

