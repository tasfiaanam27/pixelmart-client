"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    Bot,
    X,
    Send,
    Sparkles,
    LoaderCircle,
    MessageCircle,
    ArrowUpRight,
} from "lucide-react";
import { usePathname } from "next/navigation";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Product {
    _id: string;
    name: string;
    thumbnail: string;
    price: number;
    discountPrice?: number;
    category?: string;
}

interface Recommendation {
    productId: string;
    reason: string;
}

interface ChatMessage {
    id: string;
    role: "assistant" | "user";
    text: string;
    products?: Product[];
}

interface RecommendationResponse {
    success: boolean;
    message?: string;
    data?: {
        summary?: string;
        recommendations?: Recommendation[];
    };
}

interface ProductResponse {
    success: boolean;
    data?: Product;
}

const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
    }).format(price);

export default function AiChatWidget() {
    const pathname = usePathname();

    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: "welcome",
            role: "assistant",
            text: "Hi! I'm PixelMart AI. Tell me what you're looking for, and I'll help you discover digital products from our marketplace.",
        },
    ]);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages, loading]);

    useEffect(() => {
        if (isOpen) {
            const timer = window.setTimeout(() => {
                inputRef.current?.focus();
            }, 200);

            return () => window.clearTimeout(timer);
        }
    }, [isOpen]);

    const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const query = input.trim();

        if (!query || loading) return;

        const userMessage: ChatMessage = {
            id: crypto.randomUUID(),
            role: "user",
            text: query,
        };

        setMessages((previous) => [...previous, userMessage]);
        setInput("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/api/ai/recommendations`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ query }),
                }
            );

            const result: RecommendationResponse = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to get recommendations right now."
                );
            }

            const recommendations =
                result.data?.recommendations || [];

            const productsWithReasons = await Promise.all(
                recommendations.map(async (recommendation) => {
                    try {
                        const productResponse = await fetch(
                            `${API_URL}/api/products/${recommendation.productId}`,
                            { cache: "no-store" }
                        );

                        const productResult: ProductResponse =
                            await productResponse.json();

                        if (
                            !productResponse.ok ||
                            !productResult.success ||
                            !productResult.data
                        ) {
                            return null;
                        }

                        return {
                            product: productResult.data,
                            reason: recommendation.reason,
                        };
                    } catch {
                        return null;
                    }
                })
            );

            const validProducts = productsWithReasons.filter(
                (
                    item
                ): item is {
                    product: Product;
                    reason: string;
                } => item !== null
            );

            const assistantMessage: ChatMessage = {
                id: crypto.randomUUID(),
                role: "assistant",
                text:
                    result.data?.summary ||
                    (validProducts.length
                        ? "Here are some products I found for you:"
                        : "I couldn't find a matching product. Try describing what you need in a different way."),
                products: validProducts.map((item) => item.product),
            };

            setMessages((previous) => [
                ...previous,
                assistantMessage,
            ]);

            // Keep recommendation explanations available in the chat.
            if (validProducts.length) {
                setMessages((previous) => {
                    const updated = [...previous];
                    const lastMessage = updated[updated.length - 1];

                    if (lastMessage?.id === assistantMessage.id) {
                        lastMessage.text =
                            assistantMessage.text +
                            "\n\n" +
                            validProducts
                                .map(
                                    (item) =>
                                        `${item.product.name}: ${item.reason}`
                                )
                                .join("\n\n");
                    }

                    return updated;
                });
            }
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again.";

            setMessages((previous) => [
                ...previous,
                {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    text: message.includes("429")
                        ? "I'm receiving too many requests right now. Please wait a little and try again."
                        : message,
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    // Hide chatbot on login and registration pages.
    if (pathname === "/login" || pathname === "/register") {
        return null;
    }

    return (
        <>
            {/* Floating chat button */}
            {!isOpen && (
                <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    aria-label="Open PixelMart AI assistant"
                    className="fixed bottom-5 right-5 z-[100] flex h-16 w-16 items-center justify-center rounded-full bg-[#80583F] text-white shadow-[0_8px_30px_rgba(56,41,31,0.25)] transition-all duration-300 hover:scale-105 hover:bg-[#38291F] focus:outline-none focus:ring-4 focus:ring-[#B88962]/40"
                >
                    <MessageCircle size={27} strokeWidth={1.8} />

                    <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#B88962] opacity-60" />
                        <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-white bg-[#B88962]" />
                    </span>
                </button>
            )}

            {/* Chat window */}
            {isOpen && (
                <section
                    aria-label="PixelMart AI chat"
                    className="fixed bottom-4 right-4 z-[100] flex h-[min(680px,calc(100dvh-32px))] w-[min(410px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-[#E5DACE] bg-[#F8F5F0] shadow-[0_18px_60px_rgba(56,41,31,0.22)]"
                >
                    {/* Header */}
                    <header className="flex items-center justify-between bg-[#38291F] px-5 py-4 text-white">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#80583F]">
                                <Sparkles size={20} />
                            </div>

                            <div>
                                <h2 className="font-semibold tracking-wide">
                                    PixelMart AI
                                </h2>
                                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#E5DACE]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#B88962]" />
                                    Your product discovery assistant
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            aria-label="Close chat"
                            className="rounded-full p-2 text-[#E5DACE] hover:bg-white/10 hover:text-white"
                        >
                            <X size={20} />
                        </button>
                    </header>

                    {/* Messages */}
                    <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
                        <div className="mb-2 text-center text-[11px] text-[#806F61]">
                            Discover something creative today
                        </div>

                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex ${
                                    message.role === "user"
                                        ? "justify-end"
                                        : "justify-start"
                                }`}
                            >
                                {message.role === "assistant" && (
                                    <div className="mr-2 mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E5DACE] text-[#80583F]">
                                        <Bot size={16} />
                                    </div>
                                )}

                                <div
                                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                                        message.role === "user"
                                            ? "rounded-br-sm bg-[#80583F] text-white"
                                            : "rounded-bl-sm border border-[#E5DACE] bg-white text-[#38291F]"
                                    }`}
                                >
                                    <p className="whitespace-pre-line">
                                        {message.text}
                                    </p>

                                    {message.products &&
                                        message.products.length > 0 && (
                                            <div className="mt-3 space-y-3">
                                                {message.products.map((product) => (
                                                    <Link
                                                        key={product._id}
                                                        href={`/products/${product._id}`}
                                                        onClick={() => setIsOpen(false)}
                                                        className="flex gap-3 rounded-xl border border-[#E5DACE] bg-[#F8F5F0] p-2.5 transition hover:border-[#B88962] hover:bg-[#EFE7DC]"
                                                    >
                                                        <div className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-lg bg-[#EFE7DC]">
                                                            {product.thumbnail ? (
                                                                <Image
                                                                    src={product.thumbnail}
                                                                    alt={product.name}
                                                                    fill
                                                                    unoptimized
                                                                    sizes="76px"
                                                                    className="object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex h-full items-center justify-center text-[#806F61]">
                                                                    <Bot size={22} />
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="min-w-0 flex-1">
                                                            <h3 className="line-clamp-2 text-xs font-semibold leading-5 text-[#38291F]">
                                                                {product.name}
                                                            </h3>

                                                            {product.category && (
                                                                <p className="mt-1 text-[10px] text-[#806F61]">
                                                                    {product.category}
                                                                </p>
                                                            )}

                                                            <p className="mt-2 text-sm font-bold text-[#80583F]">
                                                                {formatPrice(
                                                                    product.discountPrice &&
                                                                        product.discountPrice > 0
                                                                        ? product.discountPrice
                                                                        : product.price
                                                                )}
                                                            </p>
                                                        </div>

                                                        <ArrowUpRight
                                                            size={16}
                                                            className="mt-1 shrink-0 text-[#80583F]"
                                                        />
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="flex items-start gap-2">
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E5DACE] text-[#80583F]">
                                    <Bot size={16} />
                                </div>

                                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[#E5DACE] bg-white px-4 py-3 text-sm text-[#806F61]">
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin text-[#80583F]"
                                    />
                                    Finding products for you...
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <form
                        onSubmit={sendMessage}
                        className="border-t border-[#E5DACE] bg-white p-3"
                    >
                        <div className="flex items-center gap-2 rounded-xl border border-[#E5DACE] bg-[#F8F5F0] px-3 py-2 focus-within:border-[#B88962] focus-within:ring-2 focus-within:ring-[#B88962]/15">
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={(event) => setInput(event.target.value)}
                                placeholder="What are you looking for?"
                                maxLength={500}
                                disabled={loading}
                                className="min-w-0 flex-1 bg-transparent py-1 text-sm text-[#38291F] outline-none placeholder:text-[#A4978C] disabled:opacity-60"
                            />

                            <button
                                type="submit"
                                disabled={!input.trim() || loading}
                                aria-label="Send message"
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#80583F] text-white transition hover:bg-[#38291F] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Send size={16} />
                            </button>
                        </div>

                        <p className="mt-2 text-center text-[10px] text-[#A4978C]">
                            AI recommendations are based on available PixelMart products.
                        </p>
                    </form>
                </section>
            )}
        </>
    );
}