import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F5F0] px-5">
      <div className="w-full max-w-md rounded-3xl border border-[#E8DED2] bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EFE7DC]">
          <ShieldAlert size={32} className="text-[#80583F]" />
        </div>

        <h1 className="text-3xl font-bold text-[#38291F]">
          Access Denied
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#806F61]">
          You do not have permission to access this page.
          Please sign in with an account that has the required role.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#38291F] px-6 py-3 font-semibold text-white transition hover:bg-[#80583F]"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>
      </div>
    </main>
  );
}
