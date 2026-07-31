import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "前瞻 Design Research",
    template: "%s · 前瞻 Design Research",
  },
  description:
    "前瞻设计研究团队的公开作品集、成果案例与可取用的设计研究技能库。",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "前瞻 Design Research",
    description: "让用户与设计情报，在恰当的时刻进入协作与决策。",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
