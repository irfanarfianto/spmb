import { SignUpForm } from "@/components/sign-up-form";
import Link from "next/link";
import Image from "next/image";

export default function Page() {
  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-6 md:p-10 bg-background overflow-hidden">
      {/* BACKGROUND EFFECTS (Consistent with Landing Page) */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/[0.03] dark:bg-emerald-500/[0.05] blur-[120px] rounded-full" />
        <div className="absolute bottom-[20%] right-[-5%] w-[30%] h-[50%] bg-blue-500/[0.03] dark:bg-blue-500/[0.05] blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-10 dark:opacity-20" />
      </div>

      {/* TOP LOGO / BACK LINK */}
      <div className="absolute top-8 left-8 z-20 hidden md:block">
        <Link href="/" className="flex items-center gap-3 group">
          <Image src="/Logo-UIN.png" alt="Logo" width={40} height={40} className="h-10 w-auto dark:brightness-0 dark:invert transition-transform group-hover:scale-110" />
          <div className="flex flex-col -space-y-1">
            <span className="text-lg font-bold tracking-tight text-foreground">Pascasarjana</span>
            <span className="text-[8px] font-semibold tracking-[0.15em] uppercase text-muted-foreground">UIN KH. Abdurrahman Wahid</span>
          </div>
        </Link>
      </div>

      <div className="w-full max-w-md relative z-10 py-10">
        <SignUpForm />
      </div>

      {/* FOOTER MINI */}
      <div className="relative z-10 mt-auto pt-10 text-center">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em]">
          © 2026 PMB PASCASARJANA — UIN GUS DUR.
        </p>
      </div>
    </div>
  );
}
