import {useState} from "react";

import chatbotIcon from '../../assets/chatbotIcon.png'
import ChatForm from '../Chatbot/ChatForm'
import ChatMessage from '../Chatbot/ChatMessage'

import styles from "./Chatbot.module.css";

function Chatbot() {

    const [isMinimized, setIsMinimized] = useState(false);
    const [chatHistory, setChatHistory] = useState([]);
    const [showChatbot, setShowChatbot] = useState(false);

    function formatRecommendationResponse(data) {
    if (!data.length) {
        return "I'm sorry. I couldn't find any matching MCPs for that request.";
    }

    if (data.length === 1) {
        return `Of course! The best matching MCP server I found is:\n\n${data[0].name}`;
    }

    if (data.length === 2) {
        return `Of course! Here are the most relevant MCP servers I found:\n\nBest match: ${data[0].name}\n\nAlternative: ${data[1].name}`;
    }

    const bestMatch = data[0].name;
    const others = data
        .slice(1)
        .map((item, index) => `${index + 1}. ${item.name}`)
        .join("\n");

    return `Of course! Here are the most relevant MCP servers I found:\n\nBest match: ${bestMatch}\n\nOther related MCP servers:\n${others}`;
}

    const generateBotResponse = async (history) => {
        const userMessage = history[history.length - 1]?.text;

        if (!userMessage) return;

        try {
            const response = await fetch(
                `http://localhost:8000/api/recommend?query=${encodeURIComponent(userMessage)}`
            );

            if (!response.ok) {
                throw new Error("Failed to fetch recommendations");
            }

            const data = await response.json();
            const botText = formatRecommendationResponse(data);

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
                onClick={() => setShowChatbot(prev => !prev)}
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