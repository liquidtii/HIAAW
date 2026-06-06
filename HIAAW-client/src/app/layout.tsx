// src/app/layout.tsx
import "./globals.css"; // 전역 스타일 로드

export const metadata = {
  title: "HIAWW - Hyper-Interactive Ambience Workspace",
  description: "AI와 함께하는 감성 공동 작업 플랫폼",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        {/* 여기에 배경 음악 컨트롤러 같은 '공통 UI'가 나중에 들어갈 거예요 */}
        {children} 
      </body>
    </html>
  );
}