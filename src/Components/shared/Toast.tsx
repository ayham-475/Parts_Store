'use client';

import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function MySnakbar({
  open,
  message,
}: {
  open: boolean;
  message: string;
}) {
  if (!open) return null;

  return (
    <div
      dir="rtl"
      role="status"
      className="fixed bottom-6 right-6 z-[120] bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-black animate-in fade-in slide-in-from-bottom-2 duration-200"
    >
      <CheckCircle2 className="w-4 h-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
