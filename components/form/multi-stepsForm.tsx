"use client";

import { useEffect, useRef, useState } from "react";
import {
  useForm,
  useFormContext,
  FormProvider,
  useFieldArray,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { set, z } from "zod";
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
import { useFormDraft } from "@/hooks/useFormDraft";
import { DraftBanner } from "@/components/ui/draft-banner";
import { Loader2 } from "lucide-react";
import { createExperience } from "@/app/lib/actions";
import { fetchProfessions } from "@/app/lib/data";
import { City } from "@/app/lib/definitions";
import Link from "next/link";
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

// ---------------- Zod Schemas ----------------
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

// ---------------- Step Components ----------------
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

// Step2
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

// Step3
const Step3 = () => {
  const { control } = useFormContext();

  return (
    <>
      <div className="flex text-xs text-muted-foreground flex-col gap-2">
        تجربتك تُنشر بدون اسمك ولا أي معلومة تعرّف بك.
        <span className="block"> اكتب بصراحة، هذا اللي يفيد اللي بعدك.</span>
      </div>
      <FormField
        control={control}
        name="description"
        render={({ field }) => (
          <FormItem dir="rtl">
            <FormLabel>الوصف</FormLabel>
            <FormControl>
              <Textarea
                className="min-h-60"
                placeholder="تحدث عن تجربتك بالتفصيل:
                هل يتم تحديد أخصائي لكل طالب؟
هل تمسك مرضى لحالك؟
كيف تعامل الأخصائيين؟
هل البيئة تعليمية؟
هل فيه متطلبات (برزنتيشن/بحث)؟
هل يعتبرون دقيقين في اوقات الدوام والغياب؟
أنواع الحالات اللي تشوفها؟ وكيف الغياب وإجراءاته ؟
 والمواقف والمطاعم؟
                الخ..."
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
      {/* Interview Information */}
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

// Step4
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

      {/* Contact Information */}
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

// Steps setup
const formSteps = [
  {
    id: "step-1",
    title: "المكان والتخصص",
    schema: step1Schema,
    component: Step1,
  },
  {
    id: "step-2",
    title: "التوقيت والدوام",
    schema: step2Schema,
    component: Step2,
  },
  { id: "step-3", title: "تجربتك", schema: step3Schema, component: Step3 },
  {
    id: "step-4",
    title: "خلاصة التجربة",
    schema: step4Schema,
    component: Step4,
  },
];

// ---------------- Main Form ----------------
type ExperienceFormValues = z.infer<typeof formSchema>;

export default function ExperienceForm({
  professions,
  tags,
  cities,
}: {
  professions: any[];
  tags: string[];
  cities: City[];
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const router = useRouter();

  // Migrate old localStorage keys to new format (one-time cleanup)
  useEffect(() => {
    // Clean up old field-level draft
    const oldDraft = localStorage.getItem("description");
    if (oldDraft) {
      localStorage.removeItem("description");
    }
    // Clean up old field-level draft format
    const oldFieldDraft = localStorage.getItem("draft_experience_description");
    if (oldFieldDraft) {
      localStorage.removeItem("draft_experience_description");
    }
  }, []);

  const methods = useForm<ExperienceFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      profession_id: 0,
      city_id: 0,
      year: "",
      place: "",
      rotation: "",
      working_hours: "",
      description: "",
      positives: "",
      negatives: "",
      departments: "",
      requirements: "",
      rating: 0,
      tags: [] as string[],
      interview_info: "",
      contact: "",
    },
    mode: "onSubmit",
  });

  const [loading, setLoading] = useState(false);
  const [allowSubmit, setAllowSubmit] = useState(false);

  const { trigger, handleSubmit, watch, reset } = methods;
  useRevalidateOnFix(methods);
  const formValues = watch();
  const isFinalStep = currentStep === formSteps.length - 1;

  // Form-level draft storage
  const formDraft = useFormDraft({
    key: "experience_form",
    formValues,
    currentStep,
    totalSteps: formSteps.length,
    descriptionField: "description",
    onRestore: (values, step) => {
      reset(values);
      setCurrentStep(step);
    },
  });

  // The banner disappears with the button that was pressed, so give focus a home
  const closeDraftBanner = (action: () => void) => {
    action();
    requestAnimationFrame(() => stepHeadingRef.current?.focus());
  };

  // Enable submit only after user has been on final step
  useEffect(() => {
    if (isFinalStep) {
      const timer = setTimeout(() => setAllowSubmit(true), 100);
      return () => clearTimeout(timer);
    }
  }, [isFinalStep]);

  const handleNextStep = async () => {
    console.log(currentStep, isFinalStep);
    const isStepValid = await trigger(
      Object.keys(
        formSteps[currentStep].schema.shape,
      ) as (keyof ExperienceFormValues)[],
      { shouldFocus: true }, // take the user to the first problem
    );
    if (isStepValid) {
      setAllowSubmit(false);
      setCurrentStep((s) => s + 1);
    }
  };

  const handlePrevStep = () => {
    setAllowSubmit(false);
    setCurrentStep((s) => s - 1);
  };

  const onSubmit = async (data: any) => {
    if (!allowSubmit || loading) return;
    setLoading(true);
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => formData.append(key, v));
      } else {
        formData.append(key, value as any);
      }
    });

    try {
      const res = await createExperience({}, formData);
      console.log({ res });

      if (res?.message) {
        // Only a saved experience has an id; anything else is a rejection (❌ or ⚠️)
        if (!res.experienceId) {
          toast.error(res.message, { richColors: true });
        } else {
          toast.success(res.message, { richColors: true });

          // Save edit token to localStorage
          if (res.editToken) {
            const editTokens = JSON.parse(
              localStorage.getItem("experienceEditTokens") || "{}",
            );
            editTokens[res.experienceId] = res.editToken;
            localStorage.setItem(
              "experienceEditTokens",
              JSON.stringify(editTokens),
            );
          }

          // Clear form draft on successful submission
          formDraft.clearDraft();

          methods.reset(); // ✅ clear form after success
          setCurrentStep(0); // ✅ reset to step 1 if you want
          router.push("/");
        }
      } else {
        toast.error("حدث خطأ غير متوقع", { richColors: true });
      }
    } catch (err) {
      console.error(err);
      toast.error("تعذر إرسال التجربة" + err, { richColors: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="w-full mt-11 flex items-center justify-center p-4 pb-24 sm:pb-4"
    >
      <div className="w-full max-w-2xl  ">
        <CardHeader className="flex flex-col items-center text-center">
          <h1 className="text-2xl leading-none font-bold">أضف تجربتك في الامتياز</h1>
          <FormProgress steps={formSteps} currentStep={currentStep} />
        </CardHeader>

        {/* Draft restoration banner */}
        {formDraft.showBanner && (
          <div className="px-6 mb-4">
            <DraftBanner
              preview={formDraft.draftPreview}
              currentStep={formDraft.draftStep}
              totalSteps={formDraft.totalSteps}
              onRestore={() => closeDraftBanner(formDraft.restore)}
              onDiscard={() => closeDraftBanner(formDraft.discard)}
              restoreLabel="متابعة من حيث توقفت"
              discardLabel="بدء من جديد"
            />
          </div>
        )}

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
                {/* Conditionally render the step component */}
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
                    {loading ? "جاري الإرسال..." : "إرسال"}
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
    </div>
  );
}
