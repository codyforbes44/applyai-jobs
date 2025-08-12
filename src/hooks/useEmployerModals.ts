import { useState, useEffect } from "react";

interface UseEmployerModalsReturn {
  showChatbot: boolean;
  showOpenAIModal: boolean;
  modalWasClosed: boolean;
  handleStartChat: () => void;
  handleCloseChatbot: () => void;
  handleCloseOpenAIModal: () => void;
  handleContinueConversation: () => void;
}

export const useEmployerModals = (): UseEmployerModalsReturn => {
  const [showChatbot, setShowChatbot] = useState(false);
  const [showOpenAIModal, setShowOpenAIModal] = useState(false);
  const [modalWasClosed, setModalWasClosed] = useState(false);

  // Auto-open OpenAI modal on page load
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowOpenAIModal(true);
    }, 1000); // Delay 1 second for better UX

    return () => clearTimeout(timer);
  }, []);

  const handleStartChat = () => {
    setShowChatbot(true);
  };

  const handleCloseChatbot = () => {
    setShowChatbot(false);
  };

  const handleCloseOpenAIModal = () => {
    setShowOpenAIModal(false);
    setModalWasClosed(true);
  };

  const handleContinueConversation = () => {
    setShowOpenAIModal(true);
  };

  return {
    showChatbot,
    showOpenAIModal,
    modalWasClosed,
    handleStartChat,
    handleCloseChatbot,
    handleCloseOpenAIModal,
    handleContinueConversation,
  };
};