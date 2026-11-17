"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  ReceiptText,
  PieChart,
  Settings,
  Plus,
  Mic,
  ScanLine,
  PenLine,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NavView } from "./Sidebar";

interface MobileBottomNavProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  onOpenVoice: () => void;
  onOpenOCR: () => void;
  onOpenManual: () => void;
}

export default function MobileBottomNav({
  activeView,
  onSelectView,
  onOpenVoice,
  onOpenOCR,
  onOpenManual,
}: MobileBottomNavProps) {
  const [showSpeedDial, setShowSpeedDial] = useState(false);

  return (
    <>
      {/* Speed dial backdrop */}
      {showSpeedDial && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setShowSpeedDial(false)}
        />
      )}

      {/* Speed dial options popup */}
      {showSpeedDial && (
        <div className="fixed bottom-24 inset-x-4 z-50 flex flex-col gap-2.5 items-center justify-center max-w-sm mx-auto lg:hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          <button
            onClick={() => {
              setShowSpeedDial(false);
              onOpenVoice();
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900 border border-emerald-500/30 text-white shadow-xl shadow-black/50 hover:bg-zinc-800 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Mic className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold">Rekam Suara (NLP)</p>
                <p className="text-xs text-zinc-400">Katakan pengeluaran dengan bahasa Indonesia</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => {
              setShowSpeedDial(false);
              onOpenOCR();
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900 border border-teal-500/30 text-white shadow-xl shadow-black/50 hover:bg-zinc-800 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center">
                <ScanLine className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold">Scan Struk (OCR)</p>
                <p className="text-xs text-zinc-400">Pindai foto struk belanja otomatis</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => {
              setShowSpeedDial(false);
              onOpenManual();
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900 border border-zinc-700 text-white shadow-xl shadow-black/50 hover:bg-zinc-800 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-zinc-800 text-zinc-300 flex items-center justify-center">
                <PenLine className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold">Catat Manual</p>
                <p className="text-xs text-zinc-400">Isi formulir nominal dan kategori</p>
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Main Bottom Nav Bar */}
      <nav
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-800/80 px-4 py-2 pb-safe"
        aria-label="Mobile Navigation"
      >
        <div className="flex items-center justify-around relative max-w-md mx-auto">
          {/* Ringkasan */}
          <button
            onClick={() => {
              setShowSpeedDial(false);
              onSelectView("dashboard");
            }}
            className={cn(
              "flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition text-xs",
              activeView === "dashboard" ? "text-emerald-400 font-semibold" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <div
              className={cn(
                "p-1 rounded-lg transition",
                activeView === "dashboard" ? "bg-emerald-500/15 text-emerald-400" : ""
              )}
            >
              <LayoutDashboard className="w-5 h-5" />
            </div>
            <span>Ringkasan</span>
          </button>

          {/* Riwayat */}
          <button
            onClick={() => {
              setShowSpeedDial(false);
              onSelectView("transactions");
            }}
            className={cn(
              "flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition text-xs",
              activeView === "transactions" ? "text-emerald-400 font-semibold" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <div
              className={cn(
                "p-1 rounded-lg transition",
                activeView === "transactions" ? "bg-emerald-500/15 text-emerald-400" : ""
              )}
            >
              <ReceiptText className="w-5 h-5" />
            </div>
            <span>Riwayat</span>
          </button>

          {/* Center Action FAB */}
          <div className="relative -top-5 flex flex-col items-center">
            <button
              onClick={() => setShowSpeedDial(!showSpeedDial)}
              aria-label="Aksi Cepat Catat Transaksi"
              className={cn(
                "w-13 h-13 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30 transition-transform active:scale-95 border-2 border-zinc-950",
                showSpeedDial ? "bg-zinc-800 text-zinc-300 rotate-45" : "bg-emerald-500 text-zinc-950"
              )}
            >
              <Plus className="w-6 h-6 stroke-[2.5]" />
            </button>
            <span className="text-[10px] text-zinc-400 mt-1 font-medium">Catat</span>
          </div>

          {/* Anggaran */}
          <button
            onClick={() => {
              setShowSpeedDial(false);
              onSelectView("budget");
            }}
            className={cn(
              "flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition text-xs",
              activeView === "budget" ? "text-emerald-400 font-semibold" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <div
              className={cn(
                "p-1 rounded-lg transition",
                activeView === "budget" ? "bg-emerald-500/15 text-emerald-400" : ""
              )}
            >
              <PieChart className="w-5 h-5" />
            </div>
            <span>Anggaran</span>
          </button>

          {/* Setelan */}
          <button
            onClick={() => {
              setShowSpeedDial(false);
              onSelectView("settings");
            }}
            className={cn(
              "flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition text-xs",
              activeView === "settings" ? "text-emerald-400 font-semibold" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <div
              className={cn(
                "p-1 rounded-lg transition",
                activeView === "settings" ? "bg-emerald-500/15 text-emerald-400" : ""
              )}
            >
              <Settings className="w-5 h-5" />
            </div>
            <span>Setelan</span>
          </button>
        </div>
      </nav>
    </>
  );
}

