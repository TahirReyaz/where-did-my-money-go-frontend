import { forwardRef, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type FieldProps = {
  label: string;
  error?: string;
  hint?: string;
};

export const TextInput = forwardRef<HTMLInputElement, FieldProps & InputHTMLAttributes<HTMLInputElement>>(
  ({ label, error, hint, className, ...props }, ref) => {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      <input
        ref={ref}
        className={cn("w-full rounded-md border-border bg-surface text-sm shadow-sm focus:border-primary focus:ring-primary", className)}
        {...props}
      />
      {error ? <p className="text-xs text-danger">{error}</p> : hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </label>
  );
  }
);
TextInput.displayName = "TextInput";

export const SelectInput = forwardRef<HTMLSelectElement, FieldProps & SelectHTMLAttributes<HTMLSelectElement>>(({
  label,
  error,
  hint,
  className,
  children,
  ...props
}, ref) => {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      <select
        ref={ref}
        className={cn("w-full rounded-md border-border bg-surface text-sm shadow-sm focus:border-primary focus:ring-primary", className)}
        {...props}
      >
        {children}
      </select>
      {error ? <p className="text-xs text-danger">{error}</p> : hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </label>
  );
});
SelectInput.displayName = "SelectInput";

export const TextArea = forwardRef<HTMLTextAreaElement, FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ label, error, className, ...props }, ref) => {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      <textarea
        ref={ref}
        className={cn("w-full rounded-md border-border bg-surface text-sm shadow-sm focus:border-primary focus:ring-primary", className)}
        {...props}
      />
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </label>
  );
  }
);
TextArea.displayName = "TextArea";
