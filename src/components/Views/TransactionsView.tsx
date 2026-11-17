"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  Trash2,
  Download,
  ArrowUpRight,
  ArrowDownLeft,
  ReceiptText,
} from "lucide-react";
import { Transaction, deleteTransaction } from "@/lib/storage";
import { formatRupiah, formatDateIndo } from "@/lib/utils";
import { toast } from "sonner";

interface TransactionsViewProps {
  transactions: Transaction[];
  onRefresh: () => void;
  onOpenManual: () => void;
}

export default function TransactionsView({
  transactions,
  onRefresh,
  onOpenManual,
}: TransactionsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "expense" | "income">("all");
  const [filterCategory, setFilterCategory] = useState("all");

  const categories = Array.from(new Set(transactions.map((t) => t.category).filter(Boolean)));

  const filtered = transactions.filter((tx) => {
    if (filterType !== "all" && tx.type !== filterType) return false;
    if (filterCategory !== "all" && tx.category !== filterCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchDesc = tx.description.toLowerCase().includes(q);
      const matchCat = tx.category.toLowerCase().includes(q);
      const matchAmount = tx.amount.toString().includes(q);
      if (!matchDesc && !matchCat && !matchAmount) return false;
    }
    return true;
  });

  const handleDelete = (id: string, desc: string) => {
    if (confirm(`Hapus transaksi "${desc}"?`)) {
      deleteTransaction(id);
      toast.success("Transaksi berhasil dihapus");
      onRefresh();
    }
  };

  const exportCSV = () => {
    if (transactions.length === 0) {
      toast.error("Tidak ada transaksi untuk diekspor");
      return;
    }

    const headers = ["ID", "Tipe", "Nominal", "Kategori", "Keterangan", "Tanggal", "Sumber"];
    const rows = transactions.map((t) => [
      t.id,
      t.type,
      t.amount,
      `"${t.category}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      t.date,
      t.source || "manual",
    ]);

    const csvContent = [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `kasflow_transaksi_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("File CSV transaksi berhasil diunduh");
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/[0.08]">
        <div>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-white tracking-tight">
            Riwayat Transaksi
          </h1>
          <p className="text-xs md:text-sm text-zinc-400 mt-0.5">
            Daftar seluruh mutasi kas pemasukan & pengeluaran Anda
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 transition"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Ekspor CSV</span>
          </button>
          <button
            onClick={onOpenManual}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition shadow-lg shadow-emerald-500/20"
          >
            + Catat Baru
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari transaksi berdasarkan nama, kategori, nominal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Type filter pills */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-950 border border-zinc-800 w-full sm:w-auto">
            {(["all", "expense", "income"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  filterType === t
                    ? "bg-zinc-800 text-white font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {t === "all" ? "Semua" : t === "expense" ? "Pengeluaran" : "Pemasukan"}
              </button>
            ))}
          </div>

          {/* Category Dropdown */}
          {categories.length > 0 && (
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 w-full sm:w-auto"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Transactions List */}
      <div className="p-4 md:p-6 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-zinc-800/50 flex items-center justify-center text-zinc-500 mx-auto mb-3">
              <ReceiptText className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-zinc-300">Belum Ada Transaksi yang Cocok</p>
            <p className="text-xs text-zinc-500 mt-1">Coba sesuaikan kata kunci pencarian atau filter.</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/60">
            {filtered.map((tx) => (
              <div
                key={tx.id}
                className="py-3 flex items-center justify-between gap-3 hover:bg-zinc-800/20 px-2 rounded-xl transition group"
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    tx.type === "income"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                  }`}
                >
                  {tx.type === "income" ? (
                    <ArrowDownLeft className="w-4 h-4" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <span className="truncate block max-w-full font-medium text-xs md:text-sm text-zinc-200">
                    {tx.description}
                  </span>
                  <span className="truncate text-xs text-zinc-400 block mt-0.5">
                    {tx.category} • {formatDateIndo(tx.date)}
                    {tx.source && tx.source !== "manual" && (
                      <span className="ml-1.5 px-1.5 py-0.2 rounded text-[10px] font-mono uppercase bg-zinc-800 text-zinc-400">
                        {tx.source}
                      </span>
                    )}
                  </span>
                </div>

                <div className="shrink-0 flex items-center gap-3">
                  <div className="text-right font-mono font-semibold text-xs md:text-sm">
                    <span className={tx.type === "income" ? "text-emerald-400" : "text-rose-400"}>
                      {tx.type === "income" ? "+ " : "- "}
                      {formatRupiah(tx.amount)}
                    </span>
                  </div>

                  <button
                    onClick={() => handleDelete(tx.id, tx.description)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition opacity-80 group-hover:opacity-100"
                    title="Hapus Transaksi"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

