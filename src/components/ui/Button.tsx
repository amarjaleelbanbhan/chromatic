"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button({
  children,
  variant = "secondary",
  size = "md",
  className = "",
  disabled,
  ...rest
}: ButtonProps) {
  const variantClasses = {
    primary: "bg-accent text-accent-text border-outline hover:-translate-y-0.5 active:translate-y-0",
    secondary: "bg-surface-2 text-text-primary border-outline hover:bg-surface-3 hover:-translate-y-0.5 active:translate-y-0",
    ghost: "bg-transparent text-text-primary border-transparent hover:bg-surface-2",
    danger: "bg-world-red text-ink border-outline hover:-translate-y-0.5 active:translate-y-0",
  }[variant];

  const sizeClasses = {
    sm: "min-h-[38px] px-3 py-1.5 text-sm",
    md: "min-h-[44px] px-4 py-2 text-base",
    lg: "min-h-[48px] px-5 py-2.5 text-lg",
  }[size];

  return (
    <button
      type="button"
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-md border-3 font-body font-bold tracking-tight shadow-hard-sm transition-transform duration-150 ease-chromatic focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45 ${variantClasses} ${sizeClasses} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
