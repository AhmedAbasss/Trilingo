import type { Metadata } from "next";
import { usingApi } from "@/lib/api";
import { pageMetadata } from "@/lib/seo";
import { LoginForm } from "./login-form";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("login", "/login");
}

export default function LoginPage() {
  return <LoginForm api={usingApi()} />;
}
