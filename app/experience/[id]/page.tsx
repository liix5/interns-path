import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ExperienceCard from "@/components/Experience/ExperienceCard";
import { fetchExperienceById } from "@/app/lib/data";

type PageProps = { params: Promise<{ id: string }> };

// The title and the page both need the experience; cache keeps it to one query
const getExperience = cache(fetchExperienceById);

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const experience = await getExperience((await params).id);
  if (!experience) return {};

  return {
    title: `تجربة ${experience.profession} في ${experience.place} | مسار الامتياز`,
  };
}

export default async function ExperiencePage({ params }: PageProps) {
  const experience = await getExperience((await params).id);

  if (!experience) return notFound();

  return (
    <div className="mx-5 my-8" dir="rtl">
      <ExperienceCard experience={experience} />
    </div>
  );
}
