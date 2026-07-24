import "./globals.css";

export const metadata = {
  title: "오늘 어디 가지?",
  description: "지역, 거리, 동행인만 고르면 오늘 갈 곳 하나를 추천합니다."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
