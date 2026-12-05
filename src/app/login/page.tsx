import type { Metadata } from "next";
import { AuthScreen } from "@/components/AuthScreen";

export const metadata: Metadata = {
  title: "লগইন | Bino Lab",
  description: "Register or log in to save XP, lab notebook entries, and badges on Bino Lab.",
};

export default function LoginPage() {
  return <AuthScreen />;
}
