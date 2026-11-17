"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Dialog";
import { addSavingsToGoals, Goal } from "@/lib/storage";
import { formatRupiah } from "@/lib/utils";
import { toast } from "sonner";

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  goal: Goal | null;
  onSuccess?: () => void;
}

export default function DepositModal({
  isOpen,
  onClose,
  goal,
  onSuccess,
}: DepositModalProps) {
  const [amount, setAmount] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal) return;

    const val = parseInt(amount.replace(/[^0-9]/g, ""), 10);
    if (!val || val <= 0) {
      toast.error("Nominal setor tabungan harus lebih dari 0");
      return;
    }

    addSavingsToGoals(goal.id, val);
    toast.success(`Berhasil menyetor ${formatRupiah(val)} ke celengan '${goal.title}'!`);
    setAmount("");
    onClose();
    if (onSuccess) onSuccess();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={goal ? `Setor Tabungan: ${goal.title}` : "Setor Tabungan"}
      description="Tambahkan tabungan ke celengan impian Anda."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {goal && (
          <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs space-y-1">
            <div className="flex justify-between text-zinc-400">
              <span>Terkumpul Saat Ini:</span>
              <span className="font-mono text-zinc-200 font-semibold">{formatRupiah(goal.currentAmount)}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Target Total:</span>
              <span className="font-mono text-emerald-400 font-semibold">{formatRupiah(goal.targetAmount)}</span>
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Nominal yang Disetor (Rp)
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
              value={amount ? parseInt(amount, 10).toLocaleString("id-ID") : ""}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
              className="w-full pl-12 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 font-mono text-base tabular-nums focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Quick chip increments */}
        <div className="flex flex-wrap gap-2 pt-1">
          {[20000, 50000, 100000, 250000, 500000].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setAmount(chip.toString())}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/60 transition"
            >
              +{formatRupiah(chip).replace(",00", "")}
            </button>
          ))}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition shadow-lg shadow-emerald-500/20 active:scale-[0.99]"
          >
            Konfirmasi Setoran Tabungan
          </button>
        </div>
      </form>
    </Modal>
  );
}

