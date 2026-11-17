"use client";

import React, { useState, useEffect, useRef } from "react";
import { Modal } from "@/components/ui/Dialog";
import { Mic, MicOff, Check, Sparkles, AlertCircle } from "lucide-react";
import { parseVoiceInput, ParsedVoiceResult } from "@/lib/voiceNLP";
import { saveTransaction } from "@/lib/storage";
import { formatRupiah } from "@/lib/utils";
import { toast } from "sonner";

interface VoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function VoiceModal({ isOpen, onClose, onSuccess }: VoiceModalProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [parsed, setParsed] = useState<ParsedVoiceResult | null>(null);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setIsSupported(false);
      }
    }
  }, []);

  const startListening = () => {
    if (!isSupported) {
      toast.error("Web Speech API tidak didukung pada browser ini. Silakan ketik perintah suara secara manual.");
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "id-ID";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript("");
      setParsed(null);
    };

    recognition.onresult = (event: any) => {
      let current = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        current += event.results[i][0].transcript;
      }
      setTranscript(current);
      if (current.trim()) {
        const res = parseVoiceInput(current);
        setParsed(res);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn("Speech recognition error:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const handleManualTranscriptChange = (text: string) => {
    setTranscript(text);
    if (text.trim()) {
      setParsed(parseVoiceInput(text));
    } else {
      setParsed(null);
    }
  };

  const handleSave = () => {
    if (!parsed || parsed.amount <= 0) {
      toast.error("Nominal transaksi belum terdeteksi. Silakan coba lagi.");
      return;
    }

    saveTransaction({
      type: parsed.type,
      amount: parsed.amount,
      category: parsed.category,
      description: parsed.description,
      date: new Date().toISOString().split("T")[0],
      source: "voice",
    });

    toast.success(`Tersimpan: ${parsed.description} (${formatRupiah(parsed.amount)})`);
    onClose();
    if (onSuccess) onSuccess();
  };

  // Reset when opened
  useEffect(() => {
    if (isOpen) {
      setTranscript("");
      setParsed(null);
      setIsListening(false);
    } else {
      stopListening();
    }
  }, [isOpen]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Rekam Suara (Voice NLP)"
      description="Sebutkan pengeluaran dalam bahasa Indonesia (contoh: 'Beli bensin pertamax 50 ribu')"
    >
      <div className="space-y-5">
        {/* Mic Visualizer & Trigger */}
        <div className="flex flex-col items-center justify-center py-6">
          <div className="relative">
            {isListening && (
              <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" />
            )}
            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-95 ${
                isListening
                  ? "bg-rose-500 text-white shadow-rose-500/30"
                  : "bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-emerald-500/30"
              }`}
            >
              {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>
          </div>
          <p className="text-xs font-mono text-zinc-400 mt-4">
            {isListening ? "Mendengarkan... Tekan untuk berhenti" : "Ketuk mikrofon untuk mulai bicara"}
          </p>
        </div>

        {/* Live / Manual Transcript input */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center justify-between">
            <span>Teks Terdeteksi</span>
            {!isSupported && (
              <span className="text-amber-400 text-[11px] flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Input Teks
              </span>
            )}
          </label>
          <textarea
            rows={2}
            value={transcript}
            onChange={(e) => handleManualTranscriptChange(e.target.value)}
            placeholder="Atau ketik di sini: contoh 'makan siang padang 35 ribu'..."
            className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 text-sm"
          />
        </div>

        {/* NLP Parsed Result Preview */}
        {parsed && (
          <div className="p-4 rounded-xl bg-zinc-950/80 border border-emerald-500/20 space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hasil Analisis NLP:</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-zinc-500 block">Kategori</span>
                <span className="font-semibold text-zinc-200">{parsed.category}</span>
              </div>
              <div>
                <span className="text-zinc-500 block">Nominal Terdeteksi</span>
                <span className="font-bold text-emerald-400 font-mono text-sm">
                  {formatRupiah(parsed.amount)}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-zinc-500 block">Keterangan Item</span>
                <span className="text-zinc-300 font-medium">{parsed.description}</span>
              </div>
            </div>
          </div>
        )}

        {/* Action Button */}
        <div>
          <button
            type="button"
            disabled={!parsed || parsed.amount <= 0}
            onClick={handleSave}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 font-semibold text-sm transition shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>Simpan Transaksi</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}

