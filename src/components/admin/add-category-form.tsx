"use client";

import { useActionState, useEffect, useRef } from "react";
import { createCategory } from "@/lib/category-actions";
import { SubmitButton } from "@/components/submit-button";

export function AddCategoryForm() {
  const [state, formAction] = useActionState(createCategory, null);
  const formRef = useRef<HTMLFormElement>(null);

  // Only clear the field after a successful submission — a duplicate-name
  // error should leave what the admin typed in place, next to the message.
  useEffect(() => {
    if (state && !state.error) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="mb-6 flex flex-wrap items-start gap-3">
      <div className="flex-1 min-w-[200px]">
        <input name="name" placeholder="New category name" required className="input-field" />
        {state?.error && <p className="mt-1.5 text-xs text-red-600">{state.error}</p>}
      </div>
      <SubmitButton pendingText="Adding…" className="w-auto h-12 px-6">
        + Add category
      </SubmitButton>
    </form>
  );
}
