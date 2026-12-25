"use client";

// Fields shared by the "add" and "edit" experience forms.

import { useEffect, useId, useRef, useState } from "react";
import { useFormContext, type UseFormReturn } from "react-hook-form";
import { Check, ChevronsUpDown, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { starClassName } from "@/components/ui/star-rating";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  FormControl,
  FormField,
  FormGroupLabel,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const months = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

const generateYears = () => {
  const years: string[] = [];
  for (let i = new Date().getFullYear(); i >= 2018; i--) {
    years.push(i.toString());
  }
  return years;
};
const years = generateYears();

/** Popover trigger that announces both the field label and its current value. */
function FieldTrigger({
  className,
  children,
  icon,
  ...props
}: React.ComponentProps<typeof Button> & { icon?: React.ReactNode }) {
  const { formLabelId } = useFormField();
  const valueId = useId();

  return (
    <Button
      variant="outline"
      aria-labelledby={`${formLabelId} ${valueId}`}
      className={cn("w-full border-input", className)}
      {...props}
    >
      <span id={valueId}>{children}</span>
      {icon}
    </Button>
  );
}

// ---------------- Searchable select (profession, city) ----------------
export function SearchableSelectField({
  name,
  label,
  placeholder,
  searchPlaceholder,
  emptyText,
  options,
  listClassName,
  scrollOnOpen = false,
  children,
}: {
  name: string;
  label: string;
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  options: { value: number; label: string }[];
  listClassName?: string;
  scrollOnOpen?: boolean;
  children?: React.ReactNode;
}) {
  const { control } = useFormContext();
  const [open, setOpen] = useState(false);
  const itemRef = useRef<HTMLDivElement>(null);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next || !scrollOnOpen) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    requestAnimationFrame(() => {
      itemRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  };

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem ref={itemRef} dir="rtl" className="w-full scroll-mt-4">
          <FormLabel>{label}</FormLabel>
          <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
              <FormControl>
                <FieldTrigger
                  ref={field.ref}
                  role="combobox"
                  aria-required="true"
                  className={cn(
                    "justify-between",
                    !field.value && "text-muted-foreground",
                  )}
                  icon={
                    <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50 rtl:mr-2 rtl:ml-0" />
                  }
                >
                  {options.find((o) => o.value === field.value)?.label ??
                    placeholder}
                </FieldTrigger>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent
              aria-label={label}
              className="flex max-h-(--radix-popover-available-height) w-(--radix-popover-trigger-width) flex-col overflow-hidden p-0"
              dir="rtl"
              collisionPadding={12}
              updatePositionStrategy="always"
            >
              <Command label={searchPlaceholder}>
                <CommandInput placeholder={searchPlaceholder} className="h-9" />
                <CommandList label={label} className={listClassName}>
                  <CommandEmpty>{emptyText}</CommandEmpty>
                  <CommandGroup>
                    {options.map((option) => (
                      <CommandItem
                        key={option.value}
                        value={`${option.label} ${option.value}`}
                        onSelect={() => {
                          field.onChange(option.value);
                          setOpen(false);
                        }}
                      >
                        {option.label}
                        {field.value === option.value && (
                          <>
                            <span className="sr-only">(الاختيار الحالي)</span>
                            <Check className="mr-auto h-4 w-4" />
                          </>
                        )}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          <FormMessage />
          {children}
        </FormItem>
      )}
    />
  );
}

// ---------------- Month + year ----------------
export function MonthYearField() {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name="year"
      render={({ field }) => {
        const [year, month] = field.value ? field.value.split("-") : ["", ""];
        const monthName = month ? months[parseInt(month) - 1] : undefined;

        return (
          <FormItem dir="rtl" className="flex flex-col w-full">
            <FormLabel>السنة والشهر</FormLabel>
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <FieldTrigger
                    ref={field.ref}
                    className={cn(
                      "pl-3 text-right font-normal",
                      !field.value && "text-muted-foreground",
                    )}
                  >
                    {field.value
                      ? `${monthName} ${year}`
                      : "اختر سنة وشهر بداية تجربتك"}
                  </FieldTrigger>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent
                aria-label="اختيار السنة والشهر"
                className="w-full p-0"
              >
                <div className="flex justify-between gap-0.5 p-2">
                  <Select
                    dir="rtl"
                    onValueChange={(value) => {
                      const newMonth = months.indexOf(value) + 1;
                      field.onChange(
                        `${year || years[0]}-${newMonth.toString().padStart(2, "0")}`,
                      );
                    }}
                    value={monthName ?? ""}
                  >
                    <SelectTrigger
                      aria-label="الشهر"
                      className="w-1/2 rounded-l-none"
                    >
                      <SelectValue placeholder="شهر" />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    dir="rtl"
                    onValueChange={(value) =>
                      field.onChange(`${value}-${month || "01"}`)
                    }
                    value={year}
                  >
                    <SelectTrigger
                      aria-label="السنة"
                      className="w-1/2 rounded-r-none"
                    >
                      <SelectValue placeholder="سنة" />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map((y) => (
                        <SelectItem key={y} value={y}>
                          {y}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}

// ---------------- Rating ----------------
/** Native radios drawn as stars: Tab reaches the group, arrows change the value. */
function StarRadioGroup({
  value,
  onChange,
  name,
  inputRef,
  ...props
}: {
  value: number;
  onChange: (value: number) => void;
  name: string;
  inputRef: React.Ref<HTMLInputElement>;
}) {
  const { formLabelId } = useFormField();

  return (
    <div
      role="radiogroup"
      aria-labelledby={formLabelId}
      aria-required="true"
      className="-mx-1 flex w-fit"
      {...props}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <label
          key={star}
          className="relative cursor-pointer rounded-md p-1 has-focus-visible:ring-[3px] has-focus-visible:ring-ring"
        >
          <input
            type="radio"
            name={name}
            value={star}
            checked={value === star}
            onChange={() => onChange(star)}
            // Focus target when the rating is missing
            ref={star === (value || 1) ? inputRef : undefined}
            className="sr-only"
          />
          <Star
            aria-hidden="true"
            strokeWidth={1.5}
            className={cn("h-6 w-6", starClassName(star <= value))}
          />
          <span className="sr-only">{star} من 5</span>
        </label>
      ))}
    </div>
  );
}

export function RatingField() {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name="rating"
      render={({ field }) => (
        <FormItem>
          <FormGroupLabel>التقييم</FormGroupLabel>
          <FormControl>
            <StarRadioGroup
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              inputRef={field.ref}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

// ---------------- Tags ----------------
function TagToggles({
  tags,
  value,
  onChange,
  ...props
}: {
  tags: string[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const { formLabelId } = useFormField();

  return (
    // aria-invalid isn't valid on a plain group, and tags are optional anyway
    <div
      role="group"
      className="flex flex-wrap gap-2"
      {...props}
      aria-invalid={undefined}
      aria-labelledby={formLabelId}
    >
      {tags.map((tag) => {
        const selected = value.includes(tag);
        return (
          <Badge
            key={tag}
            asChild
            variant={selected ? "secondary" : "outline"}
            className={cn("min-h-7 cursor-pointer", selected && "border-primary")}
          >
            <button
              type="button"
              aria-pressed={selected}
              onClick={() =>
                onChange(
                  selected ? value.filter((t) => t !== tag) : [...value, tag],
                )
              }
            >
              {selected && <Check aria-hidden="true" />}
              {tag}
            </button>
          </Badge>
        );
      })}
    </div>
  );
}

export function TagsField({ tags }: { tags: string[] }) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name="tags"
      render={({ field }) => (
        <FormItem>
          <FormGroupLabel>الوسوم (اختياري)</FormGroupLabel>
          <FormControl>
            <TagToggles
              tags={tags}
              value={field.value ?? []}
              onChange={field.onChange}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

// ---------------- Steps ----------------
export function FormProgress({
  steps,
  currentStep,
}: {
  steps: { id: string; title: string }[];
  currentStep: number;
}) {
  return (
    <ol
      aria-label="خطوات النموذج"
      className="flex justify-between w-full my-6 text-foreground/80"
    >
      {steps.map((step, i) => (
        <li
          key={step.id}
          aria-current={i === currentStep ? "step" : undefined}
          className="w-1/4 text-center"
        >
          <div
            className={cn(
              "h-1 w-full rounded-full",
              currentStep >= i ? "bg-primary" : "bg-muted-foreground/30",
            )}
          />
          <span
            className={cn(
              "mt-1 text-xs block",
              i === currentStep && "font-semibold text-foreground",
            )}
          >
            {step.title}
            {i < currentStep && <span className="sr-only"> (مكتملة)</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Heading for the current step. Focus moves here when the step changes, so
 *  screen readers announce the new step and Tab continues to its first field. */
export function StepHeading({
  title,
  currentStep,
  totalSteps,
  ref,
}: {
  title: string;
  currentStep: number;
  totalSteps: number;
  ref?: React.RefObject<HTMLHeadingElement | null>;
}) {
  const localRef = useRef<HTMLHeadingElement>(null);
  const headingRef = ref ?? localRef;
  const previousStep = useRef(currentStep);

  useEffect(() => {
    if (previousStep.current === currentStep) return;
    previousStep.current = currentStep;
    headingRef.current?.focus();
  }, [currentStep, headingRef]);

  return (
    <h2 ref={headingRef} tabIndex={-1} className="sr-only">
      الخطوة {currentStep + 1} من {totalSteps}: {title}
    </h2>
  );
}

/** Clears a field's error as soon as it is fixed, so it stops being announced
 *  as invalid (the form otherwise only re-checks when "التالي" is pressed). */
export function useRevalidateOnFix(methods: UseFormReturn<any>) {
  const { watch, getFieldState, trigger } = methods;

  useEffect(() => {
    const subscription = watch((_, { name }) => {
      if (name && getFieldState(name).error) trigger(name);
    });
    return () => subscription.unsubscribe();
  }, [watch, getFieldState, trigger]);
}
