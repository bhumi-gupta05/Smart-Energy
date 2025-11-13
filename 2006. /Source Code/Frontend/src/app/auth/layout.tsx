// src/app/auth/layout.tsx
import { leagueSpartan, poppins } from "@/styles/fonts";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${leagueSpartan.className} ${poppins.className}`}>
      {children}
    </div>
  );
}
