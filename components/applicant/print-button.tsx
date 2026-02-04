"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button 
      onClick={() => window.print()} 
      className="w-full h-14 bg-foreground text-background hover:bg-foreground/90 rounded-2xl flex items-center justify-center gap-3 font-bold transition-all print:hidden"
    >
      <Printer size={20} />
      Cetak Kartu Ujian (PDF)
    </button>
  );
}
