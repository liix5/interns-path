"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { StarRating } from "@/components/ui/star-rating";
import { Loader2, Pencil } from "lucide-react";
import { useState, useEffect } from "react";
import { Experience } from "@/app/lib/definitions";
import { Button } from "@/components/ui/button";

type ExperienceCardPreviewProps = {
  experience: Experience;
};

export default function ExperienceCardPreview({
  experience,
}: ExperienceCardPreviewProps) {
  const [Loading, setLoading] = useState(false);
  const [canEdit, setCanEdit] = useState(false);

  const {
    id,
    profession,
    place,
    city,
    year,
    rotation,
    tags = [],
    rating = 0,
    description: expText,
  } = experience;

  useEffect(() => {
    // Check if user has edit token for this experience
    const editTokens = JSON.parse(
      localStorage.getItem("experienceEditTokens") || "{}",
    );
    setCanEdit(!!editTokens[id]);
  }, [id]);

  return (
    <Card
      className="w-full relative h-full min-h-[280px] shadow-sm rounded-xl border hover:shadow-md transition"
      dir="rtl"
    >
      <CardHeader>
        <CardTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h3 className="text-lg font-semibold">
            {profession}
            <span className="sr-only"> في {place}</span>
          </h3>
          <span className="text-sm text-foreground/80">
            {city && `${city} - `}{place}
          </span>{" "}
          <div className="flex  items-center gap-2 text-sm text-foreground/80">
            <span>
              {" "}
              {experience.year instanceof Date
                ? experience.year.getFullYear()
                : experience.year}
            </span>{" "}
            <span aria-hidden="true">•</span> <span>الروتيشن {rotation}</span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Tags */}
        {tags.length > 0 && (
          <ul aria-label="الوسوم" className="flex flex-wrap gap-2">
            {tags.slice(0, 3).map((tag, idx) => (
              <li key={idx} className="flex">
                <Badge variant="secondary">{tag}</Badge>
              </li>
            ))}
            {tags.length > 3 && (
              <li className="flex">
                <Badge variant="outline">
                  <span aria-hidden="true">+{tags.length - 3}</span>
                  <span className="sr-only">
                    وسوم أخرى: {tags.length - 3}
                  </span>
                </Badge>
              </li>
            )}
          </ul>
        )}

        {/* Rating */}
        {rating > 0 && <StarRating rating={rating} />}

        {/* Experience snippet */}
        <p className="text-sm mb-8 text-foreground line-clamp-3">
          {expText.length > 180 ? expText.slice(0, 180) + "..." : expText}
        </p>

        {/* Link */}
        <div className="absolute bottom-2 left-5 flex gap-3 items-center">
          <Link
            onClick={() => setLoading(true)}
            href={`/experience/${id}`}
            className="inline-flex min-h-11 items-center gap-1 text-primary hover:underline text-sm font-medium"
          >
            اقرأ المزيد
            <span className="sr-only">
              عن تجربة {profession} في {place}
            </span>
            {Loading ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <span aria-hidden="true">&larr;</span>
            )}
          </Link>
          {canEdit && (
            <Button asChild variant="outline" size="sm" className="gap-1">
              <Link href={`/experience/${id}/edit`}>
                <Pencil className="h-3 w-3" />
                تعديل
                <span className="sr-only">
                  تجربة {profession} في {place}
                </span>
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
