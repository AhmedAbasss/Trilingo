import { unstable_rethrow } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { getMe } from "@/lib/data";

type Props = { name: string; email: string };

export function AccountText({ name, email }: Props) {
  return (
    <>
      <span className="block truncate text-sm font-bold text-foreground">
        {name}
      </span>
      <bdi
        dir="ltr"
        className="block truncate text-xs text-muted-foreground rtl:text-right"
      >
        {email}
      </bdi>
    </>
  );
}

/** The signed-in account, for the header. */
export async function Account({ locale }: { locale: Locale }) {
  const me = await getMe(locale).catch((error) => {
    // Let redirects through. Other failures are shown by the page itself.
    unstable_rethrow(error);
    return null;
  });

  return me && <AccountText name={me.name[locale]} email={me.email} />;
}
