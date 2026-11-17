"use client";

import React from "react";
import {
  LayoutDashboard,
  ReceiptText,
  PieChart,
  LineChart,
  PiggyBank,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type NavView =
  | "dashboard"
  | "transactions"
  | "budget"
  | "analytics"
  | "savings"
  | "settings";

interface SidebarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
}

const NAV_ITEMS: { id: NavView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { id: "transactions", label: "Riwayat", icon: ReceiptText },
  { id: "budget", label: "Anggaran", icon: PieChart },
  { id: "analytics", label: "Analitik", icon: LineChart },
  { id: "savings", label: "Celengan", icon: PiggyBank },
  { id: "settings", label: "Setelan", icon: Settings },
];

export default function Sidebar({ activeView, onSelectView }: SidebarProps) {
  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 h-screen sticky top-0 bg-zinc-950/75 backdrop-blur-md border-r border-white/[0.08] shadow-sm p-5 z-30 select-none">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-2 py-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-zinc-950">
          <Sparkles className="w-5 h-5 fill-current" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-heading font-bold text-lg tracking-tight text-white">KasFlow</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              v2.0
            </span>
          </div>
          <p className="text-xs text-zinc-400 font-mono">Precision Fintech</p>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 space-y-1.5" aria-label="Sidebar Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-150 text-left",
                isActive
                  ? "bg-emerald-500/15 text-emerald-400 font-medium border border-emerald-500/30 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 border border-transparent"
              )}
            >
              <Icon className={cn("w-4 h-4 shrink-0", isActive ? "text-emerald-400" : "text-zinc-500")} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Local Storage & Offline Status Pill */}
      <div className="pt-4 mt-auto border-t border-zinc-800/80">
        <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/60 flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-zinc-300 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Offline-First</span>
            </div>
            <p className="text-[11px] text-zinc-500 truncate">Penyimpanan Browser Lokal</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

