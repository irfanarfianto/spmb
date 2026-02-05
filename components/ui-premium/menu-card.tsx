import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface MenuCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href?: string;
  buttonText: string;
  variant?: "emerald" | "indigo" | "amber" | "zinc";
  onClick?: () => void;
}

export function MenuCard({
  title,
  description,
  icon: Icon,
  href,
  buttonText,
  variant = "zinc",
  onClick
}: MenuCardProps) {
  const variants = {
    emerald: "bg-emerald-500/5 border-emerald-500/20 group-hover:bg-emerald-500/10",
    indigo: "bg-indigo-500/5 border-indigo-500/20 group-hover:bg-indigo-500/10",
    amber: "bg-amber-500/5 border-amber-500/20 group-hover:bg-amber-500/10",
    zinc: "bg-zinc-500/5 border-zinc-500/20 group-hover:bg-zinc-500/10",
  };

  const iconColors = {
    emerald: "bg-emerald-600 dark:bg-emerald-500",
    indigo: "bg-indigo-600 dark:bg-indigo-500",
    amber: "bg-amber-600 dark:bg-amber-500",
    zinc: "bg-zinc-600 dark:bg-zinc-500",
  };

  const buttonVariants = {
    emerald: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20",
    indigo: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20",
    amber: "bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20",
    zinc: "bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 shadow-zinc-900/20",
  };

  const cardContent = (
    <div className={cn(
      "p-6 border rounded-2xl group transition-all duration-300 h-full flex flex-col",
      variants[variant]
    )}>
      <div className="flex items-center gap-4 mb-6">
        <div className={cn(
          "w-12 h-12 text-white rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110",
          iconColors[variant]
        )}>
          <Icon size={24} />
        </div>
        <div>
          <h3 className={cn(
            "font-bold text-lg tracking-tight",
            variant === "emerald" ? "text-emerald-900 dark:text-emerald-50" : "text-foreground"
          )}>{title}</h3>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{description}</p>
        </div>
      </div>
      
      <div className="mt-auto">
        {href ? (
          <Link href={href}>
            <Button className={cn(
              "w-full font-bold uppercase tracking-widest text-[10px] h-11 rounded-xl shadow-lg transition-all active:scale-95",
              buttonVariants[variant]
            )}>
              {buttonText}
            </Button>
          </Link>
        ) : (
          <Button 
            onClick={onClick}
            className={cn(
              "w-full font-bold uppercase tracking-widest text-[10px] h-11 rounded-xl shadow-lg transition-all active:scale-95",
              buttonVariants[variant]
            )}
          >
            {buttonText}
          </Button>
        )}
      </div>
    </div>
  );

  return cardContent;
}
