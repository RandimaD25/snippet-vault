import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { UserMenuDropdown } from "@/components/user-menu-dropdown";
import { getSession } from "@/lib/auth";

// Server Component: reads the session, so it must be rendered inside a
// <Suspense> boundary (see SiteHeader).
export async function UserMenu() {
  const session = await getSession();

  if (!session?.user) {
    return (
      <Link href="/login" className={buttonVariants({ variant: "outline" })}>
        Sign in
      </Link>
    );
  }

  // Pass only the fields the menu displays to the Client Component.
  const { name, email, image } = session.user;
  return (
    <UserMenuDropdown
      name={name ?? null}
      email={email ?? null}
      image={image ?? null}
    />
  );
}
