"use client";

import { appearanceKey, defaultAppearance } from "@/config/appearance";

// Runs before the first paint so a saved choice does not flash in late.
const script = `try{var a=Object.assign(${JSON.stringify(defaultAppearance)},JSON.parse(localStorage.getItem("${appearanceKey}")||"{}")),d=document.documentElement.dataset;d.radius=a.radius;d.light=a.light;d.dark=a.dark}catch(e){}`;

export function AppearanceScript() {
  return (
    <script
      // Executes from the server HTML. When React renders it again in the
      // browser (a 404, a language switch) the type makes it inert, which is
      // what Next recommends to avoid React's script warning.
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
