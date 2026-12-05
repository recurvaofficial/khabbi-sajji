import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Bot, User, Sparkles } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  skipHistory?: boolean;
}

export function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Assalam-o-Alaikum! Welcome to Khabbi Sajji. Ask me anything about our Balochi Sajji, BBQ, Thaals, or reservations!",
      skipHistory: true,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, messages]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    const nextUserTurn: Message = { role: "user", content: userMessage };
    const historyToSend = [...messages, nextUserTurn]
      .filter((m) => !m.skipHistory)
      .map(({ role, content }) => ({ role, content }));

    setInput("");
    setMessages((prev) => [...prev, nextUserTurn]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: historyToSend,
        }),
      });

      const rawText = await res.text();
      let data: { reply?: string; error?: string } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        if (res.status === 404) {
          throw new Error(
            "Sajji AI isn't available on this static preview right now."
          );
        }
        throw new Error(
          res.ok
            ? "Unexpected response format from server."
            : `Unable to reach Sajji AI (${res.status}).`
        );
      }

      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(
            data.error ||
              "Sajji AI isn't available on this static preview right now."
          );
        }
        throw new Error(data.error || `Request failed (${res.status}).`);
      }

      if (!data.reply) {
        throw new Error("No reply received from Sajji AI.");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply! },
      ]);
    } catch (err: any) {
      const detail =
        err instanceof Error && err.message
          ? err.message
          : "Something went wrong connecting to Sajji AI.";
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `${detail} You can also reach us directly on WhatsApp at 0325-8848373!`,
          skipHistory: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Open Sajji AI Chat"
        className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#F2A71B] px-4 py-3 text-sm font-bold text-[#14100E] shadow-lg hover:bg-[#e09816] transition-all cursor-pointer"
      >
        <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>Ask Sajji AI</span>
      </button>

      {/* Chat Window Modal / Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sajji AI Assistant"
          className="fixed bottom-20 left-4 z-[60] flex h-[460px] max-h-[calc(100dvh-6.5rem)] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-[12px] border border-[#F5EBDD]/20 bg-[#1C1714] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#F5EBDD]/10 bg-[#14100E] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#B3141B] text-[#F5EBDD]">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-heading text-sm font-bold text-[#F5EBDD]">
                  Sajji AI Assistant
                </h3>
                <p className="text-[10px] text-[#F2A71B]">Online · Ask about menu & deals</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#F5EBDD]/70 hover:bg-[#1C1714] hover:text-[#F5EBDD] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, idx) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-2.5 ${
                    isUser ? "flex-row-reverse" : ""
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs ${
                      isUser
                        ? "bg-[#F2A71B] text-[#14100E]"
                        : "bg-[#B3141B] text-[#F5EBDD]"
                    }`}
                  >
                    {isUser ? (
                      <User className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <div
                    className={`max-w-[78%] rounded-[10px] px-3.5 py-2.5 text-xs leading-relaxed ${
                      isUser
                        ? "bg-[#B3141B] text-[#F5EBDD]"
                        : "bg-[#14100E] border border-[#F5EBDD]/10 text-[#F5EBDD]/90"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              );
            })}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#F5EBDD]/60 italic">
                <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-[#F2A71B]" />
                <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-[#F2A71B] [animation-delay:0.2s]" />
                <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-[#F2A71B] [animation-delay:0.4s]" />
                <span>Sajji AI is typing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#F5EBDD]/10 bg-[#14100E] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about sajji, thaals, prices..."
              className="min-h-[40px] flex-1 rounded-[8px] border border-[#F5EBDD]/15 bg-[#1C1714] px-3 text-xs text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#F2A71B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#B3141B] text-[#F5EBDD] hover:bg-[#961016] disabled:opacity-50 cursor-pointer transition-colors"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
