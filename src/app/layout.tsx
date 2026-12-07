import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "사주한끗 — 타고난 한 끗을 읽다",
  description:
    "생년월일시 여덟 글자로 성향·연애·올해 흐름을 읽어드립니다. 만세력 엔진이 직접 계산하고, AI가 풀어 씁니다.",
  keywords: ["사주", "사주팔자", "만세력", "운세", "AI 사주", "신년운세"],
  openGraph: {
    title: "사주한끗 — 타고난 한 끗을 읽다",
    description: "만세력 엔진 + AI가 쓰는 사주 리포트. 3분이면 끝납니다.",
    type: "website",
    locale: "ko_KR",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F9F8F3",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" style={{ colorScheme: "light" }}>
      <body className="min-h-dvh bg-bg text-ink antialiased">
        <div className="mx-auto min-h-dvh w-full max-w-[480px]">{children}</div>
      </body>
    </html>
  );
}
