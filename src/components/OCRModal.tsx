"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Dialog";
import { Upload, ScanLine, Loader2, Check, Store, Calendar, CreditCard } from "lucide-react";
import { processReceiptImage, OCRReceiptResult } from "@/lib/receiptOCR";
import { saveTransaction } from "@/lib/storage";
import { formatRupiah } from "@/lib/utils";
import { toast } from "sonner";

interface OCRModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function OCRModal({ isOpen, onClose, onSuccess }: OCRModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [result, setResult] = useState<OCRReceiptResult | null>(null);

  // Editable fields
  const [merchant, setMerchant] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Belanja Harian");
  const [date, setDate] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setImagePreview(dataUrl);
      setIsProcessing(true);
      try {
        const parsed = await processReceiptImage(dataUrl);
        setResult(parsed);
        setMerchant(parsed.merchantName);
        setAmount(parsed.totalAmount > 0 ? parsed.totalAmount.toString() : "");
        setCategory(parsed.category);
        setDate(parsed.date);
      } catch (err) {
        console.error("OCR error:", err);
        toast.error("Gagal membaca teks struk. Anda dapat mengisi nominal manual.");
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const parsedAmount = parseInt(amount.replace(/[^0-9]/g, ""), 10);
    if (!parsedAmount || parsedAmount <= 0) {
      toast.error("Nominal total belum valid");
      return;
    }

    saveTransaction({
      type: "expense",
      amount: parsedAmount,
      category,
      description: merchant || "Struk Pembelian",
      date: date || new Date().toISOString().split("T")[0],
      source: "ocr",
    });

    toast.success(`Struk tersimpan: ${merchant} (${formatRupiah(parsedAmount)})`);
    onClose();
    if (onSuccess) onSuccess();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Scan Struk Pembelian (OCR)"
      description="Unggah atau ambil foto struk belanja untuk deteksi nominal otomatis secara offline."
    >
      <div className="space-y-4">
        {/* Upload Dropzone */}
        {!imagePreview && (
          <label className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed border-zinc-800 hover:border-emerald-500/50 hover:bg-zinc-950/50 cursor-pointer transition">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
              <ScanLine className="w-7 h-7" />
            </div>
            <p className="text-sm font-semibold text-zinc-200">Pilih Foto Struk / Ambil Gambar</p>
            <p className="text-xs text-zinc-500 mt-1">Format JPG, PNG, atau WEBP</p>
          </label>
        )}

        {/* Processing State */}
        {isProcessing && (
          <div className="flex flex-col items-center justify-center py-8 space-y-3">
            <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
            <p className="text-sm font-medium text-zinc-300">Memindai karakter struk via Tesseract.js...</p>
            <p className="text-xs text-zinc-500 font-mono">100% diproses langsung di peramban Anda</p>
          </div>
        )}

        {/* Image preview & Parsed form */}
        {imagePreview && !isProcessing && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <img
                src={imagePreview}
                alt="Receipt Preview"
                className="w-14 h-14 object-cover rounded-lg border border-zinc-800 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-zinc-400">Gambar struk terpilih</p>
                <label className="text-xs text-emerald-400 hover:underline cursor-pointer">
                  Ganti Foto
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Merchant */}
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1 flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-zinc-500" />
                <span>Nama Toko / Merchant</span>
              </label>
              <input
                type="text"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                placeholder="Contoh: Indomaret Point"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Total Amount */}
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-zinc-500" />
                <span>Total Tagihan (Rp)</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="0"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 font-mono text-base font-semibold focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Category & Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Kategori
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-emerald-500"
                >
                  <option value="Belanja Harian">Belanja Harian</option>
                  <option value="Makan & Minum">Makan & Minum</option>
                  <option value="Transportasi">Transportasi</option>
                  <option value="Tagihan & Hiburan">Tagihan & Hiburan</option>
                  <option value="Pendidikan & Anak">Pendidikan & Anak</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Tanggal</span>
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleSave}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Simpan Transaksi Struk</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

