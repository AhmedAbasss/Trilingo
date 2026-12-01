import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { RegisterForm } from "./register-form";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("register", "/register");
}

// With a backend, `proxy.ts` sends this page to sign-in.
export default function RegisterPage() {
  return <RegisterForm />;
}
