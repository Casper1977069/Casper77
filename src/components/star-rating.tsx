import { starString } from "@/lib/reviews";

export function StarRating({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating} out of 5 stars`} className="text-amber-500">
      {starString(rating)}
    </span>
  );
}
