import Link from "next/link";

export default function PaymentSuccessPage() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#F8F5F0] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#E9DED2] bg-white p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F1E8] text-2xl text-green-700">
          ✓
        </div>
        <h1 className="mt-5 text-2xl font-bold text-[#38291F]">
          Payment Submitted
        </h1>
        <p className="mt-3 text-sm leading-7 text-[#806C5C]">
          Thank you for your purchase. Your payment is being verified.
          Your order will be available after Stripe confirms the payment.
        </p>
        <Link
          href="/dashboard/buyer"
          className="mt-7 inline-flex rounded-xl bg-[#80583F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#68452F]"
        >
          Go to Buyer Dashboard
        </Link>
      </div>
    </main>
  );
}
