import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center px-4 py-16">
      <div className="w-full rounded-2xl border border-white/[0.09] bg-[#090C16]/90 p-10 text-center">
        <p className="font-mono-tech text-xs uppercase tracking-widest text-[#00D2FF]">
          Error 404
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold text-[#F5F7FA]">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          The page or discussion thread you requested doesn&apos;t exist or has
          been moved.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-2.5 font-display text-xs font-bold text-[#05070D] transition hover:bg-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
}
