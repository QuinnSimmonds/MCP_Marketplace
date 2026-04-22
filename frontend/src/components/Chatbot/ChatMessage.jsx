import ChatbotIcon from "./ChatbotIcon.jsx";
import styles from "./Chatbot.module.css";

function renderMessage(text) {
    const safeText = typeof text === "string" ? text : String(text ?? "");

    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const boldRegex = /\*\*(.*?)\*\*/g;

    return safeText.split("\n").map((line, i) => {
        if (line.trim() === "") {
            return <div key={i} style={{ height: "10px" }} />;
        }

        const boldParts = line.split(boldRegex);

        return (
            <div key={i} style={{ marginBottom: "6px" }}>
                {boldParts.map((part, j) => {
                    if (j % 2 === 1) {
                        return <strong key={j}>{part}</strong>;
                    }

                    return part.split(urlRegex).map((sub, k) => {
                        if (urlRegex.test(sub)) {
                            return (
                                <a
                                    key={`${j}-${k}`}
                                    href={sub}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        fontWeight: 500,
                                        textDecoration: "underline"
                                    }}
                                >
                                    {sub}
                                </a>
                            );
                        }

                        return <span key={`${j}-${k}`}>{sub}</span>;
                    });
                })}
            </div>
        );
    });
}

const ChatMessage = ({chat}) => {
    const isBotMessage = chat.role === "bot" || chat.role === "assistant";

    return (
        <div
            className={
                isBotMessage
                    ? styles.botMessage
                    : styles.userMessage
            }
        >
            {isBotMessage && <ChatbotIcon />}
             <p className={styles.messageText}>
                {renderMessage(chat.text)}
            </p>
        </div>
    )
}

export default ChatMessage;
