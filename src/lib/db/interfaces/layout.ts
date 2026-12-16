import type { ReactNode } from "react";
import type { ExistingAccount } from "@/lib/db/interfaces/accounts";

export interface AccountNavigationProps {
    account: ExistingAccount | null;
    loading?: boolean;
}

export interface MobileMenuProps {
    children: ReactNode;
}

export interface ManagerPageAccessProps {
    children: ReactNode;
}

export interface SubNavLinkItem {
    href: string;
    label: string;
}

export interface SubNavLinksProps {
    links: SubNavLinkItem[];
    label: string;
}
