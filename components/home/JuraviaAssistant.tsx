"use client"

import * as React from "react"
import Link from "next/link"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowRight, ArrowUp, List, Minus, Sparkles } from "lucide-react"

import { AssistantLawyerCard } from "@/components/home/AssistantLawyerCard"
import { BusyIndicator } from "@/components/ui/busy-indicator"
import { MAX_MESSAGE_CHARS, sendAssistantMessage } from "@/lib/services/assistant/client"
import {
  createMessageId,
  loadConversation,
  saveConversation,
  toApiHistory,
  type AssistantUiMessage,
} from "@/lib/services/assistant/conversation"
import { toResultsCta } from "@/lib/services/assistant/links"
import {
  getQuickReplyCopy,
  toQuickReplyIds,
  type AssistantQuickReplyId,
} from "@/lib/services/assistant/quick-replies"
import type {
  AssistantErrorCode,
  AssistantResponse,
} from "@/lib/services/assistant/types"

const ringGradient =
  "conic-gradient(from 225deg, #00c7c2 0deg, #008bff 70deg, #1556ff 138deg, #7345f5 208deg, #e13dff 272deg, #7750f4 326deg, #00c7c2 360deg)"

const WELCOME_TEXT =
  "Ich unterstütze Sie dabei, die passende Rechtsberatung für Ihre Situation zu finden."

const ERROR_TEXTS: Record<AssistantErrorCode, string> = {
  rate_limited:
    "Es kamen gerade sehr viele Anfragen an. Bitte warten Sie einen Moment und senden Sie Ihre Nachricht erneut.",
  too_large: "Ihre Nachricht ist zu lang. Bitte fassen Sie sie etwas kürzer.",
  invalid_request:
    "Ihre Nachricht konnte nicht verarbeitet werden. Bitte formulieren Sie sie kurz neu.",
  unavailable:
    "Die Verbindung hat nicht geklappt. Bitte versuchen Sie es in einem Moment erneut.",
}

function AssistantRing({ size = "md" }: { size?: "xs" | "sm" | "md" | "lg" }) {
  const dimensions = {
    xs: "size-8 p-[3px]",
    sm: "size-10 p-1",
    md: "size-12 p-[5px]",
    lg: "size-16 p-[7px]",
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 rounded-full ${dimensions[size]}`}
      style={{ background: ringGradient }}
    >
      <span className="size-full rounded-full bg-[#202020]" />
    </span>
  )
}

/** Turn one backend response into a single display message. */
function toUiMessage(response: AssistantResponse): AssistantUiMessage {
  // After a no-results answer the backend suggests ways to widen the search.
  // Its `description` is internal English and its `link` is a listing URL —
  // neither is rendered. Recognised criteria become German quick replies;
  // anything unknown is dropped silently.
  const quickReplies =
    response.type === "no_results"
      ? toQuickReplyIds(response.match_result?.relaxations)
      : []

  // Link to the full results list, only for a results answer and only when
  // the backend-supplied path passes the internal-path guard. Path and label
  // are used exactly as received; nothing is derived here.
  const resultsLink =
    response.type === "cards"
      ? toResultsCta(response.match_result?.results_link)
      : null

  return {
    id: createMessageId(),
    role: "assistant",
    text: response.message.trim(),
    cards: response.match_result?.cards?.length
      ? response.match_result.cards
      : undefined,
    quickReplies: quickReplies.length > 0 ? quickReplies : undefined,
    resultsLink: resultsLink ?? undefined,
  }
}

function AssistantBubble({
  isPending,
  message,
  onQuickReply,
}: {
  isPending: boolean
  message: AssistantUiMessage
  onQuickReply: (id: AssistantQuickReplyId) => void
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-[#202020] px-3 py-2.5 text-sm leading-5 text-white">
          {message.text}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-end gap-2">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#202020]">
          <Sparkles className="size-3.5 text-white" strokeWidth={2} />
        </div>
        <div className="max-w-[calc(100%-2.25rem)] whitespace-pre-wrap rounded-2xl rounded-bl-md border border-border-light bg-[#f8f8f8] px-3 py-2.5 text-sm leading-5 text-text-primary">
          {message.text}
        </div>
      </div>

      {message.cards && message.cards.length > 0 && (
        <div className="pl-9">
          {message.cards.length === 1 ? (
            <AssistantLawyerCard lawyer={message.cards[0]} />
          ) : (
            <ul className="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1">
              {message.cards.map((lawyer) => (
                <li
                  className="w-[15rem] shrink-0 snap-start"
                  key={lawyer.lawyer_id}
                >
                  <AssistantLawyerCard lawyer={lawyer} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {message.resultsLink && (
        <div className="pl-9">
          <Link
            aria-label={message.resultsLink.label}
            className="group flex w-full items-center gap-2.5 rounded-xl border border-border-light bg-white px-3 py-2.5 text-sm font-medium text-focus transition-colors hover:border-focus hover:bg-[#f4f8ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
            href={message.resultsLink.path}
            prefetch={false}
          >
            <List aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
            <span className="min-w-0 flex-1 truncate text-left">
              {message.resultsLink.label}
            </span>
            <ArrowRight
              aria-hidden="true"
              className="size-4 shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
              strokeWidth={2}
            />
          </Link>
        </div>
      )}

      {message.quickReplies && message.quickReplies.length > 0 && (
        <div className="flex flex-wrap gap-2 pl-9">
          {message.quickReplies.map((id) => (
            <button
              className="rounded-full border border-border-light bg-white px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:border-focus hover:text-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isPending}
              key={id}
              onClick={() => onQuickReply(id)}
              type="button"
            >
              {getQuickReplyCopy(id).label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function JuraviaAssistant() {
  const [isOpen, setIsOpen] = React.useState(false)
  const [isLauncherCompact, setIsLauncherCompact] = React.useState(false)
  const [messages, setMessages] = React.useState<AssistantUiMessage[]>([])
  const [input, setInput] = React.useState("")
  const [isPending, setIsPending] = React.useState(false)
  const [isRestored, setIsRestored] = React.useState(false)

  const panelRef = React.useRef<HTMLElement>(null)
  const launcherRef = React.useRef<HTMLButtonElement>(null)
  const closeButtonRef = React.useRef<HTMLButtonElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const abortRef = React.useRef<AbortController | null>(null)
  const prefersReducedMotion = useReducedMotion()

  const close = React.useCallback(() => {
    setIsOpen(false)
    window.setTimeout(() => launcherRef.current?.focus(), 0)
  }, [])

  // Restore the per-tab conversation only after hydration, so server and
  // client markup match.
  React.useEffect(() => {
    setMessages(loadConversation())
    setIsRestored(true)
  }, [])

  React.useEffect(() => {
    if (!isRestored) return
    saveConversation(messages)
  }, [isRestored, messages])

  // Cancel any in-flight request when the assistant unmounts.
  React.useEffect(() => () => abortRef.current?.abort(), [])

  React.useEffect(() => {
    const mobileBreakpoint = window.matchMedia("(max-width: 639px)")
    let timeoutId: number | undefined

    const scheduleLauncher = () => {
      window.clearTimeout(timeoutId)
      setIsLauncherCompact(false)

      if (mobileBreakpoint.matches) {
        timeoutId = window.setTimeout(() => setIsLauncherCompact(true), 3000)
      }
    }

    scheduleLauncher()
    mobileBreakpoint.addEventListener("change", scheduleLauncher)

    return () => {
      window.clearTimeout(timeoutId)
      mobileBreakpoint.removeEventListener("change", scheduleLauncher)
    }
  }, [])

  React.useEffect(() => {
    if (!isOpen) return

    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close()
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (panelRef.current && !panelRef.current.contains(target)) close()
    }

    document.addEventListener("keydown", handleKeyDown)
    document.addEventListener("pointerdown", handlePointerDown)

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("pointerdown", handlePointerDown)
    }
  }, [close, isOpen])

  // Keep the newest content in view without jumping the whole page.
  React.useEffect(() => {
    if (!isOpen) return
    const container = scrollRef.current
    if (!container) return

    const frame = window.requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [isOpen, isPending, messages, prefersReducedMotion])

  /**
   * The single submission path. The textarea and the quick replies both go
   * through it, so a quick reply is an ordinary user message: it is appended
   * to the visible chat and to sessionStorage, and the full bounded history
   * is sent with it. No search criteria are touched on the client.
   */
  const submitMessage = React.useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim()
      if (!trimmed || isPending) return

      const userMessage: AssistantUiMessage = {
        id: createMessageId(),
        role: "user",
        text: trimmed,
      }
      const history = toApiHistory(messages)

      setMessages((current) => [...current, userMessage])
      setIsPending(true)

      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      let reply: AssistantUiMessage
      try {
        const result = await sendAssistantMessage({
          message: trimmed,
          history,
          signal: controller.signal,
        })

        reply = result.ok
          ? toUiMessage(result.response)
          : {
              id: createMessageId(),
              role: "assistant",
              text: ERROR_TEXTS[result.code],
              isError: true,
            }
      } catch {
        // Aborted by unmount: the component is gone, so drop the update.
        return
      } finally {
        if (abortRef.current === controller) abortRef.current = null
      }

      setMessages((current) => [...current, reply])
      setIsPending(false)

      // The textarea is disabled while pending, which moves focus to the
      // body. Restore it only then, so we never steal focus from elsewhere.
      window.requestAnimationFrame(() => {
        if (document.activeElement === document.body) {
          textareaRef.current?.focus()
        }
      })
    },
    [isPending, messages],
  )

  /** Textarea path: clears the draft, then uses the shared submission flow. */
  const submitFromInput = React.useCallback(() => {
    const trimmed = input.trim()
    if (!trimmed || isPending) return

    setInput("")
    void submitMessage(trimmed)
  }, [input, isPending, submitMessage])

  /**
   * Quick-reply path: sends our own German sentence for a recognised
   * criterion. The user's draft is left untouched — they chose to click, not
   * to discard what they were typing.
   */
  const handleQuickReply = React.useCallback(
    (id: AssistantQuickReplyId) => {
      if (isPending) return
      void submitMessage(getQuickReplyCopy(id).message)
    },
    [isPending, submitMessage],
  )

  const handleSubmit = React.useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      submitFromInput()
    },
    [submitFromInput],
  )

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault()
        submitFromInput()
      }
    },
    [submitFromInput],
  )

  const canSend = input.trim().length > 0 && !isPending
  const hasConversation = messages.length > 0

  const panelTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.72 }
  const launcherTransition = prefersReducedMotion
    ? { duration: 0 }
    : {
        default: { duration: 0.2, ease: "easeOut" as const },
        layout: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const },
      }

  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] right-4 z-70 sm:bottom-6 sm:right-6">
      <AnimatePresence initial={false} mode="wait">
        {!isOpen ? (
          <motion.button
            animate={{ opacity: 1, scale: 1, y: 0 }}
            aria-haspopup="dialog"
            aria-label="Juravia Assistent öffnen"
            className={`flex h-12 overflow-hidden rounded-full bg-[#202020] text-white shadow-[0_10px_26px_rgba(0,0,0,0.22)] outline-none transition-shadow hover:shadow-[0_14px_32px_rgba(0,0,0,0.28)] focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-4 active:scale-[0.98] ${
              isLauncherCompact
                ? "w-12 items-center justify-center p-2"
                : "w-auto items-center justify-start gap-2 py-1.5 pl-2 pr-3.5"
            }`}
            exit={{ opacity: 0, scale: 0.92, y: 8 }}
            initial={{ opacity: 0, scale: 0.92, y: 8 }}
            key="launcher"
            layout="size"
            onClick={() => setIsOpen(true)}
            ref={launcherRef}
            transition={launcherTransition}
            type="button"
            whileHover={prefersReducedMotion ? undefined : { scale: 1.025 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
          >
            <AssistantRing size="xs" />
            <AnimatePresence initial={false}>
              {!isLauncherCompact && (
                <motion.span
                  animate={{ opacity: 1 }}
                  className="whitespace-nowrap text-sm font-medium tracking-[-0.01em]"
                  exit={{ opacity: 0 }}
                  initial={{ opacity: 0 }}
                  transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.16 }}
                >
                  Juravia Assistent
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        ) : (
          <motion.section
            animate={{ opacity: 1, scale: 1, y: 0 }}
            aria-labelledby="juravia-assistant-title"
            aria-modal="false"
            className="fixed inset-0 flex h-[100dvh] w-screen flex-col overflow-hidden bg-white shadow-[0_24px_80px_rgba(0,0,0,0.28)] sm:static sm:h-[min(42rem,calc(100dvh-3rem))] sm:w-[25rem] sm:rounded-[26px] sm:border sm:border-[#1d1d1d]"
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            key="dialog"
            ref={panelRef}
            role="dialog"
            transition={panelTransition}
          >
            <header className="flex min-h-16 items-center justify-between bg-[#202020] px-4 text-white">
              <div className="flex min-w-0 items-center gap-2.5">
                <AssistantRing size="sm" />
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold" id="juravia-assistant-title">
                    Juravia Assistent
                  </h2>
                  <p className="truncate text-xs text-white/70">Passenden Anwalt finden</p>
                </div>
              </div>
              <button
                aria-label="Assistent minimieren"
                className="flex size-8 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#202020]"
                onClick={close}
                ref={closeButtonRef}
                type="button"
              >
                <Minus className="size-4" strokeWidth={2.2} />
              </button>
            </header>

            <div className="flex min-h-0 flex-1 flex-col px-4 pb-3 pt-5">
              {!hasConversation && (
                <div className="flex flex-col items-center text-center">
                  <div className="mb-3 rounded-2xl bg-[#202020] p-2.5 shadow-sm">
                    <Sparkles className="size-6 text-white" strokeWidth={1.8} />
                  </div>
                  <h3 className="text-xl font-semibold tracking-[-0.02em] text-text-primary">
                    Hallo, wie kann ich helfen?
                  </h3>
                  <p className="mt-1.5 max-w-72 text-sm leading-5 text-text-secondary">
                    Beschreiben Sie kurz Ihr Anliegen. Ich helfe Ihnen, den passenden Anwalt zu finden.
                  </p>
                </div>
              )}

              <div
                aria-label="Unterhaltung mit dem Juravia Assistenten"
                aria-live="polite"
                className={`flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1 ${
                  hasConversation ? "" : "mt-7"
                }`}
                ref={scrollRef}
                role="log"
              >
                {!hasConversation && (
                  <div className="flex items-end gap-2">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#202020]">
                      <Sparkles className="size-3.5 text-white" strokeWidth={2} />
                    </div>
                    <div className="max-w-[calc(100%-2.25rem)] rounded-2xl rounded-bl-md border border-border-light bg-[#f8f8f8] px-3 py-2.5 text-sm leading-5 text-text-primary">
                      {WELCOME_TEXT}
                    </div>
                  </div>
                )}

                {messages.map((message) => (
                  <AssistantBubble
                    isPending={isPending}
                    key={message.id}
                    message={message}
                    onQuickReply={handleQuickReply}
                  />
                ))}

                {isPending && (
                  <div className="flex items-end gap-2">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#202020]">
                      <Sparkles className="size-3.5 text-white" strokeWidth={2} />
                    </div>
                    <div className="rounded-2xl rounded-bl-md border border-border-light bg-[#f8f8f8] px-3 py-2.5">
                      <BusyIndicator
                        delay={0}
                        label="Antwort wird erstellt"
                        size="S"
                      />
                    </div>
                  </div>
                )}
              </div>

              <form
                className="mt-4 rounded-2xl border border-border-light bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                onSubmit={handleSubmit}
              >
                <textarea
                  aria-label="Anliegen beschreiben"
                  className="h-22 w-full resize-none border-0 bg-transparent px-2 py-1.5 text-sm leading-5 text-text-primary outline-none placeholder:text-placeholder disabled:cursor-not-allowed"
                  disabled={isPending}
                  maxLength={MAX_MESSAGE_CHARS}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Beschreiben Sie kurz Ihr Anliegen …"
                  ref={textareaRef}
                  value={input}
                />
                <div className="flex items-center justify-between gap-2 px-1 pt-1">
                  <p className="text-[11px] leading-4 text-text-secondary">
                    Keine Rechtsberatung. Bitte keine vertraulichen Daten eingeben.
                  </p>
                  <button
                    aria-label="Nachricht senden"
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full bg-[#202020] text-white transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 ${
                      canSend ? "opacity-100" : "opacity-40"
                    }`}
                    disabled={!canSend}
                    type="submit"
                  >
                    <ArrowUp className="size-4" strokeWidth={2.2} />
                  </button>
                </div>
              </form>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
