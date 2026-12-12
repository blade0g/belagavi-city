"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HeartPulse, Droplets, AlertTriangle, CloudRain, TrafficCone,
  Activity, Zap, Radio, Crosshair, Skull, Bot, BusFront,
  Wallet, ShieldCheck, Gauge,
} from "lucide-react";
import clsx from "clsx";

const modules = [
  { href: "/agent", label: "Civic Intelligence", icon: Bot, group: "OVERVIEW" },
  { href: "/water", label: "Water Network", icon: Droplets, group: "CITY SYSTEMS" },
  { href: "/traffic", label: "Traffic Control", icon: TrafficCone, group: "CITY SYSTEMS" },
  { href: "/traffic-mood", label: "Traffic Pulse", icon: CloudRain, group: "CITY SYSTEMS" },
  { href: "/risk-zones", label: "Risk Atlas", icon: AlertTriangle, group: "CITY SYSTEMS" },
  { href: "/trust-score", label: "Transit Reliability", icon: BusFront, group: "CITY SYSTEMS" },
  { href: "/metabolism", label: "City Metabolism", icon: Activity, group: "INTELLIGENCE" },
  { href: "/health-watch", label: "Public Health", icon: HeartPulse, group: "INTELLIGENCE" },
  { href: "/budget-watch", label: "Budget Watch", icon: Wallet, group: "INTELLIGENCE" },
  { href: "/traffic-management", label: "Signal Command", icon: Radio, group: "OPERATIONS" },
  { href: "/junction-x", label: "Junction X", icon: Crosshair, group: "OPERATIONS" },
  { href: "/dystopia", label: "Street View", icon: Skull, group: "OPERATIONS" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const groups = [...new Set(modules.map((module) => module.group))];

  return (
    <aside className="sidebar w-64 shrink-0 flex flex-col h-full">
      <Link href="/agent" className="p-5 border-b border-border block group">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl border border-lime-300/25 bg-lime-300/10 flex items-center justify-center">
            <Zap className="w-5 h-5 text-lime-300 logo-icon" />
          </div>
          <div className="min-w-0">
            <h1 className="citypulse-brand-text font-semibold text-[15px] leading-tight text-white">Belagavi <span className="text-lime-300">/</span> Pulse</h1>
            <p className="text-[10px] tracking-[.16em] uppercase text-slate-500 mt-1">Civic intelligence system</p>
          </div>
        </div>
      </Link>

      <div className="px-4 pt-5 pb-2 flex items-center justify-between">
        <span className="text-[10px] tracking-[.18em] uppercase text-slate-600 font-semibold">Workspace</span>
        <span className="text-[10px] font-mono text-slate-600">BLG · 01</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-5">
        {groups.map((group) => (
          <div key={group}>
            <p className="px-3 mb-2 text-[9px] font-semibold tracking-[.2em] text-slate-600">{group}</p>
            <div className="space-y-1">
              {modules.filter((module) => module.group === group).map((mod) => {
                const active = pathname === mod.href || (mod.href !== "/agent" && pathname.startsWith(mod.href + "/"));
                const Icon = mod.icon;
                return (
                  <Link
                    key={mod.href}
                    href={mod.href}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "nav-item flex items-center gap-3 px-3 py-2.5 rounded-lg text-[12px] font-medium transition-all",
                      active ? "nav-item-active" : "text-slate-400 hover:text-white"
                    )}
                  >
                    <Icon className="w-[16px] h-[16px] shrink-0" />
                    <span>{mod.label}</span>
                    {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-lime-300" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="rounded-xl border border-white/[.08] bg-white/[.025] p-3">
          <div className="flex items-center gap-2">
            <span className="live-dot" />
            <span className="text-[10px] uppercase tracking-[.15em] text-slate-400">Platform online</span>
            <ShieldCheck className="w-3.5 h-3.5 text-lime-300 ml-auto" />
          </div>
          <p className="text-[10px] text-slate-600 mt-2">Reasoning layer · Gemma 4</p>
          <div className="flex items-center gap-1.5 mt-2 text-[9px] text-slate-600">
            <Gauge className="w-3 h-3" /> BELAGAVI, KARNATAKA
          </div>
        </div>
      </div>
    </aside>
  );
}
