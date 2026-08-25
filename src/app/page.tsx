import Link from "next/link";

import { StarRating } from "@/components/star-rating";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/pricing";
import { summarizeReviews } from "@/lib/reviews";
import { SERVICES } from "@/lib/services";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const reviews = await prisma.review
    .findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      take: 3,
    })
    .catch(() => []);
  const summary = summarizeReviews(reviews);

  return (
    <div>
      <section className="bg-teal-700 text-white">
        <div className="mx-auto max-w-5xl px-4 py-16">
          <h1 className="max-w-2xl text-4xl font-bold sm:text-5xl">
            A kwik clean that actually feels klean.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-teal-50">
            Homes, offices and post construction sites across the area. Get an instant
            price, pick your day and pay online — no phone tag required.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/book"
              className="rounded-full bg-white px-6 py-3 font-semibold text-teal-700 hover:bg-teal-50"
            >
              Get my price
            </Link>
            {summary.count > 0 && (
              <span className="flex items-center gap-2 text-sm text-teal-50">
                <StarRating rating={summary.average} />
                {summary.average} from {summary.count} review
                {summary.count === 1 ? "" : "s"}
              </span>
            )}
          </div>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-2xl font-bold">What we clean</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <article
              key={service.id}
              className="flex flex-col rounded-2xl border border-slate-200 p-5 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-teal-800">{service.name}</h3>
              <p className="text-sm font-medium text-slate-500">{service.tagline}</p>
              <p className="mt-3 flex-1 text-sm text-slate-600">{service.description}</p>
              <p className="mt-4 text-sm font-semibold">
                From {formatCents(service.baseCents)}
              </p>
              <Link
                href={`/book?service=${service.id}`}
                className="mt-3 text-sm font-semibold text-teal-700 hover:underline"
              >
                Book this service →
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-14">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-bold">What customers say</h2>
            <Link href="/reviews" className="text-sm font-semibold text-teal-700 hover:underline">
              Read all reviews →
            </Link>
          </div>
          {reviews.length === 0 ? (
            <p className="mt-4 text-slate-600">
              No reviews yet — be the first to{" "}
              <Link href="/reviews" className="text-teal-700 underline">
                leave one
              </Link>
              .
            </p>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {reviews.map((review) => (
                <blockquote
                  key={review.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 text-sm shadow-sm"
                >
                  <StarRating rating={review.rating} />
                  <p className="mt-3 text-slate-700">{review.comment}</p>
                  <footer className="mt-3 font-semibold text-slate-900">
                    {review.customerName}
                  </footer>
                </blockquote>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
