import { RefObject, useMemo, useRef, useState } from "react";

import { sendChatMessage } from "../services/chatService";
import type { ChatMessage } from "../types";

type ChatPageProps = {
  onStatus: (value: string) => void;
  onRegisterFocus: RefObject<(value?: void) => void>;
};

function buildId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function ChatPage({ onStatus, onRegisterFocus }: ChatPageProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [forceWebSearch, setForceWebSearch] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  onRegisterFocus.current = () => {
    textareaRef.current?.focus();
  };

  const latestSources = useMemo(() => {
    const lastAssistant = [...messages].reverse().find((msg) => msg.sources);
    return lastAssistant?.sources ?? [];
  }, [messages]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isSending) {
      return;
    }
    const userMessage: ChatMessage = {
      id: buildId(),
      role: "user",
      content: trimmed,
    };
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsSending(true);
    onStatus("Sending message...");

    try {
      const response = await sendChatMessage(trimmed, forceWebSearch);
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
      onStatus("Message received.");
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: buildId(),
          role: "assistant",
          content: "Unable to reach the server. Please try again.",
        },
      ]);
      onStatus("Chat request failed.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div>
      <div className="card">
        <h2>Chat</h2>
        {messages.length === 0 ? (
          <div className="welcome">
            <div className="welcome-icon">
              <img
                src={new URL("../assets/Ragbotfav.png", import.meta.url).href}
                alt="RagBot"
              />
            </div>
            <h3>Hello! I'm your assistant</h3>
            <p>
              I can help you with information from your documents and answer
              specific questions.
            </p>
          </div>
        ) : null}
        <div>
          {messages.map((message) => (
            <div
              key={message.id}
              className={`message ${message.role === "user" ? "user" : "bot"}`}
            >
              <div>{message.content}</div>
              {message.metadata ? (
                <div className="metadata">
                  {message.metadata.sourcesUsed ? (
                    <span>Sources: {message.metadata.sourcesUsed}</span>
                  ) : null}
                  {message.metadata.searchStrategy ? (
                    <span>Strategy: {message.metadata.searchStrategy}</span>
                  ) : null}
                  {message.metadata.chatbotType ? (
                    <span>{message.metadata.chatbotType}</span>
                  ) : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h3>Send Message</h3>
        <div className="field">
          <label htmlFor="message">Message</label>
          <textarea
            id="message"
            rows={3}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            ref={textareaRef}
          />
        </div>
        <div className="field">
          <label>
            <input
              type="checkbox"
              checked={forceWebSearch}
              onChange={(event) => setForceWebSearch(event.target.checked)}
            />{" "}
            Force web search
          </label>
        </div>
        <div className="actions">
          <button className="primary" onClick={handleSend} disabled={isSending}>
            {isSending ? "Sending..." : "Send"}
          </button>
          <button
            className="secondary"
            onClick={() => setMessages([])}
            disabled={isSending}
          >
            Clear
          </button>
        </div>
      </div>
      <div className="card">
        <h3>Latest Sources</h3>
        {latestSources.length === 0 ? (
          <p className="status">No sources yet.</p>
        ) : (
          <ul>
            {latestSources.map((source) => (
              <li key={source}>{source}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
