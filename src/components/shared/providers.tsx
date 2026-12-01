"use client";

import { ThemeProvider } from "next-themes";
import { AppearanceSync } from "@/components/shared/appearance";
import { DirectionProvider } from "@/components/ui/direction";
import { Toaster } from "@/components/ui/sonner";

type Props = { dir: "rtl" | "ltr"; children: React.ReactNode };

// next-themes renders an inline script. It must run from the server HTML, while
// React 19 warns if it renders an executable script on the client.
const themeScriptProps =
  typeof window === "undefined" ? undefined : { type: "application/json" };

export function Providers({ dir, children }: Props) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      scriptProps={themeScriptProps}
    >
      <AppearanceSync />
      <DirectionProvider dir={dir}>
        {children}
        <Toaster
          dir={dir}
          position={dir === "rtl" ? "bottom-left" : "bottom-right"}
        />
      </DirectionProvider>
    </ThemeProvider>
  );
}
