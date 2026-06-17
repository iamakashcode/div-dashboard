"use client";

import { Trash2 } from "lucide-react";
import { deleteQuotation } from "@/app/admin/quotations/actions";

export function DeleteQuotationButton({ id, number }: { id: string; number: string }) {
  return (
    <form
      action={deleteQuotation}
      onSubmit={(e) => {
        if (!confirm(`Delete quotation ${number}? This cannot be undone.`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
        <Trash2 size={15} /> Delete
      </button>
    </form>
  );
}
