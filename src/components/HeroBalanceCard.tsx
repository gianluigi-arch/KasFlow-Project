"use client";

import React from "react";
import { ArrowUpRight, ArrowDownLeft, Wallet, ShieldCheck } from "lucide-react";
import { formatRupiah } from "@/lib/utils";

interface HeroBalanceCardProps {
  income: number;
  expense: number;
  balance: number;
}

export default function HeroBalanceCard({ income, expense, balance }: HeroBalanceCardProps) {
  const isHealthy = balance >= 0;

  return (
    <div className="relative overflow-hidden rounded-3xl p-6 md:p-8 bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800/80 shadow-2xl">
      {/* Subtle textured grid watermark */}
      <div className="absolute right-0 top-0 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none">
        <Wallet className="w-36 h-36 text-emerald-400" />
      </div>

      {/* Top Header inside Card */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-zinc-400 text-xs font-mono tracking-wider uppercase">
          <Wallet className="w-4 h-4 text-emerald-400" />
          <span>Sisa Saldo Kas Bersih</span>
        </div>

        {/* Health status pill */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span>{isHealthy ? "Arus Kas Sehat" : "Defisit Keuangan"}</span>
        </div>
      </div>

      {/* Main Balance Display */}
      <div className="mb-6">
        <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white tabular-nums">
          {formatRupiah(balance)}
        </h2>
        <p className="text-xs text-zinc-500 mt-1">Total akumulasi kas offline pada perangkat ini</p>
      </div>

      {/* Sub-metrics: Income & Expense */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800/80">
        {/* Pemasukan */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <ArrowDownLeft className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs text-zinc-400 font-medium">Pemasukan</p>
            <p className="text-sm md:text-base font-semibold text-zinc-100 tabular-nums">
              + {formatRupiah(income)}
            </p>
          </div>
        </div>

        {/* Pengeluaran */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/20">
            <ArrowUpRight className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs text-zinc-400 font-medium">Pengeluaran</p>
            <p className="text-sm md:text-base font-semibold text-zinc-100 tabular-nums">
              - {formatRupiah(expense)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

