"use client";
import Link from "next/link";
import { LayoutDashboard, Briefcase, Settings, LogOut } from "lucide-react";
import { LogoutButton } from "../../Components/LogoutButton/Logout-Button";

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r flex flex-col">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-brand">Goprotech</h2>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        <Link href="/dashboard" className="flex items-center gap-3 p-3 bg-brand/10 text-brand rounded-lg">
          <LayoutDashboard size={20} /> Dashboard
        </Link>
        <Link href="/jobs" className="flex items-center gap-3 p-3 text-zinc-600 hover:bg-zinc-100 rounded-lg">
          <Briefcase size={20} /> My Jobs
        </Link>
      </nav>
      <div className="p-4 border-t">
        <LogoutButton />
      </div>
    </aside>
  );
}