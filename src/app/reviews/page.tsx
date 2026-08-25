import { ReviewForm } from "@/components/review-form";
import { StarRating } from "@/components/star-rating";
import { prisma } from "@/lib/prisma";
import { summarizeReviews } from "@/lib/reviews";
import { getService } from "@/lib/services";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reviews — Kwik n Klean" };

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ booking?: string }>;
}) {
  const { booking } = await searchParams;
  const reviews = await prisma.review
    .findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 100 })
    .catch(() => []);
  const summary = summarizeReviews(reviews);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">Reviews</h1>
      {summary.count > 0 ? (
        <p className="mt-2 flex items-center gap-2 text-slate-600">
          <StarRating rating={summary.average} />
          {summary.average} average from {summary.count} review
          {summary.count === 1 ? "" : "s"}
        </p>
      ) : (
        <p className="mt-2 text-slate-600">No reviews yet.</p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-4">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-2xl border border-slate-200 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{review.customerName}</p>
                <StarRating rating={review.rating} />
              </div>
              <p className="mt-2 text-sm text-slate-700">{review.comment}</p>
              <p className="mt-2 text-xs text-slate-500">
                {getService(review.serviceType ?? "")?.name ?? "Cleaning"} ·{" "}
                {review.createdAt.toDateString()}
              </p>
            </article>
          ))}
        </div>
        <ReviewForm bookingId={booking} />
      </div>
    </div>
  );
}
