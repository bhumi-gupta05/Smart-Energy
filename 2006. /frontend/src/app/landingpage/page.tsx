import Hero from "@/app/landingpage/components/Hero";
import Services from "@/app/landingpage/components/Services";
import About from "@/app/landingpage/components/About";
import Tracking from "@/app/landingpage/components/Tracking";
import Chatbot from "@/app/landingpage/components/Chatbot";
import Advice from "@/app/landingpage/components/Advice";
import Rebate from "@/app/landingpage/components/Rebate";
import CTA from "@/app/landingpage/components/CTA";



export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Services />
      <Tracking />
      <Chatbot />
      <Advice />
      <Rebate />
      <CTA />
    </>
  );
}
