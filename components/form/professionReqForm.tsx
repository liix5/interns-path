"use client";

import { useActionState, useEffect, useId, useState } from "react";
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
import { sendProfessionRequest } from "@/app/lib/actions";
import { toast } from "sonner";
import { useFormStatus } from "react-dom";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full mx-auto" disabled={pending}>
      {pending ? "جاري الإرسال..." : "إرسال"}
    </Button>
  );
}

export function ProfessionRequestForm({ source }: { source: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(sendProfessionRequest, {
    message: null,
  });

  const id = useId();
  const professionError = state?.errors?.profession?.[0];

  // Show toast + close dialog if success
  useEffect(() => {
    if (state?.message) {
      if (state.message.startsWith("❌") || state.message.startsWith("⚠️")) {
        toast.error(state.message, {
          richColors: true,
        });
      } else {
        toast.success(state.message, {
          richColors: true,
        });
        setOpen(false); // ✅ close dialog
      }
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="link"
          className="underline cursor-pointer text-xs text-primary p-0"
        >
          إرفع طلب لإضافته
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>طلب إضافة تخصص</DialogTitle>
        </DialogHeader>
        <form
          action={formAction}
          onSubmit={(e) => e.stopPropagation()}
          className="space-y-4"
        >
          <input type="hidden" name="source" value={source} />
          <div className="space-y-2">
            <label htmlFor={`${id}-profession`} className="text-sm font-medium">
              اسم التخصص
            </label>
            <Input
              id={`${id}-profession`}
              name="profession"
              placeholder="اكتب تخصصك هنا"
              required
              aria-invalid={!!professionError}
              aria-describedby={professionError ? `${id}-error` : undefined}
            />
            {professionError && (
              <p
                id={`${id}-error`}
                role="alert"
                className="text-sm text-destructive"
              >
                {professionError}
              </p>
            )}
          </div>
          <DialogDescription>
            شارك الموقع مع مجتمع تخصصك ليشاركوا تجاربهم
          </DialogDescription>
          <SubmitButton />
        </form>
      </DialogContent>
    </Dialog>
  );
}
