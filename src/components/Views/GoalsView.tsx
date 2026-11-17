"use client";

import React, { useState } from "react";
import { PiggyBank, Plus, Calendar, Target, Trash2, ArrowUpRight } from "lucide-react";
import { Goal, getGoals, deleteGoal } from "@/lib/storage";
import { formatRupiah, formatDateIndo } from "@/lib/utils";
import GoalModal from "@/components/GoalModal";
import DepositModal from "@/components/DepositModal";
import { toast } from "sonner";

interface GoalsViewProps {
  goals: Goal[];
  onRefresh: () => void;
}

export default function GoalsView({ goals, onRefresh }: GoalsViewProps) {
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [depositGoal, setDepositGoal] = useState<Goal | null>(null);

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Hapus celengan "${title}"?`)) {
      deleteGoal(id);
      toast.success("Celengan berhasil dihapus");
      onRefresh();
    }
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/[0.08]">
        <div>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-white tracking-tight">
            Celengan Target Impian
          </h1>
          <p className="text-xs md:text-sm text-zinc-400 mt-0.5">
            Rencanakan dan kumpulkan tabungan untuk tujuan masa depan Anda
          </p>
        </div>

        <button
          onClick={() => setIsGoalModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition shadow-lg shadow-emerald-500/20 active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>+ Buat Target Baru</span>
        </button>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="p-12 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm text-center">
          <div className="w-12 h-12 rounded-2xl bg-zinc-800/50 flex items-center justify-center text-zinc-500 mx-auto mb-3">
            <PiggyBank className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-zinc-300">Belum Ada Celengan Target</p>
          <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
            Mulai rencanakan tabungan impian Anda seperti Dana Darurat, Liburan, atau Pembelian Barang Impian.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((g) => {
            const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;
            const remaining = Math.max(0, g.targetAmount - g.currentAmount);

            // Calculate days remaining
            const targetDateObj = new Date(g.targetDate);
            const now = new Date();
            const diffTime = targetDateObj.getTime() - now.getTime();
            const daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
            const dailyNeeded = daysRemaining > 0 ? Math.ceil(remaining / daysRemaining) : remaining;

            return (
              <div
                key={g.id}
                className="p-5 md:p-6 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm space-y-4 hover:border-zinc-700/80 transition"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-heading font-semibold text-base text-zinc-100">{g.title}</h3>
                    <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                      <span>Target: {formatDateIndo(g.targetDate)} ({daysRemaining} hari lagi)</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {pct}%
                    </span>
                    <button
                      onClick={() => handleDelete(g.id, g.title)}
                      className="p-1 rounded-lg text-zinc-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                    />
                  </div>
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-zinc-300 font-semibold">{formatRupiah(g.currentAmount)}</span>
                    <span className="text-zinc-500">Target: {formatRupiah(g.targetAmount)}</span>
                  </div>
                </div>

                {/* Daily Simulation pill & Action */}
                <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                  <div className="text-[11px] text-zinc-400">
                    Sisa nabung: <span className="text-emerald-400 font-mono font-medium">{formatRupiah(dailyNeeded)}/hari</span>
                  </div>

                  <button
                    onClick={() => setDepositGoal(g)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 transition active:scale-95 border border-zinc-700/60"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-400 stroke-[2.5]" />
                    <span>Nabung</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        onSuccess={onRefresh}
      />

      <DepositModal
        isOpen={Boolean(depositGoal)}
        onClose={() => setDepositGoal(null)}
        goal={depositGoal}
        onSuccess={onRefresh}
      />
    </div>
  );
}

