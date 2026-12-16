import type { ReactNode } from "react";
import { Suspense } from "react";
import SubNavLinks from "@/components/layout/SubNavLinks";
import ManagerPageAccess from "@/components/auth/ManagerPageAccess";

export default function AdminLayout({ children }: { children: ReactNode }) {
    return (
        <Suspense fallback={null}>
            <ManagerPageAccess>
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Admin dashboard
                    </h1>
                    <Suspense
                        fallback={
                            <nav
                                aria-label="Admin dashboard sections"
                                className="mb-8 border-b-2 border-border"
                            />
                        }
                    >
                        <SubNavLinks
                            label="Admin dashboard sections"
                            links={[
                                { href: "/admin", label: "Overview" },
                                { href: "/admin/users", label: "Users" },
                                { href: "/admin/meetings", label: "Meetings" },
                                { href: "/admin/hymns", label: "Hymns" },
                            ]}
                        />
                    </Suspense>
                    {children}
                </div>
            </ManagerPageAccess>
        </Suspense>
    );
}
