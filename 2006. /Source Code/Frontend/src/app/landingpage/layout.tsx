import Navbar from "@/components/Navbar";

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar /> {/* Automatically adds Navbar */}
      <main>{children}</main>
    </>
  );
}

