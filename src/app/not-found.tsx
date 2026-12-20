import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#07070B] px-4 text-center">
      <p className="font-display text-8xl sm:text-9xl font-extrabold text-[#C8FF2E]">
        404
      </p>
      <h1 className="mt-4 font-heading text-2xl sm:text-3xl font-bold text-white">
        This frequency doesn’t exist.
      </h1>
      <p className="mt-2 max-w-md text-sm text-white/60">
        The page you’re looking for may have moved or sold out. Head back to explore all four VYORA drinks.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-7 py-3.5 font-heading text-sm font-extrabold text-[#070A05] hover:bg-white transition"
      >
        <ArrowLeft className="h-4 w-4" /> Back to VYORA Home
      </Link>
    </div>
  );
}
