import type { Metadata } from "next";
import { ThemeRegistry } from "@/components/ThemeRegistry";
import "./globals.css";

export const metadata: Metadata = {
  title: "사업공고 모니터링",
  description: "스마트공장 사업공고 신규/상태 변경 모니터링 대시보드"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
