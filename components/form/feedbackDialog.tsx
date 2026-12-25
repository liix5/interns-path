"use client";

import { useActionState, useEffect, useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { sendFeedback } from "@/app/lib/actions";
import { toast } from "sonner";
import { useFormStatus } from "react-dom";
import { MessageSquarePlus, X, Loader2 } from "lucide-react";

function SubmitButton({ isSubmitting }: { isSubmitting: boolean }) {
  const { pending } = useFormStatus();
  const isLoading = pending || isSubmitting;
  return (
    <Button type="submit" className="w-full" aria-disabled={isLoading}>
      {isLoading ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          جاري الإرسال...
        </>
      ) : (
        "إرسال"
      )}
    </Button>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  );
}

type FeedbackErrors = { type?: string; message?: string; email?: string };

const feedbackTypes = [
  { value: "suggestion", label: "اقتراح" },
  { value: "complaint", label: "شكوى" },
  { value: "question", label: "سؤال" },
  { value: "general", label: "ملاحظة عامة" },
];

export function FeedbackDialog() {
  const [open, setOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState<string>("");
  const [message, setMessage] = useState("");
  const [showBadge, setShowBadge] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clientErrors, setClientErrors] = useState<FeedbackErrors | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction] = useActionState(sendFeedback, {
    message: null,
  });

  // Show badge after 5 seconds, unless dismissed
  useEffect(() => {
    const dismissed = localStorage.getItem("feedbackBadgeDismissed");
    if (dismissed) return;

    const timer = setTimeout(() => {
      setShowBadge(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const dismissBadge = () => {
    setShowBadge(false);
    triggerRef.current?.focus(); // the close button is about to disappear
    localStorage.setItem("feedbackBadgeDismissed", "true");
  };

  useEffect(() => {
    if (state?.message) {
      setIsSubmitting(false);
      if (state.message.startsWith("❌") || state.message.startsWith("⚠️")) {
        toast.error(state.message, {
          richColors: true,
        });
      } else {
        toast.success(state.message, {
          richColors: true,
        });
        setOpen(false);
        formRef.current?.reset();
        setFeedbackType("");
        setMessage("");
      }
    }
  }, [state]);

  const errors: FeedbackErrors = clientErrors ?? {
    type: state?.errors?.type?.[0],
    message: state?.errors?.message?.[0],
    email: state?.errors?.email?.[0],
  };

  // Explain what is missing and go to it, instead of a silently disabled button
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.stopPropagation();
    if (isSubmitting) {
      e.preventDefault();
      return;
    }

    const form = e.currentTarget;
    const email = form.elements.namedItem("email") as HTMLInputElement;
    const found: FeedbackErrors = {};
    if (!feedbackType) found.type = "الرجاء اختيار نوع الملاحظة";
    if (message.trim().length < 3)
      found.message = "الرجاء كتابة رسالة من 3 أحرف على الأقل";
    if (!email.validity.valid) found.email = "البريد الإلكتروني غير صالح";

    const firstInvalid = (["type", "message", "email"] as const).find(
      (field) => found[field],
    );
    if (firstInvalid) {
      e.preventDefault();
      setClientErrors(found);
      document.getElementById(`feedback-${firstInvalid}`)?.focus();
      return;
    }

    setClientErrors(null);
    setIsSubmitting(true);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <aside aria-label="الملاحظات" className="fixed bottom-4 left-4 z-50">
        {/* Speech bubble badge */}
        {showBadge && (
          <div className="absolute -top-12 left-6">
            <div className="relative bg-background/80 backdrop-blur-sm border border-border text-foreground text-xs rounded-2xl shadow-lg">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="block cursor-pointer rounded-2xl px-5 py-2"
              >
                <span className="block font-medium whitespace-nowrap">
                  عندك فكرة أو ملاحظة؟
                </span>
                <span className="block text-muted-foreground whitespace-nowrap">
                  نحب نسمعها منك
                </span>
              </button>
              <button
                type="button"
                onClick={dismissBadge}
                className="absolute -top-2 -right-2 size-6 bg-muted hover:bg-accent rounded-full flex items-center justify-center transition-colors"
                aria-label="إخفاء رسالة الملاحظات"
              >
                <X className="size-3" />
              </button>
              {/* Speech bubble tail */}
              <div className="absolute -bottom-2 left-3 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-border" />
              <div className="absolute -bottom-[6px] left-[13px] w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[7px] border-t-background/80" />
            </div>
          </div>
        )}
        {/* Main icon button */}
        <DialogTrigger asChild>
          <Button
            ref={triggerRef}
            variant="outline"
            size="icon"
            className="size-12 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 bg-background/80 backdrop-blur-sm border border-border"
            aria-label="شاركنا رأيك"
          >
            <MessageSquarePlus className="size-5" />
          </Button>
        </DialogTrigger>
      </aside>
      <DialogContent>
        <DialogHeader className="pt-4">
          <DialogTitle>رأيك يهمنا </DialogTitle>
          <DialogDescription>
            إذا عندك اقتراح، فكرة، أو حتى واجهت مشكلة في الموقع,شاركنا. ملاحظاتك
            تساعدنا نحسّن التجربة للجميع.{" "}
          </DialogDescription>
        </DialogHeader>
        <form
          ref={formRef}
          action={formAction}
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
        >
          <div className="space-y-2">
            <label htmlFor="feedback-type" className="text-sm font-medium">
              نوع الملاحظة
            </label>
            <Select
              name="type"
              value={feedbackType}
              onValueChange={(value) => {
                setFeedbackType(value);
                setClientErrors((prev) => prev && { ...prev, type: undefined });
              }}
              dir="rtl"
              required
            >
              <SelectTrigger
                id="feedback-type"
                aria-label="نوع الملاحظة"
                aria-invalid={!!errors.type}
                aria-describedby={errors.type ? "feedback-type-error" : undefined}
                className="w-full"
              >
                <SelectValue placeholder="اختر نوع الملاحظة" />
              </SelectTrigger>
              <SelectContent>
                {feedbackTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError id="feedback-type-error" message={errors.type} />
          </div>

          <div className="space-y-2">
            <label htmlFor="feedback-message" className="text-sm font-medium">
              الرسالة
            </label>
            <Textarea
              id="feedback-message"
              aria-invalid={!!errors.message}
              aria-describedby={
                errors.message ? "feedback-message-error" : undefined
              }
              name="message"
              placeholder="اكتب رسالتك هنا..."
              required
              className="min-h-24"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setClientErrors((prev) => prev && { ...prev, message: undefined });
              }}
            />
            <FieldError id="feedback-message-error" message={errors.message} />
          </div>

          <div className="space-y-2">
            <label htmlFor="feedback-email" className="text-sm font-medium">
              البريد الإلكتروني للتواصل معك{" "}
              <span className="text-muted-foreground font-normal">
                (اختياري)
              </span>
            </label>
            <Input
              id="feedback-email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "feedback-email-error" : undefined}
              name="email"
              type="email"
              placeholder="بريدك الإلكتروني لو تحب نرد عليك"
            />
            <FieldError id="feedback-email-error" message={errors.email} />
          </div>

          <SubmitButton isSubmitting={isSubmitting} />
        </form>
      </DialogContent>
    </Dialog>
  );
}
