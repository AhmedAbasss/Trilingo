import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { contactSchema, registerSchema } from "@/lib/validation";
import en from "@/messages/en.json";

function errors(schema: z.ZodType, data: unknown) {
  const result = schema.safeParse(data);
  return result.success
    ? []
    : result.error.issues.map((issue) => issue.message);
}

describe("validation", () => {
  it("reports one translatable key per empty field", () => {
    const found = errors(contactSchema, { name: "", email: "", message: "" });

    expect(found).toEqual(["required", "required", "required"]);
    for (const key of found) expect(en.validation).toHaveProperty(key);
  });

  it("rejects mismatched passwords", () => {
    expect(
      errors(registerSchema, {
        name: "Sara",
        email: "sara@example.com",
        password: "long-enough-1",
        confirmPassword: "long-enough-2",
      }),
    ).toEqual(["passwordMatch"]);
  });
});
