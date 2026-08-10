"use client";

import { useActionState, useRef } from "react";
import { createCategory } from "@/lib/category-actions";
import { SubmitButton } from "@/components/submit-button";

export function AddCategoryForm() {
  const [state, formAction] = useActionState(createCategory, null);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        const result = await formAction(formData);
        formRef.current?.reset();
        return result;
      }}
      className="mb-6 flex flex-wrap items-start gap-3"
    >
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
