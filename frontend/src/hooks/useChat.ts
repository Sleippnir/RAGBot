import { useCallback, useMemo, useState } from "react";

import { ChatMessage } from "../screens/types";
import { sendMessage } from "../services/chatService";
import { mapErrorToToast } from "../utils/errorHandling";
import { useToasts } from "./useToasts";

function buildId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const { addToast } = useToasts();

  const latestSources = useMemo(() => {
    const lastAssistant = [...messages].reverse().find((msg) => msg.sources);
    return lastAssistant?.sources ?? [];
  }, [messages]);

  const send = useCallback(async (message: string, forceWebSearch: boolean) => {
    const userMessage: ChatMessage = {
      id: buildId(),
      role: "user",
      content: message,
    };
    setMessages((current) => [...current, userMessage]);
    setIsSending(true);

    try {
      const response = await sendMessage(message, forceWebSearch);
      const sources = [
        ...(response.local_sources ?? []),
        ...(response.web_sources ?? []),
      ];
      const botMessage: ChatMessage = {
        id: buildId(),
        role: "assistant",
        content: response.answer,
        metadata: {
          sourcesUsed: response.sources_used,
          searchStrategy: response.search_strategy,
          chatbotType: response.chatbot_type,
        },
        sources,
      };
      setMessages((current) => [...current, botMessage]);
    } catch (error) {
      addToast(mapErrorToToast(error, "Chat"));
      const botMessage: ChatMessage = {
        id: buildId(),
        role: "assistant",
        content: "Unable to reach the server. Please try again.",
      };
      setMessages((current) => [...current, botMessage]);
    } finally {
      setIsSending(false);
    }
  }, []);

  return {
    messages,
    isSending,
    sendMessage: send,
    latestSources,
  };
}
