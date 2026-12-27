
import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { sendChatMessage } from "../services/api";

const WELCOME_MESSAGE = {
  role: "assistant",
  content:
    "Hello! Welcome to TruthCheck AI. How can I help you verify news today?"
};

function getSavedMessages() {
  try {
    const saved = sessionStorage.getItem("truthcheck_chat_messages");
    return saved ? JSON.parse(saved) : [WELCOME_MESSAGE];
  } catch {
    return [WELCOME_MESSAGE];
  }
}

function Chatbot() {
  const [isOpen, setIsOpen] = useState(() => {
    return sessionStorage.getItem("truthcheck_chat_open") === "true";
  });

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(getSavedMessages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Save conversation between page navigation
  useEffect(() => {
    sessionStorage.setItem(
      "truthcheck_chat_messages",
      JSON.stringify(messages)
    );
  }, [messages]);

  // Remember whether chatbot is open
  useEffect(() => {
    sessionStorage.setItem(
      "truthcheck_chat_open",
      String(isOpen)
    );
  }, [isOpen]);

  // Scroll to latest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth"
      });
    }
  }, [messages, loading, isOpen]);

  // Focus input when chatbot opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 200);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    const userMessage = message.trim();

    if (!userMessage || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: userMessage }
    ];

    setMessages(updatedMessages);
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await sendChatMessage({
        message: userMessage,
        history: updatedMessages
      });

      const apiData = response.data;

      let reply =
        apiData.reply ||
        apiData.response ||
        apiData.message ||
        apiData.data?.reply;

      if (typeof reply !== "string" || !reply.trim()) {
        throw new Error(
          "No valid chatbot reply received from backend."
        );
      }

      reply = reply
        .replace(/\\\*/g, "*")
        .replace(/\\#/g, "#")
        .replace(/\\_/g, "_");

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: reply
        }
      ]);

    } catch (err) {
      console.error("Chatbot error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to connect to TruthCheck AI."
      );

    } finally {
      setLoading(false);
    }
  };

  // Start a new conversation
  const handleClearChat = () => {
    if (loading) return;

    setMessages([WELCOME_MESSAGE]);
    setMessage("");
    setError("");

    sessionStorage.setItem(
      "truthcheck_chat_messages",
      JSON.stringify([WELCOME_MESSAGE])
    );
  };

  // Suggestion buttons
  const handleSuggestion = (suggestion) => {
    setMessage(suggestion);
    inputRef.current?.focus();
  };

  return (
    <div className="tc-chat-widget">

      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          type="button"
          className="tc-chat-launcher"
          onClick={() => setIsOpen(true)}
          aria-label="Open TruthCheck AI chatbot"
          title="Chat with TruthCheck AI"
        >
          <span className="tc-chat-launcher-icon">✦</span>
          <span className="tc-chat-launcher-dot"></span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="tc-chat-window">

          {/* Chat Header */}
          <div className="tc-chat-header">

            <div className="tc-chat-profile">

              <div className="tc-chat-avatar">
                ✦
              </div>

              <div>
                <h3>TruthCheck AI</h3>

                <span>
                  <span className="tc-chat-online-dot"></span>
                  AI Assistant
                </span>
              </div>

            </div>

            <div className="tc-chat-header-actions">

              <button
                type="button"
                onClick={handleClearChat}
                disabled={loading}
                title="Start new chat"
                aria-label="Start new chat"
                className="tc-chat-new-btn"
              >
                ↻
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chatbot"
                aria-label="Close chatbot"
                className="tc-chat-close-btn"
              >
                ×
              </button>

            </div>

          </div>

          {/* Messages */}
          <div className="tc-chat-messages">

            {messages.map((item, index) => (

              <div
                key={index}
                className={`tc-chat-message ${item.role}`}
              >

                <div className="tc-chat-message-avatar">
                  {item.role === "user" ? "U" : "✦"}
                </div>

                <div className="tc-chat-message-content">

                  <strong>
                    {item.role === "user"
                      ? "You"
                      : "TruthCheck AI"}
                  </strong>

                  <div className="tc-chat-bubble">

                    {item.role === "assistant" ? (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                      >
                        {item.content}
                      </ReactMarkdown>
                    ) : (
                      <p>{item.content}</p>
                    )}

                  </div>

                </div>

              </div>

            ))}

            {/* Typing Indicator */}
            {loading && (
              <div className="tc-chat-message assistant">

                <div className="tc-chat-message-avatar">
                  ✦
                </div>

                <div className="tc-chat-message-content">

                  <strong>TruthCheck AI</strong>

                  <div className="tc-chat-bubble">
                    <div className="tc-chat-typing">
                      <span></span>
                      <span></span>
                      <span></span>
                      <small>Thinking...</small>
                    </div>
                  </div>

                </div>

              </div>
            )}

            <div ref={messagesEndRef}></div>

          </div>

          {/* Suggested Questions */}
          {messages.length === 1 && (
            <div className="tc-chat-suggestions">

              <p>Try asking</p>

              <button
                type="button"
                onClick={() =>
                  handleSuggestion(
                    "How can I identify fake news?"
                  )
                }
              >
                How to identify fake news?
              </button>

              <button
                type="button"
                onClick={() =>
                  handleSuggestion(
                    "What is misinformation?"
                  )
                }
              >
                What is misinformation?
              </button>

              <button
                type="button"
                onClick={() =>
                  handleSuggestion(
                    "How does AI detect fake news?"
                  )
                }
              >
                How does AI detect fake news?
              </button>

            </div>
          )}

          {/* Error */}
          {error && (
            <div className="tc-chat-error">
              ⚠ {error}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSendMessage}
            className="tc-chat-input-form"
          >

            <input
              ref={inputRef}
              type="text"
              placeholder="Ask about fake news..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
            >
              {loading ? "..." : "➤"}
            </button>

          </form>

          <p className="tc-chat-disclaimer">
            AI can make mistakes. Verify important information
            using reliable sources.
          </p>

        </div>
      )}

    </div>
  );
}

export default Chatbot;
