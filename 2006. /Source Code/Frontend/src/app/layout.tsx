// src/app/layout.tsx
import "@/styles/globals.css";
import { leagueSpartan, poppins } from "@/styles/fonts";
import ChatbotContainer from "@/components/ChatbotContainer";

export const metadata = {
  title: "Smart Energy Web App",
  description: "Empowering users with energy insights and tools",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <head>
        <link rel="icon" href="/favicon.ico?v=2" />
      </head>
      <body className={`${leagueSpartan.className} ${poppins.className}`}>
        {children}
        <ChatbotContainer />
      </body>
    </html>
  );
}