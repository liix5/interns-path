import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Filled = solid green, empty = outline, so the difference isn't colour alone. */
export function starClassName(filled: boolean) {
  return filled ? "text-success fill-success" : "text-muted-foreground";
}

/** Read-only rating, announced as one image: "التقييم: 4 من 5". */
export function StarRating({
  rating,
  starSize = "h-4 w-4",
}: {
  rating: number;
  starSize?: string;
}) {
  return (
    <div role="img" aria-label={`التقييم: ${rating} من 5`} className="flex w-fit gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          strokeWidth={1.5}
          className={cn(starSize, starClassName(i < rating))}
        />
      ))}
    </div>
  );
}
