
const API = "http://localhost:8000/api/analytics/"

function getSessionId() {
    let sessionId = localStorage.getItem("session_id");

    if (!sessionId) {
        sessionId = crypto.randomUUID();
        localStorage.setItem("session_id", sessionId);
    }

    return sessionId;
}

export async function trackEvent(serverId, eventType, role) {
    try {
        await fetch(API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                server_id: serverId,
                event_type: eventType,
                session_id: getSessionId(),
                visitor_role: role
            }),
        });
    } catch (err) {
        console.error("Analytics failed", err);
    }
}