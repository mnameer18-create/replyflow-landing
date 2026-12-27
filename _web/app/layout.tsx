import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  metadataBase: new URL("https://replyflow.my"),
  title: "ReplyFlow — AI Governance, Automation & Custom Software | Malaysia",
  description:
    "ReplyFlow maps your processes and approval limits before building AI automation, CRM integrations and custom software for Malaysian businesses.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: "ReplyFlow — Better processes. Better software.",
    description:
      "Try a WhatsApp sales enquiry and see who can approve a 15% discount.",
  },
  twitter: {
    card: "summary",
    title: "ReplyFlow — Better processes. Better software.",
    description:
      "Custom software and AI automation built around the way your team works.",
  },
  referrer: "no-referrer",
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath fill='%23007867' d='M0 32L13 6H24L11 32ZM15 32L28 6H39L26 32Z'/%3E%3C/svg%3E",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-MY">
      <body id="home">{children}</body>
    </html>
  );
}
