import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  variant?: "emerald" | "indigo" | "amber" | "zinc";
  className?: string;
}

export function StatsCard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  variant = "zinc",
  className 
}: StatsCardProps) {
  const variants = {
    emerald: "bg-emerald-500/5 border-emerald-500/20 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500/10",
    indigo: "bg-indigo-500/5 border-indigo-500/20 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-500/10",
    amber: "bg-amber-500/5 border-amber-500/20 text-amber-600 dark:text-amber-400 group-hover:bg-amber-500/10",
    zinc: "bg-zinc-500/5 border-zinc-500/20 text-zinc-600 dark:text-zinc-400 group-hover:bg-zinc-500/10",
  };

  const iconColors = {
    emerald: "bg-emerald-600 dark:bg-emerald-500",
    indigo: "bg-indigo-600 dark:bg-indigo-500",
    amber: "bg-amber-600 dark:bg-amber-500",
    zinc: "bg-zinc-600 dark:bg-zinc-500",
  };

  return (
    <div className={cn(
      "p-6 border rounded-2xl group transition-all duration-300",
      variants[variant],
      className
    )}>
      <div className="flex items-center gap-4 mb-4">
        <div className={cn(
          "w-12 h-12 text-white rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110",
          iconColors[variant]
        )}>
          <Icon size={24} />
        </div>
        <div>
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">{title}</h3>
          <div className="flex items-baseline gap-1">
             <span className="text-3xl font-black tracking-tighter text-foreground">{value}</span>
             <span className="text-[10px] font-bold opacity-60 ml-1 italic">{description}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
