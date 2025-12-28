"use client";

import { useState } from "react";

interface Field {
  name: string;
  label: string;
  type?: "text" | "textarea" | "select" | "checkbox" | "date";
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
}

interface AdminFormProps {
  fields: Field[];
  initialValues?: Record<string, unknown>;
  onSubmit: (values: Record<string, unknown>) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

export function AdminForm({
  fields,
  initialValues = {},
  onSubmit,
  onCancel,
  submitLabel = "Save",
}: AdminFormProps) {
  const [values, setValues] = useState<Record<string, unknown>>(initialValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (name: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded border border-red-400 bg-red-100 px-4 py-2 text-red-700">
          {error}
        </div>
      )}

      {fields.map((field) => (
        <div key={field.name}>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            {field.label}
            {field.required && <span className="text-red-500">*</span>}
          </label>

          {field.type === "textarea" ? (
            <textarea
              value={String(values[field.name] ?? "")}
              onChange={(e) => handleChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              required={field.required}
              className="w-full rounded border px-3 py-2"
              rows={4}
            />
          ) : field.type === "select" ? (
            <select
              value={String(values[field.name] ?? "")}
              onChange={(e) => handleChange(field.name, e.target.value || null)}
              required={field.required}
              className="w-full rounded border px-3 py-2"
            >
              <option value="">Select...</option>
              {field.options?.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : field.type === "checkbox" ? (
            <input
              type="checkbox"
              checked={Boolean(values[field.name])}
              onChange={(e) => handleChange(field.name, e.target.checked)}
              className="h-4 w-4 rounded border"
            />
          ) : (
            <input
              type={field.type || "text"}
              value={String(values[field.name] ?? "")}
              onChange={(e) => handleChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              required={field.required}
              className="w-full rounded border px-3 py-2"
            />
          )}
        </div>
      ))}

      <div className="flex gap-2 pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border px-4 py-2 hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

