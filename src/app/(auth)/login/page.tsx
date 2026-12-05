import type { Metadata } from "next";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
    title: "Sign In",
    description: "Sign in to your Adobe Villa Ward sacrament meetings account.",
};

export default function LoginPage() {
    return <LoginForm />;
}
