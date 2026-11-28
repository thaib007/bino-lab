import type { Metadata } from "next";
import { AuthScreen } from "@/components/AuthScreen";

export const metadata: Metadata = {
  title: "লগইন | বিজ্ঞানাগার (BigyanLab BD)",
  description: "Register or log in to save XP, lab notebook entries, and badges on BigyanLab BD.",
};

export default function LoginPage() {
  return <AuthScreen />;
}
