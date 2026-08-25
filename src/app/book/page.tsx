import { BookingForm } from "@/components/booking-form";

export const metadata = { title: "Book a cleaning — Kwik n Klean" };

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">Book a cleaning</h1>
      <p className="mt-2 text-slate-600">
        Your price updates as you go. Pay online and we will confirm by email.
      </p>
      <div className="mt-8">
        <BookingForm initialService={service} />
      </div>
    </div>
  );
}
