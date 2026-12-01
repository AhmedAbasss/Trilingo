import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ForgotForm } from "./forgot-form";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("forgot", "/forgot-password", { index: false });
}

// With a backend, `proxy.ts` sends this page to sign-in.
export default function ForgotPasswordPage() {
  return <ForgotForm />;
}
