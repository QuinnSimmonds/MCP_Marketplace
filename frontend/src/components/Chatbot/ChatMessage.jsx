import ChatbotIcon from "./ChatbotIcon.jsx";
import styles from "./Chatbot.module.css";

function renderMessage(text){

    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const boldRegex = /\*\*(.*?)\*\*/g;

    return text.split("\n").map((line,i)=>{

        if(line.trim()===""){
            return <div key={i} style={{height:"10px"}} />;
        }

        // Handle bold text
        const boldParts = line.split(boldRegex);

        return (
            <div key={i} style={{marginBottom:"6px"}}>

                {boldParts.map((part,j)=>{

                    // every odd index is bold
                    if(j % 2 === 1){
                        return (
                            <strong key={j}>
                                {part}
                            </strong>
                        );
                    }

                    // process URLs inside non-bold text
                    return part.split(urlRegex).map((sub,k)=>{

                        if(sub.match(urlRegex)){
                            return(
                                <a
                                    key={`${j}-${k}`}
                                    href={sub}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        fontWeight:500,
                                        textDecoration:"underline"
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

    return (
        <div
            className={
                chat.role === "bot"
                    ? styles.botMessage
                    : styles.userMessage
            }
        >
            {chat.role === "bot" && <ChatbotIcon />}
             <p className={styles.messageText}>
                {renderMessage(chat.text)}
            </p>
        </div>
    )
}

export default ChatMessage;
