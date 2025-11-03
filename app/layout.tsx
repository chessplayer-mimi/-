import './globals.css';

export const metadata = {
  title: 'NEET Life Simulator',
  description: '從18歲開始的人生模擬器',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-TW">
      <body>{children}</body>
    </html>
  );
}
