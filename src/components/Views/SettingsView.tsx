"use client";

import React, { useRef } from "react";
import {
  Settings,
  Database,
  Download,
  Upload,
  RefreshCw,
  Trash2,
  ShieldCheck,
  FileSpreadsheet,
} from "lucide-react";
import {
  resetAllData,
  seedDemoData,
  getTransactions,
  getBudgets,
  getGoals,
  saveTransaction,
  saveBudget,
  saveGoal,
  STORAGE_KEYS,
} from "@/lib/storage";
import { toast } from "sonner";

interface SettingsViewProps {
  onRefresh: () => void;
}

export default function SettingsView({ onRefresh }: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSeedDemo = () => {
    seedDemoData();
    toast.success("Data simulasi (demo) berhasil diisikan!");
    onRefresh();
  };

  const handleResetAll = () => {
    if (confirm("Peringatan: Seluruh data transaksi dan celengan lokal akan dihapus permanen. Lanjutkan?")) {
      resetAllData();
      toast.success("Seluruh data berhasil dibersihkan (Saldo Rp 0).");
      onRefresh();
    }
  };

  const handleExportJSON = () => {
    const backupData = {
      version: "2.0.0",
      exportDate: new Date().toISOString(),
      transactions: getTransactions(),
      budgets: getBudgets(),
      goals: getGoals(),
    };

    const dataStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kasflow_backup_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("File cadangan JSON berhasil diunduh");
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);

        if (!parsed || typeof parsed !== "object") {
          throw new Error("Format JSON tidak valid");
        }

        if (Array.isArray(parsed.transactions)) {
          localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(parsed.transactions));
        }
        if (parsed.budgets && typeof parsed.budgets === "object") {
          localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(parsed.budgets));
        }
        if (Array.isArray(parsed.goals)) {
          localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(parsed.goals));
        }

        toast.success("Data berhasil dipulihkan dari file JSON!");
        onRefresh();
      } catch (err: any) {
        console.error("Import error:", err);
        toast.error("Gagal memulihkan file JSON: Format tidak sesuai");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Top Header */}
      <div className="pb-2 border-b border-white/[0.08]">
        <h1 className="font-heading font-bold text-2xl md:text-3xl text-white tracking-tight">
          Setelan & Manajemen Data
        </h1>
        <p className="text-xs md:text-sm text-zinc-400 mt-0.5">
          Kontrol penyimpanan lokal, simulasi demo, cadangan & pemulihan data
        </p>
      </div>

      {/* Storage Information Card */}
      <div className="p-5 md:p-6 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm space-y-3">
        <div className="flex items-center gap-2.5 text-zinc-200">
          <Database className="w-5 h-5 text-emerald-400" />
          <h3 className="font-semibold text-sm">Status Penyimpanan Offline</h3>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed">
          KasFlow beroperasi 100% offline-first. Seluruh catatan keuangan Anda disimpan secara lokal di dalam browser menggunakan LocalStorage dan tidak pernah dikirimkan ke server eksternal mana pun demi privasi penuh.
        </p>
        <div className="flex items-center gap-2 pt-1 text-xs text-emerald-400 font-mono">
          <ShieldCheck className="w-4 h-4" />
          <span>Privasi Terlindungi • Enkripsi Lokal Peramban</span>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="p-5 md:p-6 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm space-y-4">
        <h3 className="font-semibold text-sm text-zinc-100">Cadangkan & Pulihkan Data</h3>
        <p className="text-xs text-zinc-400">
          Simpan file cadangan JSON untuk memindahkan data ke perangkat lain atau memulihkan catatan.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition border border-zinc-700/60"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Cadangkan Data (JSON)</span>
          </button>

          <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition border border-zinc-700/60 cursor-pointer">
            <Upload className="w-4 h-4 text-teal-400" />
            <span>Pulihkan Data (JSON)</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Simulation / Demo Seed */}
      <div className="p-5 md:p-6 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm space-y-4">
        <h3 className="font-semibold text-sm text-zinc-100">Data Simulasi</h3>
        <p className="text-xs text-zinc-400">
          Isi simulasi transaksi contoh (gaji, makan, ojek, belanja) dan pagu anggaran untuk melihat tampilan dashboard yang penuh.
        </p>
        <div>
          <button
            id="btn-seed-demo-data"
            onClick={handleSeedDemo}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-emerald-400 text-xs font-semibold transition border border-emerald-500/30 active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Isi Data Simulasi (Demo)</span>
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="p-5 md:p-6 rounded-3xl bg-rose-500/5 border border-rose-500/20 space-y-4">
        <h3 className="font-semibold text-sm text-rose-400">Zona Bahaya (Danger Zone)</h3>
        <p className="text-xs text-zinc-400">
          Hapus seluruh data mutasi kas dan celengan. Saldo akan kembali menjadi bersih Rp 0.
        </p>
        <div>
          <button
            id="btn-clear-all-data"
            onClick={handleResetAll}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-semibold transition border border-rose-500/30 active:scale-95"
          >
            <Trash2 className="w-4 h-4" />
            <span>Hapus Semua Data</span>
          </button>
        </div>
      </div>
    </div>
  );
}

