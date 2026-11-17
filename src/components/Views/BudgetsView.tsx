"use client";

import React, { useState } from "react";
import { PieChart, Plus, AlertTriangle, CheckCircle, SlidersHorizontal } from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import BudgetModal from "@/components/BudgetModal";

interface BudgetsViewProps {
  budgets: Record<string, number>;
  categorySpending: Record<string, number>;
  onRefresh: () => void;
}

export default function BudgetsView({
  budgets,
  categorySpending,
  onRefresh,
}: BudgetsViewProps) {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const categories = Object.keys(budgets);

  const handleEdit = (cat: string) => {
    setEditingCategory(cat);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/[0.08]">
        <div>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-white tracking-tight">
            Pagu Anggaran Bulanan
          </h1>
          <p className="text-xs md:text-sm text-zinc-400 mt-0.5">
            Monitor realisasi pengeluaran terhadap batas pagu tiap kategori
          </p>
        </div>

        <button
          onClick={() => {
            setEditingCategory(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition shadow-lg shadow-emerald-500/20 active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>+ Atur Pagu Baru</span>
        </button>
      </div>

      {/* Grid 2-Kolom Kartu Anggaran */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => {
          const limit = budgets[cat] || 0;
          const spent = categorySpending[cat] || 0;
          const remaining = Math.max(0, limit - spent);
          const pct = limit > 0 ? (spent / limit) * 100 : 0;
          const isDanger = pct >= 90;
          const isWarning = pct >= 75 && pct < 90;

          return (
            <div
              key={cat}
              className="p-5 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm hover:border-zinc-700/80 transition space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm text-zinc-100">{cat}</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Sisa:{" "}
                    <span className="font-mono font-semibold text-emerald-400">
                      {formatRupiah(remaining)}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {/* Status Badge */}
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold font-mono border ${
                      isDanger
                        ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
                        : isWarning
                        ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                        : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                    }`}
                  >
                    {Math.round(pct)}%
                  </span>

                  <button
                    onClick={() => handleEdit(cat)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition"
                    title="Ubah Batas Pagu"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, pct)}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${
                      isDanger ? "bg-rose-500" : isWarning ? "bg-amber-400" : "bg-emerald-500"
                    }`}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-zinc-500">
                  <span>Terpakai: {formatRupiah(spent)}</span>
                  <span>Batas: {formatRupiah(limit)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialCategory={editingCategory || "Makan & Minum"}
        initialLimit={editingCategory ? budgets[editingCategory] : 1000000}
        onSuccess={onRefresh}
      />
    </div>
  );
}

