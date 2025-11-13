"use client";

import { usePathname } from "next/navigation";
import ChatbotWidget from "@/app/chatbot/ChatbotWidget";

export default function ChatbotContainer() {
  const pathname = usePathname();
  // Don't show chatbot on landing page, auth pages, and the 404 page
  const showChatbot = !pathname?.includes("/landingpage") && 
                     !pathname?.includes("/auth/") && 
                     pathname !== "/";

  if (!showChatbot) return null;
  return <ChatbotWidget />;
} 