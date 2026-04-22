import {useEffect, useState} from "react";

import chatbotIcon from '../../assets/chatbotIcon.png'
import ChatForm from '../Chatbot/ChatForm'
import ChatMessage from '../Chatbot/ChatMessage'

import styles from "./Chatbot.module.css";

const CHAT_STORAGE_KEY = "mcp_marketplace_chat_session";

function createChatSessionId() {
    return globalThis.crypto?.randomUUID?.() ?? `chat-${Date.now()}`;
}

function loadStoredChatSession() {
    const fallback = {
        isMinimized: false,
        chatHistory: [],
        showChatbot: false,
        sessionId: createChatSessionId(),
        sessionState: null,
    };

    if (typeof window === "undefined") return fallback;

    try {
        const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
        if (!raw) return fallback;

        const parsed = JSON.parse(raw);
        const chatHistory = Array.isArray(parsed.chatHistory)
            ? parsed.chatHistory.filter((item) => {
                const role = item?.role;
                const text = item?.text;

                return (
                    (role === "user" || role === "bot")
                    && typeof text === "string"
                    && text.trim()
                    && text !== "Searching..."
                );
            })
            : [];

        return {
            isMinimized: Boolean(parsed.isMinimized),
            chatHistory,
            showChatbot: Boolean(parsed.showChatbot),
            sessionId:
                typeof parsed.sessionId === "string" && parsed.sessionId.trim()
                    ? parsed.sessionId
                    : createChatSessionId(),
            sessionState:
                parsed.sessionState && typeof parsed.sessionState === "object"
                    ? parsed.sessionState
                    : null,
        };
    } catch (error) {
        console.error("Failed to restore chat session:", error);
        return fallback;
    }
}

function Chatbot() {
    const [storedSession] = useState(loadStoredChatSession);

    const [isMinimized, setIsMinimized] = useState(storedSession.isMinimized);
    const [chatHistory, setChatHistory] = useState(storedSession.chatHistory);
    const [showChatbot, setShowChatbot] = useState(storedSession.showChatbot);
    const [sessionId, setSessionId] = useState(storedSession.sessionId);
    const [sessionState, setSessionState] = useState(storedSession.sessionState);

    useEffect(() => {
        window.localStorage.setItem(
            CHAT_STORAGE_KEY,
            JSON.stringify({
                isMinimized,
                chatHistory,
                showChatbot,
                sessionId,
                sessionState,
            })
        );
    }, [isMinimized, chatHistory, showChatbot, sessionId, sessionState]);

    const resetChatSession = () => {
        setIsMinimized(false);
        setChatHistory([]);
        setShowChatbot(false);
        setSessionId(createChatSessionId());
        setSessionState(null);
    };

    const handleToggleChatbot = () => {
        if (showChatbot) {
            resetChatSession();
            return;
        }

        setShowChatbot(true);
    };

    const generateBotResponse = async (history) => {
        const userMessage = history[history.length - 1]?.text;

        if (!userMessage) return;

        try {
            const response = await fetch(
                `http://localhost:8000/api/chat`, {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({
                        message: userMessage,
                        session_id: sessionId,
                        history,
                        session_state: sessionState,
                    })
                })

            if (!response.ok) {
                throw new Error("Failed to fetch recommendations");
            }

            const data = await response.json();
            const botText = data.response;
            setSessionState(data.session_state ?? null);

            setChatHistory((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: "bot", text: botText };
                return updated;
            });
        }
        catch (error) {
            setChatHistory((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                    role: "bot",
                    text: "Something went wrong while getting recommendations."
                };
                return updated;
            })
            console.error(error);
        }
    };

    return (
        <div
            className={!showChatbot ? styles.container : styles.showChatbot}
        >

            <button
                className={styles.buttonToggler}
                onClick={handleToggleChatbot}
            >
                <span
                    className={`material-symbols-rounded ${styles.openIcon}`}
                >
                    mode_comment
                </span>
                <span
                    className={`material-symbols-rounded ${styles.closeIcon}`}
                >
                    close
                </span>
            </button>

            <div className={`${styles.chatbotPopup} ${isMinimized ? styles.minimized : ''}`}>

                {/* Chatbot Header */}
                <div className={styles.chatHeader}>
                    <div className={styles.HeaderInfo}>
                        <img
                            src={chatbotIcon}
                             alt="Chatbot"
                             className={styles.headerIcon}
                        />
                        <h2 className={styles.logoText}>Chatbot</h2>
                    </div>

                    <button
                        className={styles.HeaderButton}
                        onClick={() => setIsMinimized(prev => !prev)}
                        aria-label={isMinimized ? 'Expand chat' : 'Minimize chat'}
                    >
                        <span className="material-symbols-rounded">
                            {isMinimized ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
                        </span>
                    </button>
                </div>

                {/* Chatbot Body  */}
                <div className={styles.chatBody}>
                    <div
                        className={styles.botMessage}
                    >
                        <img src={chatbotIcon}
                             alt="Chatbot"
                             className={styles.messageIcon}/>
                        <p>Hey there! 👋<br />
                        Can I help you find an MCP server?</p>
                    </div>

                    {/* Dynamically renders the chat history */}
                    {chatHistory.map((chat, index) => (
                        <ChatMessage
                            key={index}
                            chat={chat}
                        />
                    ))}
                </div>

                {/* Chatbot Footer  */}
                <div
                className={styles.chatFooter}
                >
                    <ChatForm
                        chatHistory={chatHistory}
                        setChatHistory={setChatHistory}
                        generateBotResponse={generateBotResponse}
                    />

                </div>
            </div>
        </div>
    );
}

export default Chatbot;
