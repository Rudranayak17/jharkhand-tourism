import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  Bot,
  Loader2,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import { useAiChatMutation, type AiChatTrip } from "@/store/api/ai";
import {
  aiFiltersToListFilters,
  filtersToSearchParams,
  hasAiFilters,
  EMPTY_TRIP_FILTERS,
} from "@/utils/tripFilters";

type ChatMsg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  trips?: AiChatTrip[];
};

const QUICK_PROMPTS = [
  "Find me a waterfall trip",
  "How do I book a tour?",
  "Recommend a weekend from Ranchi",
  "Where is the gallery?",
];

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export { openTourismAi } from "./openAi";

const MiniTrip = ({
  trip,
  onOpen,
}: {
  trip: AiChatTrip;
  onOpen: (id: string) => void;
}) => (
  <button
    type="button"
    onClick={() => onOpen(trip.id)}
    className="w-full rounded-xl border border-forest/10 bg-white p-3 text-left shadow-sm transition hover:border-orange-300 hover:shadow"
  >
    <div className="flex items-start justify-between gap-2">
      <p className="text-sm font-semibold text-forest">{trip.title}</p>
      {trip.price > 0 && (
        <span className="shrink-0 text-xs font-bold text-orange-600">
          ₹{Number(trip.price).toLocaleString("en-IN")}
        </span>
      )}
    </div>
    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
      <MapPin className="h-3 w-3" />
      {trip.state || trip.category}
    </p>
    {trip.reason && (
      <p className="mt-1 text-xs leading-relaxed text-slate-600">{trip.reason}</p>
    )}
  </button>
);

export default function AiChatWidget() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi — I’m Jharkhand Tourism. Ask me to find a trip, explain booking, or jump to any page.",
    },
  ]);
  const [sendChat, { isLoading }] = useAiChatMutation();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const isAdmin = location.pathname.startsWith("/admin");
  const tripId = location.pathname.startsWith("/trips/")
    ? String(params.id || "")
    : "";

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open, isLoading]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 80);
  }, [open]);

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || isLoading) return;
    setInput("");
    const userMsg: ChatMsg = { id: uid(), role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);

    const history = [...messages, userMsg]
      .filter((m) => m.id !== "welcome")
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const res = await sendChat({
        message: text,
        history,
        page: location.pathname,
        tripId: tripId || undefined,
      }).unwrap();

      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role: "assistant",
          content: res.reply,
          trips: res.trips,
        },
      ]);

      if (hasAiFilters(res.filters)) {
        const merged = {
          ...EMPTY_TRIP_FILTERS,
          ...aiFiltersToListFilters(res.filters),
        };
        const sp = filtersToSearchParams(merged);
        navigate(`/trips?${sp.toString()}`);
      } else if (res.navigate && res.navigate.startsWith("/")) {
        navigate(res.navigate);
      }
    } catch (err: any) {
      const msg =
        err?.data?.message ||
        err?.error ||
        "I couldn’t reach the assistant. Please try again.";
      setMessages((prev) => [
        ...prev,
        { id: uid(), role: "assistant", content: String(msg) },
      ]);
    }
  };

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent).detail || {};
      setOpen(true);
      if (detail.prompt && detail.autoSend) {
        void send(String(detail.prompt));
      } else if (detail.prompt) {
        setInput(String(detail.prompt));
      }
    };
    window.addEventListener("jharkhand-ai-open", handler);
    return () => window.removeEventListener("jharkhand-ai-open", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, isLoading]);

  const lastSuggestions = useMemo(() => {
    const last = [...messages].reverse().find((m) => m.role === "assistant");
    return last && last.id !== "welcome" ? [] : QUICK_PROMPTS;
  }, [messages]);

  if (isAdmin) return null;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 z-[70] flex h-[min(560px,calc(100vh-8rem))] w-[min(100vw-1.5rem,380px)] flex-col overflow-hidden rounded-2xl border border-forest/10 bg-cream shadow-2xl sm:right-6"
          >
            <div className="flex items-center justify-between bg-forest px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold leading-tight">
                    Jharkhand Tourism
                  </p>
                  <p className="text-[11px] text-white/70">
                    Trip finder & website help
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              ref={listRef}
              className="flex-1 space-y-3 overflow-y-auto px-3 py-3"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "bg-orange-500 text-white"
                        : "bg-white text-slate-800 shadow-sm ring-1 ring-forest/5"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{m.content}</p>
                    {m.trips && m.trips.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {m.trips.map((trip) => (
                          <MiniTrip
                            key={trip.id}
                            trip={trip}
                            onOpen={(id) => {
                              setOpen(false);
                              navigate(`/trips/${id}`);
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-forest/70">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Finding an answer…
                </div>
              )}
            </div>

            {lastSuggestions.length > 0 && messages.length < 3 && (
              <div className="flex flex-wrap gap-1.5 px-3 pb-2">
                {lastSuggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void send(s)}
                    className="rounded-full border border-forest/15 bg-white px-2.5 py-1 text-[11px] font-medium text-forest hover:border-orange-300 hover:text-orange-700"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <form
              className="border-t border-forest/10 bg-white p-2.5"
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
            >
              <div className="flex items-end gap-2 rounded-xl border border-slate-200 bg-cream/60 px-2 py-1.5 focus-within:border-orange-400">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void send();
                    }
                  }}
                  placeholder="Ask for a trip, or how to book…"
                  className="max-h-24 flex-1 resize-none bg-transparent px-1 py-1.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="mb-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-orange-500 text-white disabled:opacity-40"
                  aria-label="Send"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowUp className="h-4 w-4" />
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-4 z-[70] flex h-14 w-14 items-center justify-center rounded-full bg-forest text-white shadow-lg ring-4 ring-orange-200/70 transition hover:bg-forest-mid sm:right-6"
        aria-label={open ? "Close Jharkhand Tourism assistant" : "Open Jharkhand Tourism assistant"}
      >
        {open ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
      </button>
    </>
  );
}
