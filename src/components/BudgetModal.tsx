"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Dialog";
import { saveBudget } from "@/lib/storage";
import { formatRupiah } from "@/lib/utils";
import { toast } from "sonner";

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: string;
  initialLimit?: number;
  onSuccess?: () => void;
}

const CATEGORIES = [
  "Makan & Minum",
  "Transportasi",
  "Belanja Harian",
  "Tagihan & Hiburan",
  "Pendidikan & Anak",
  "Lainnya",
];

export default function BudgetModal({
  isOpen,
  onClose,
  initialCategory = "Makan & Minum",
  initialLimit = 1000000,
  onSuccess,
}: BudgetModalProps) {
  const [category, setCategory] = useState(initialCategory);
  const [limit, setLimit] = useState(initialLimit.toString());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(limit.replace(/[^0-9]/g, ""), 10);
    if (!val || val <= 0) {
      toast.error("Batas pagu anggaran harus lebih dari 0");
      return;
    }

    saveBudget(category, val);
    toast.success(`Pagu ${category} diperbarui menjadi ${formatRupiah(val)}`);
    onClose();
    if (onSuccess) onSuccess();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Atur Pagu Anggaran"
      description="Tentukan batas pengeluaran bulanan untuk menjaga stabilitas arus kas."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Pilih Kategori
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-emerald-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Batas Maksimal Bulanan (Rp)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 font-mono text-sm">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              required
              value={limit ? parseInt(limit, 10).toLocaleString("id-ID") : ""}
              onChange={(e) => setLimit(e.target.value.replace(/[^0-9]/g, ""))}
              placeholder="0"
              className="w-full pl-12 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 font-mono text-base tabular-nums focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition shadow-lg shadow-emerald-500/20 active:scale-[0.99]"
          >
            Simpan Pagu Anggaran
          </button>
        </div>
      </form>
    </Modal>
  );
}

