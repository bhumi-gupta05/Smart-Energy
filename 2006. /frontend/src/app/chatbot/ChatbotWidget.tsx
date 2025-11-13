"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { FaComments, FaPaperPlane, FaTimes } from "react-icons/fa";
import { poppins } from "@/styles/fonts";
import { Resizable } from "re-resizable";
import React from "react";
import { auth } from '@/firebaseClient';

// Energy-related keywords for validation
const energyKeywords = [
  'energy', 'power', 'electricity', 'consumption', 'bill',
  'usage', 'watts', 'kwh', 'solar', 'renewable', 'saving',
  'efficient', 'conservation'
];

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [size, setSize] = useState({ width: 400, height: 500 });
  const [isLoading, setIsLoading] = useState(false);

  const toggleChat = () => setIsOpen(!isOpen);

  const sendChatCommand = async (command: string) => {
    try {
      setIsLoading(true);
      const isEnergyRelated = energyKeywords.some(keyword =>
        command.toLowerCase().includes(keyword)
      );

      // Only check for energy-related keywords if it's not a command and not a number
      if (!command.startsWith('/') && isNaN(Number(command)) && !isEnergyRelated) {
        setMessages((prev) => [...prev, "⚠️ Please ask a question related to energy consumption or use available commands."]);
        return;
      }

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5001';
      console.log('Sending request to:', `${backendUrl}/chat`);
      
      const response = await axios.post(`${backendUrl}/chat`, {
        command,
        userId: localStorage.getItem('userId') || 'default'
      });

      if (response.data && response.data.reply) {
        setMessages((prev) => [...prev, response.data.reply]);
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error: any) {
      console.error("Chatbot error:", error);
      const errorMessage = error.response?.status === 404
        ? "⚠️ Cannot connect to chatbot server. Please make sure the backend is running."
        : "⚠️ Error talking to chatbot. Please try again later.";
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    setMessages((prev) => [...prev, `🧍 ${input}`]);
    await sendChatCommand(input);
    setInput("");
  };

  // Initial help message when chat is opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      sendChatCommand('/help');
    }
  }, [isOpen]);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <button
          className="bg-green-700 text-white p-4 rounded-full shadow-lg hover:bg-green-800"
          onClick={toggleChat}
        >
          <FaComments className="text-xl" />
        </button>
      )}

      {isOpen && (
        <Resizable
          size={size}
          onResizeStop={(e, direction, ref, d) => {
            setSize({
              width: size.width + d.width,
              height: size.height + d.height,
            });
          }}
          minWidth={300}
          minHeight={400}
          maxWidth={600}
          maxHeight={800}
        >
          <div className={`bg-white border border-gray-300 rounded-xl shadow-lg overflow-hidden h-full w-full flex flex-col ${poppins.className}`}>
            <div className="relative bg-green-800 text-white text-lg font-bold px-4 py-2 flex justify-between items-center">
              Smart Energy Chatbot
              <button
                className="text-white hover:text-gray-300"
                onClick={toggleChat}
              >
                <FaTimes className="text-base" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="border border-gray-300 p-3 rounded-md bg-gray-50">
                  <strong>Welcome to Smart Energy Chatbot!</strong>
                  <p className="mt-2">
                    Loading available commands...
                  </p>
                </div>
              )}
              {messages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`p-4 rounded-md whitespace-pre-line text-base ${
                    msg.startsWith('🧍') ? 'bg-gray-100' : 'bg-green-50'
                  }`}
                >
                  {msg.split('\n').map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < msg.split('\n').length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </div>
              ))}
              {isLoading && (
                <div className="flex items-center justify-center py-2">
                  <div className="animate-pulse text-green-700">Processing...</div>
                </div>
              )}
            </div>

            <div className="flex items-center border-t border-gray-300 px-3 py-2">
              <input
                type="text"
                className="flex-grow px-3 py-2 rounded-full border border-gray-300 focus:outline-none focus:border-green-500"
                placeholder="Type a command (e.g., /help)"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                disabled={isLoading}
              />
              <button
                className={`ml-2 ${isLoading ? 'text-gray-400' : 'text-green-700 hover:text-green-900'}`}
                onClick={handleSend}
                disabled={isLoading}
              >
                <FaPaperPlane />
              </button>
            </div>
          </div>
        </Resizable>
      )}
    </div>
  );
}
