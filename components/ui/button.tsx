"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", isLoading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-60",
          variant === "primary" && "bg-primary text-white hover:opacity-90 dark:text-slate-950",
          variant === "secondary" && "border border-border bg-surface text-foreground hover:bg-muted/10",
          variant === "ghost" && "text-foreground hover:bg-muted/10",
          variant === "danger" && "bg-danger text-white hover:opacity-90",
          className
        )}
        {...props}
      >
        {isLoading ? "Please wait..." : children}
      </button>
    );
  }
);
Button.displayName = "Button";
