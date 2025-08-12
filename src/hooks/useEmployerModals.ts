import { useState, useEffect } from "react";

interface UseEmployerModalsReturn {
  showChatbot: boolean;
  handleStartChat: () => void;
  handleCloseChatbot: () => void;
}

export const useEmployerModals = (): UseEmployerModalsReturn => {
  const [showChatbot, setShowChatbot] = useState(false);

  // Auto-open chatbot on page load
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowChatbot(true);
    }, 1000); // Delay 1 second for better UX

    return () => clearTimeout(timer);
  }, []);

  const handleStartChat = () => {
    setShowChatbot(true);
  };

  const handleCloseChatbot = () => {
    setShowChatbot(false);
  };

  return {
    showChatbot,
    handleStartChat,
    handleCloseChatbot,
  };
};