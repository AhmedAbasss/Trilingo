import { z } from "zod";

// Messages are keys of the `validation` namespace, translated when rendered.
const required = z.string().trim().min(1, "required");
const email = required.pipe(z.email("email"));
const name = required.pipe(z.string().min(2, "nameMin"));
const password = z
  .string()
  .min(1, "required")
  .pipe(z.string().min(8, "passwordMin"));

export const contactSchema = z.object({
  name,
  email,
  message: required.pipe(z.string().min(10, "messageMin")),
});

export const loginSchema = z.object({ email, password });

export const registerSchema = z
  .object({ name, email, password, confirmPassword: required })
  .refine((data) => data.password === data.confirmPassword, {
    message: "passwordMatch",
    path: ["confirmPassword"],
  });

export const newUserSchema = z.object({
  name,
  email,
  password,
  role: z.enum(["admin", "editor", "viewer"], "required"),
});

export const forgotPasswordSchema = z.object({ email });

export const profileSchema = z.object({ name, email });
