"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Dialog";
import { saveGoal } from "@/lib/storage";
import { formatRupiah } from "@/lib/utils";
import { toast } from "sonner";

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function GoalModal({ isOpen, onClose, onSuccess }: GoalModalProps) {
  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [initialAmount, setInitialAmount] = useState("");
  const [targetDate, setTargetDate] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseInt(targetAmount.replace(/[^0-9]/g, ""), 10);
    const initial = parseInt(initialAmount.replace(/[^0-9]/g, "") || "0", 10);

    if (!title.trim()) {
      toast.error("Nama target impian wajib diisi");
      return;
    }
    if (!target || target <= 0) {
      toast.error("Nominal target harus lebih dari 0");
      return;
    }

    saveGoal({
      title: title.trim(),
      targetAmount: target,
      currentAmount: initial,
      targetDate: targetDate || "2027-12-31",
    });

    toast.success(`Celengan target '${title}' berhasil dibuat!`);
    setTitle("");
    setTargetAmount("");
    setInitialAmount("");
    onClose();
    if (onSuccess) onSuccess();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Buat Celengan Impian Baru"
      description="Rencanakan target tabungan seperti Dana Darurat, Liburan, atau Beli Gadget."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Nama Target / Impian
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Beli Laptop Baru, Liburan Akhir Tahun"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Target Nominal (Rp)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 font-mono text-sm">
              Rp
            </span>
            <input
              type="text"
              required
              inputMode="numeric"
              placeholder="0"
              value={targetAmount ? parseInt(targetAmount, 10).toLocaleString("id-ID") : ""}
              onChange={(e) => setTargetAmount(e.target.value.replace(/[^0-9]/g, ""))}
              className="w-full pl-12 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 font-mono text-base tabular-nums focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Saldo Tabungan Awal (Opsional)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 font-mono text-sm">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={initialAmount ? parseInt(initialAmount, 10).toLocaleString("id-ID") : ""}
              onChange={(e) => setInitialAmount(e.target.value.replace(/[^0-9]/g, ""))}
              className="w-full pl-12 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 font-mono text-base tabular-nums focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Target Tanggal Tercapai
          </label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm font-mono focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition shadow-lg shadow-emerald-500/20 active:scale-[0.99]"
          >
            Buat Celengan
          </button>
        </div>
      </form>
    </Modal>
  );
}

