"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, useFormContext, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { updateExperience } from "@/app/lib/actions";
import { City } from "@/app/lib/definitions";
import { ProfessionRequestForm } from "./professionReqForm";
import {
  FormProgress,
  MonthYearField,
  RatingField,
  SearchableSelectField,
  StepHeading,
  TagsField,
  useRevalidateOnFix,
} from "./experience-fields";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

// Schemas
const step1Schema = z.object({
  profession_id: z.number().min(1, "الرجاء اختيار التخصص"),
  city_id: z.number().min(1, "الرجاء اختيار المدينة"),
  place: z.string().min(2, "الرجاء إدخال اسم المكان"),
});

const step2Schema = z.object({
  year: z.string().min(1, "الرجاء تحديد سنة و شهر بدايتك في المكان"),
  rotation: z.string().optional(),
  working_hours: z.string().optional(),
});

const step3Schema = z.object({
  description: z.string().min(10, "الوصف يجب أن يكون 10 أحرف على الأقل"),
  departments: z.string().min(3, "الأقسام يجب أن تكون 3 أحرف على الأقل"),
  requirements: z.string().optional(),
  interview_info: z.string().optional(),
});

const step4Schema = z.object({
  positives: z.string().min(3, "الإيجابيات يجب أن تكون 3 أحرف على الأقل"),
  negatives: z.string().min(3, "السلبيات يجب أن تكون 3 أحرف على الأقل"),
  tags: z.array(z.string()).optional(),
  rating: z.number().min(1, "التقييم مطلوب").max(5),
  contact: z.string().optional(),
});

const formSchema = step1Schema
  .merge(step2Schema)
  .merge(step3Schema)
  .merge(step4Schema);

// Step Components - Same as in multi-stepsForm.tsx
const Step1 = ({
  professions,
  cities,
}: {
  professions: any[];
  cities: City[];
}) => {
  const { control } = useFormContext();

  return (
    <>
      <SearchableSelectField
        name="profession_id"
        label="التخصص"
        placeholder="اختر التخصص"
        searchPlaceholder="ابحث عن تخصص..."
        emptyText="لم يتم العثور على تخصص."
        options={professions.map((p) => ({ value: Number(p.id), label: p.name }))}
        listClassName="max-h-[180px]"
        scrollOnOpen
      >
        <p className="text-sm">
          لم تجد تخصصك؟ <ProfessionRequestForm source="صفحة التجربة" />
        </p>
      </SearchableSelectField>

      <SearchableSelectField
        name="city_id"
        label="المدينة"
        placeholder="اختر المدينة"
        searchPlaceholder="ابحث عن مدينة..."
        emptyText="لم يتم العثور على مدينة."
        options={cities.map((c) => ({ value: Number(c.id), label: c.name_ar }))}
        listClassName="max-h-[220px]"
      />

      {/* Place */}
      <FormField
        control={control}
        name="place"
        render={({ field }) => (
          <FormItem dir="rtl">
            <FormLabel>المكان</FormLabel>
            <FormControl>
              <Input
                placeholder="اسم المستشفى أو المركز"
                aria-required="true"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};

const Step2 = () => {
  const { control } = useFormContext();
  return (
    <>
      <MonthYearField />

      <FormField
        control={control}
        name="rotation"
        render={({ field }) => (
          <FormItem dir="rtl">
            <FormLabel>الروتيشن (اختياري)</FormLabel>
            <FormControl>
              <Input placeholder="مثال: الاول" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="working_hours"
        render={({ field }) => (
          <FormItem dir="rtl">
            <FormLabel>ساعات العمل (اختياري)</FormLabel>
            <FormControl>
              <Input placeholder="مثال: من ٨ صباحاً إلى ٤ مساءً" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};

const Step3 = () => {
  const { control } = useFormContext();
  return (
    <>
      <FormField
        control={control}
        name="description"
        render={({ field }) => (
          <FormItem dir="rtl">
            <FormLabel>الوصف</FormLabel>
            <FormControl>
              <Textarea
                className="min-h-60"
                placeholder="تحدث عن تجربتك بالتفصيل"
                aria-required="true"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="departments"
        render={({ field }) => (
          <FormItem dir="rtl">
            <FormLabel>الأقسام</FormLabel>
            <FormControl>
              <Textarea
                className="min-h-18"
                placeholder="أقسام المستشفى مفصولة بفاصلة"
                aria-required="true"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="requirements"
        render={({ field }) => (
          <FormItem dir="rtl">
            <FormLabel>المتطلبات (اختياري)</FormLabel>
            <FormControl>
              <Input placeholder="مقابلة, ستيب, اختبار ... " {...field} />
            </FormControl>
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="interview_info"
        render={({ field }) => (
          <FormItem dir="rtl">
            <FormLabel>معلومات المقابلة (اختياري)</FormLabel>
            <FormControl>
              <Textarea
                className="max-h-40"
                placeholder="نوعيه الاسئله المطروحه ،المواضيع التي تم التركيز عليها ... "
                {...field}
                rows={4}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};

const Step4 = ({ tags }: { tags: string[] }) => {
  const { control } = useFormContext();

  return (
    <>
      <FormField
        control={control}
        name="positives"
        render={({ field }) => (
          <FormItem dir="rtl">
            <FormLabel>الإيجابيات</FormLabel>
            <FormControl>
              <Textarea
                className="max-h-40"
                placeholder="الجوانب الإيجابية"
                aria-required="true"
                {...field}
                rows={4}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="negatives"
        render={({ field }) => (
          <FormItem dir="rtl">
            <FormLabel>السلبيات</FormLabel>
            <FormControl>
              <Textarea
                className="max-h-40"
                placeholder="الجوانب السلبية"
                aria-required="true"
                {...field}
                rows={4}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <RatingField />
      <TagsField tags={tags} />

      <FormField
        control={control}
        name="contact"
        render={({ field }) => (
          <FormItem dir="rtl">
            <FormLabel>معلومات التواصل (اختياري)</FormLabel>
            <FormControl>
              <Input
                placeholder="رقم الجوال أو حساب التواصل الاجتماعي "
                {...field}
              />
            </FormControl>
            <FormDescription className="text-xs">
              سيتمكن المستخدمون من التواصل معك لطرح الأسئلة
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};

const formSteps = [
  {
    id: "step-1",
    title: "المعلومات الأساسية",
    schema: step1Schema,
    component: Step1,
  },
  {
    id: "step-2",
    title: "وقت الروتيشن ",
    schema: step2Schema,
    component: Step2,
  },
  { id: "step-3", title: "الوصف", schema: step3Schema, component: Step3 },
  {
    id: "step-4",
    title: "تفاصيل إضافية",
    schema: step4Schema,
    component: Step4,
  },
];

type ExperienceFormValues = z.infer<typeof formSchema>;

export default function ExperienceEditForm({
  experience,
  professions,
  tags,
  cities,
}: {
  experience: any;
  professions: any[];
  tags: string[];
  cities: City[];
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const [loading, setLoading] = useState(false);
  const [editToken, setEditToken] = useState<string | null>(null);
  const [allowSubmit, setAllowSubmit] = useState(false);
  const router = useRouter();

  // Format year from database (handles Date object, YYYY-MM-DD, or YYYY-MM formats)
  const formatYear = (yearValue: any) => {
    if (!yearValue) return "";

    // If it's a Date object
    if (yearValue instanceof Date) {
      return `${yearValue.getFullYear()}-${(yearValue.getMonth() + 1).toString().padStart(2, "0")}`;
    }

    if (typeof yearValue === "string") {
      // If it's YYYY-MM-DD format, extract YYYY-MM
      if (yearValue.match(/^\d{4}-\d{2}-\d{2}/)) {
        return yearValue.slice(0, 7);
      }
      // If it's already in YYYY-MM format
      if (yearValue.match(/^\d{4}-\d{2}$/)) return yearValue;
      // Try parsing as date string
      const date = new Date(yearValue);
      if (!isNaN(date.getTime())) {
        return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, "0")}`;
      }
    }

    return "";
  };

  const methods = useForm<ExperienceFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      profession_id: experience.profession_id || 0,
      city_id: experience.city_id || 0,
      year: formatYear(experience.year),
      place: experience.place || "",
      rotation: experience.rotation || "",
      working_hours: experience.working_hours || "",
      description: experience.description || "",
      positives: experience.positives || "",
      negatives: experience.negatives || "",
      departments: experience.departments || "",
      requirements: experience.requirements || "",
      rating: experience.rating || 0,
      tags: (experience.tags || []) as string[],
      interview_info: experience.interview_info || "",
      contact: experience.contact || "",
    },
    mode: "onSubmit",
  });

  const { trigger, handleSubmit } = methods;
  useRevalidateOnFix(methods);
  const isFinalStep = currentStep === formSteps.length - 1;

  useEffect(() => {
    // Check if user has edit token for this experience
    const editTokens = JSON.parse(
      localStorage.getItem("experienceEditTokens") || "{}",
    );
    const token = editTokens[experience.id];

    if (!token) {
      toast.error("ليس لديك صلاحية لتعديل هذه التجربة");
      router.push(`/experience/${experience.id}`);
      return;
    }

    setEditToken(token);
  }, [experience.id, router]);

  const handleNextStep = async () => {
    const isStepValid = await trigger(
      Object.keys(
        formSteps[currentStep].schema.shape,
      ) as (keyof ExperienceFormValues)[],
      { shouldFocus: true }, // take the user to the first problem
    );
    if (isStepValid) {
      setAllowSubmit(false); // Reset on step change
      setCurrentStep((s) => s + 1);
    }
  };

  const handlePrevStep = () => {
    setAllowSubmit(false);
    setCurrentStep((s) => s - 1);
  };

  // Enable submit only after user has been on final step
  useEffect(() => {
    if (isFinalStep) {
      // Small delay to prevent auto-submission on step change
      const timer = setTimeout(() => setAllowSubmit(true), 100);
      return () => clearTimeout(timer);
    }
  }, [isFinalStep]);

  const onSubmit = async (data: any) => {
    // Prevent accidental auto-submission when step changes
    if (!allowSubmit || loading) {
      return;
    }

    if (!editToken) {
      toast.error("رمز التعديل مفقود");
      return;
    }

    setLoading(true);
    const formData = new FormData();

    // Add experience ID and edit token
    formData.append("experience_id", experience.id);
    formData.append("edit_token", editToken);

    Object.entries(data).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => formData.append(key, v));
      } else {
        formData.append(key, value as any);
      }
    });

    try {
      const res = await updateExperience({}, formData);

      if (res?.message) {
        if (res.message.includes("❌") || res.message.includes("⚠️")) {
          toast.error(res.message, { richColors: true });
        } else {
          toast.success(res.message, { richColors: true });
          router.push(`/experience/${experience.id}`);
        }
      } else {
        toast.error("حدث خطأ غير متوقع", { richColors: true });
      }
    } catch (err) {
      console.error(err);
      toast.error("تعذر تحديث التجربة" + err, { richColors: true });
    } finally {
      setLoading(false);
    }
  };

  if (!editToken) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p role="status" className="sr-only">
          جاري التحميل...
        </p>
        <Loader2 className="animate-spin h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl">
      <CardHeader className="flex flex-col items-center text-center">
        <h1 className="text-2xl leading-none font-bold">تعديل التجربة</h1>
        <FormProgress steps={formSteps} currentStep={currentStep} />
      </CardHeader>

      <FormProvider {...methods}>
        <Form {...methods}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="relative space-y-6">
                <StepHeading
                  ref={stepHeadingRef}
                  title={formSteps[currentStep].title}
                  currentStep={currentStep}
                  totalSteps={formSteps.length}
                />
              {currentStep === 0 && (
                <Step1 professions={professions} cities={cities} />
              )}
              {currentStep === 1 && <Step2 />}
              {currentStep === 2 && <Step3 />}
              {currentStep === 3 && <Step4 tags={tags} />}
            </CardContent>
            <CardFooter className="flex mt-8 justify-between">
              <Button
                type="button"
                variant="outline"
                disabled={currentStep === 0}
                onClick={handlePrevStep}
              >
                العودة
              </Button>

              {isFinalStep ? (
                <Button type="submit" aria-disabled={loading}>
                    {loading && <Loader2 className="animate-spin" />}
                    {loading ? "جاري الحفظ..." : "حفظ التعديلات"}
                  </Button>
              ) : (
                <Button type="button" onClick={handleNextStep}>
                  التالي
                </Button>
              )}
            </CardFooter>
          </form>
        </Form>
      </FormProvider>
    </div>
  );
}
