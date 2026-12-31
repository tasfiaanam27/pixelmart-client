import Link from "next/link";

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#F8F5F0] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#E9DED2] bg-white p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F7EDE5] text-2xl text-[#80583F]">
          !
        </div>
        <h1 className="mt-5 text-2xl font-bold text-[#38291F]">
          Payment Cancelled
        </h1>
        <p className="mt-3 text-sm leading-7 text-[#806C5C]">
          Your payment was not completed. You can return to your cart and
          try again whenever you're ready.
        </p>
        <Link
          href="/cart"
          className="mt-7 inline-flex rounded-xl bg-[#80583F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#68452F]"
        >
          Return to Cart
        </Link>
      </div>
    </main>
  );
}
