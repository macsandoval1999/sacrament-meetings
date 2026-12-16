import Link from "next/link";
import { usePathname } from "next/navigation";
import MobileMenu from "./MobileMenu";
import type { AccountNavigationProps } from "@/lib/db/interfaces/layout";
import { signOutAction } from "@/lib/actions/accounts-actions";

const links = [
    { href: "/", label: "Home" },
    { href: "/meetings", label: "Meetings" },
];

// Styles for navigation links
// It is easier to read when separated from the component logic and easier to maintain
const linkStyles =
    "block rounded-lg px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const activeLinkStyles = "bg-action text-white";
const inactiveLinkStyles =
    "text-muted hover:bg-background hover:text-foreground";

export default function NavLinks({
    account,
    loading = false,
}: AccountNavigationProps) {
    const pathname = usePathname();
    const visibleLinks = [...links];
    if (loading) {
        // Keep public navigation stable while account data resolves.
    } else if (account) {
        visibleLinks.push({ href: "/dashboard", label: "My account" });
        if (account.role === "admin") {
            visibleLinks.push({ href: "/api-docs", label: "API Docs" });
        }
        if (account.role === "bishopric" || account.role === "admin") {
            visibleLinks.push({ href: "/admin", label: "Admin dashboard" });
        }
    } else {
        visibleLinks.push({ href: "/login", label: "Sign in" });
    }

    return (
        <MobileMenu>
            <ul className="flex flex-col gap-1">
                {visibleLinks.map(({ href, label }) => {
                    // if the current pathname matches the link href, mark it as active. Or if the link is not the root, check if the pathname starts with the link href.
                    const isActive =
                        pathname === href ||
                        (href !== "/" && pathname.startsWith(`${href}/`));

                    let currentPage: "page" | undefined;
                    if (isActive) currentPage = "page";
                    return (
                        // key is a unique identifier for each link, using the href as it is unique
                        <li key={href}>
                            {/* for the aria-current attribute, set it to "page" if the link is active, otherwise undefined. This helps assistive technologies understand which page is currently active. */}
                            {/* for the className attribute, check if the link is active and apply the appropriate styles */}
                            <Link
                                href={href}
                                aria-current={currentPage}
                                className={`${linkStyles} ${isActive ? activeLinkStyles : inactiveLinkStyles}`}
                            >
                                {label}
                            </Link>
                        </li>
                    );
                })}
                {account && (
                    <li>
                        <form action={signOutAction}>
                            <button
                                type="submit"
                                className={`${linkStyles} ${inactiveLinkStyles} w-full text-left`}
                            >
                                Sign out
                            </button>
                        </form>
                    </li>
                )}
            </ul>
        </MobileMenu>
    );
}
