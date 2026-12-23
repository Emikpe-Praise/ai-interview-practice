import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "InterviewForge — AI Interview Practice",
  description: "Practise interview answers with tap suggestions, timers, STAR feedback and mock interviews. Free checker, no typing stress.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
