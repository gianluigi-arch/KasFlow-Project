"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Dialog";
import { saveTransaction } from "@/lib/storage";
import { toast } from "sonner";
import { formatRupiah } from "@/lib/utils";

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const CATEGORIES = [
  "Makan & Minum",
  "Transportasi",
  "Belanja Harian",
  "Tagihan & Hiburan",
  "Pendidikan & Anak",
  "Gaji & Pendapatan",
  "Lainnya",
];

export default function TransactionModal({
  isOpen,
  onClose,
  onSuccess,
}: TransactionModalProps) {
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState<string>("");
  const [category, setCategory] = useState<string>("Makan & Minum");
  const [description, setDescription] = useState<string>("");
  const [date, setDate] = useState<string>(new Date().toISOString().split("T")[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseInt(amount.replace(/[^0-9]/g, ""), 10);
    if (!parsedAmount || parsedAmount <= 0) {
      toast.error("Nominal transaksi harus lebih dari 0");
      return;
    }

    saveTransaction({
      type,
      amount: parsedAmount,
      category: type === "income" ? "Gaji & Pendapatan" : category,
      description: description.trim() || (type === "income" ? "Pemasukan" : category),
      date: date || new Date().toISOString().split("T")[0],
      source: "manual",
    });

    toast.success(`Berhasil mencatat ${type === "income" ? "pemasukan" : "pengeluaran"} ${formatRupiah(parsedAmount)}`);
    setAmount("");
    setDescription("");
    onClose();
    if (onSuccess) onSuccess();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Catat Transaksi Manual"
      description="Masukkan nominal, kategori, dan detail transaksi keuangan Anda."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Toggle */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-zinc-950 border border-zinc-800">
          <button
            type="button"
            onClick={() => {
              setType("expense");
              setCategory("Makan & Minum");
            }}
            className={`py-2 text-xs font-semibold rounded-lg transition ${
              type === "expense"
                ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Pengeluaran (-)
          </button>
          <button
            type="button"
            onClick={() => {
              setType("income");
              setCategory("Gaji & Pendapatan");
            }}
            className={`py-2 text-xs font-semibold rounded-lg transition ${
              type === "income"
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Pemasukan (+)
          </button>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Nominal Transaksi (Rp)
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
              value={amount}
              onChange={(e) => {
                const clean = e.target.value.replace(/[^0-9]/g, "");
                setAmount(clean ? parseInt(clean, 10).toLocaleString("id-ID") : "");
              }}
              className="w-full pl-12 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 font-mono text-base tabular-nums"
            />
          </div>
        </div>

        {/* Category (if expense) */}
        {type === "expense" && (
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Kategori Pengeluaran
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-emerald-500 text-sm"
            >
              {CATEGORIES.filter((c) => c !== "Gaji & Pendapatan").map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Description */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Keterangan / Nama Item (Opsional)
          </label>
          <input
            type="text"
            placeholder="Contoh: Kopi Susu Aren, Bensin V-Power"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 text-sm"
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Tanggal Transaksi
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-emerald-500 text-sm font-mono"
          />
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition shadow-lg shadow-emerald-500/20 active:scale-[0.99]"
          >
            Simpan Transaksi
          </button>
        </div>
      </form>
    </Modal>
  );
}

