"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type en from "@/messages/en.json";

type ErrorKey = keyof typeof en.validation;

export type FieldConfig = {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "textarea" | "select";
  /** Choices of a `select`. */
  options?: { value: string; label: string }[];
  autoComplete?: string;
  defaultValue?: string;
};

type Props = {
  schema: z.ZodType<Record<string, string>, Record<string, string>>;
  fields: FieldConfig[];
  submitLabel: string;
  successMessage: string;
  /** Does the real work. Return an error message to show it instead. */
  onSubmit?: (values: Record<string, string>) => Promise<string | void>;
  children?: React.ReactNode;
  /** Two fields per row on wide screens. */
  columns?: boolean;
};

/**
 * Validated form with translated errors. Without `onSubmit` it is a demo that
 * only shows a toast.
 */
export function DemoForm({
  schema,
  fields,
  submitLabel,
  successMessage,
  children,
  columns,
  onSubmit,
}: Props) {
  const auth = useTranslations("auth");
  const [revealed, setRevealed] = useState(false);
  // Next keeps visited pages hidden in the document, so field ids must be
  // unique per form, or labels would point at a hidden field.
  const prefix = useId();
  const t = useTranslations("validation");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Record<string, string>>({
    resolver: zodResolver(schema),
    defaultValues: Object.fromEntries(
      fields.map((field) => [field.name, field.defaultValue ?? ""]),
    ),
  });

  async function submit(values: Record<string, string>) {
    const error = await onSubmit?.(values);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success(successMessage);
    reset();
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <FieldGroup className={columns ? "grid md:grid-cols-2" : undefined}>
        {fields.map(({ name, label, type = "text", autoComplete, options }) => {
          const error = errors[name]?.message as ErrorKey | undefined;
          const id = `${prefix}-${name}`;
          const shared = {
            id,
            autoComplete,
            "aria-invalid": Boolean(error),
            "aria-describedby": error ? `${id}-error` : undefined,
            ...register(name),
          };
          // Emails and passwords are always typed left to right.
          const ltr = type === "email" || type === "password";

          return (
            <Field key={name} data-invalid={Boolean(error)}>
              <FieldLabel htmlFor={id}>{label}</FieldLabel>
              {type === "textarea" ? (
                <Textarea rows={5} {...shared} />
              ) : type === "select" ? (
                <select
                  data-slot="input"
                  className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  {...shared}
                >
                  {options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="relative">
                  <Input
                    type={type === "password" && revealed ? "text" : type}
                    dir={ltr ? "ltr" : undefined}
                    className={cn(
                      ltr && "rtl:text-right",
                      type === "password" && "pe-10 rtl:ps-10",
                    )}
                    {...shared}
                  />
                  {type === "password" && (
                    <button
                      type="button"
                      aria-label={auth("showPassword")}
                      aria-pressed={revealed}
                      onClick={() => setRevealed((value) => !value)}
                      className="absolute inset-y-0 end-0 px-3 text-muted-foreground hover:text-foreground"
                    >
                      {revealed ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  )}
                </div>
              )}
              {error && <FieldError id={`${id}-error`}>{t(error)}</FieldError>}
            </Field>
          );
        })}
        {children}
        <Button
          type="submit"
          disabled={isSubmitting}
          size="lg"
          className={columns ? "md:col-span-2" : undefined}
        >
          {submitLabel}
        </Button>
      </FieldGroup>
    </form>
  );
}
