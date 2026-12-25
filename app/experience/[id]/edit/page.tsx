import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchExperienceForEdit, fetchProfessions, fetchTags, fetchCities } from "@/app/lib/data";
import ExperienceEditForm from "@/components/form/ExperienceEditForm";

export const metadata: Metadata = {
  title: "تعديل التجربة | مسار الامتياز",
};

export default async function EditExperiencePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const experience = await fetchExperienceForEdit((await params).id);

  if (!experience) return notFound();

  const [professions, tags, cities] = await Promise.all([
    fetchProfessions(),
    fetchTags(),
    fetchCities(),
  ]);

  return (
    <div dir="rtl" className="w-full mt-11 flex items-center justify-center p-4">
      <ExperienceEditForm
        experience={experience}
        professions={professions}
        tags={tags}
        cities={cities}
      />
    </div>
  );
}
