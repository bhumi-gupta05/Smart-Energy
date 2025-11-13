import "@/styles/globals.css";
import { leagueSpartan, poppins } from "@/styles/fonts";

export const metadata = {
  title: "Smart Energy Web App",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${leagueSpartan.className} ${poppins.className}`}>
        {children}
      </body>
    </html>
  );
}
