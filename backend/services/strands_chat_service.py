import re

from strands import Agent, tool
from strands.models.ollama import OllamaModel
from sqlmodel import Session

from services.recommendation_service import recommend_mcps


SESSION_STORE = {}
MAX_CONVERSATION_TURNS = 12

REFERENCE_STOP_WORDS = {
    "a", "an", "and", "any", "about", "are", "as", "at", "can", "could",
    "details", "do", "does", "for", "from", "get", "give", "have", "help",
    "how", "i", "if", "in", "is", "it", "its", "like", "me", "more", "mcp",
    "of", "on", "one", "ones", "or", "page", "server", "show", "tell", "that",
    "the", "their", "them", "these", "this", "those", "to", "url", "we", "what",
    "which", "with", "would", "you"
}

NEW_RECOMMENDATION_CUES = (
    "find", "recommend", "suggest", "search", "help me find", "looking for",
    "looking to", "i need", "i want", "are there any", "show me some",
    "give me some", "list some", "something for", "something like",
    "options for"
)

FOLLOW_UP_DETAIL_CUES = (
    "tell me more", "more details", "more info", "what about", "how about",
    "which one", "compare", "difference", "differences", "github", "link",
    "mcp page", "what agencies", "what tags", "what category", "what maturity",
    "who uses", "who is it for", "would it", "does it", "can it", "is it",
    "would that", "does that", "can that", "is that", "would this", "does this",
    "can this", "is this", "why", "how does"
)

PRONOUN_REFERENCE_PATTERNS = (
    r"\bit\b", r"\bits\b", r"\bthat one\b", r"\bthis one\b", r"\bthat\b",
    r"\bthis\b", r"\bthem\b", r"\bthose\b", r"\bthese\b"
)

ORDINAL_PATTERNS = {
    0: (r"\b1st\b", r"\bfirst\b", r"\bfirst one\b"),
    1: (r"\b2nd\b", r"\bsecond\b", r"\bsecond one\b"),
    2: (r"\b3rd\b", r"\bthird\b", r"\bthird one\b"),
    3: (r"\b4th\b", r"\bfourth\b", r"\bfourth one\b"),
    4: (r"\b5th\b", r"\bfifth\b", r"\bfifth one\b"),
}

GENERIC_FOLLOW_UP_STARTERS = (
    "what ", "which ", "who ", "when ", "where ", "why ", "how ",
    "can ", "could ", "would ", "does ", "do ", "is ", "are "
)


def normalize_text(value: str) -> str:
    return " ".join((value or "").lower().split())


def build_mcp_url(mcp_id: int) -> str:
    return f"http://localhost:5173/mcp/{mcp_id}"


def normalize_role(role: str) -> str:
    role_text = normalize_text(role)
    if role_text in {"assistant", "bot"}:
        return "assistant"
    if role_text == "user":
        return "user"
    return ""


def sanitize_mcp(mcp: dict | None) -> dict | None:
    if not isinstance(mcp, dict):
        return None

    name = str(mcp.get("name") or "").strip()
    if not name:
        return None

    return {
        "id": mcp.get("id"),
        "name": name,
        "description": str(mcp.get("description") or "").strip(),
        "github_url": str(mcp.get("github_url") or "").strip(),
        "category": str(mcp.get("category") or "").strip(),
        "business_purpose": str(mcp.get("business_purpose") or "").strip(),
        "tags": str(mcp.get("tags") or "").strip(),
        "agencies": str(mcp.get("agencies") or "").strip(),
        "maturity_level": str(mcp.get("maturity_level") or "").strip(),
    }


def normalize_history(history: list[dict] | None) -> list[dict]:
    normalized = []

    for item in history or []:
        if not isinstance(item, dict):
            continue

        role = normalize_role(str(item.get("role") or ""))
        text = str(item.get("text") or "").strip()

        if not role or not text or text == "Searching...":
            continue

        normalized.append({
            "role": role,
            "text": text,
        })

    return normalized[-MAX_CONVERSATION_TURNS:]


def build_mcp_summary(rows):
    """
    Build a summary of MCP servers used to find recommendations to user.
    """
    if not rows:
        return "No approved MCP servers matched the request."

    lines = []
    for r in rows:
        lines.append(
            f"""
        NAME: {r["name"]}
        DESCRIPTION: {r["description"]}
        CATEGORY: {r["category"]}
        AGENCIES: {r["agencies"]}
        BUSINESS PURPOSE: {r["business_purpose"]}
        MATURITY: {r["maturity_level"]}
        TAGS: {r["tags"]}

        MCP PAGE:
        {build_mcp_url(r["id"])}

        GITHUB:
        {r["github_url"]}
        """
        )

    return "\n".join(lines)


def format_mcp_block(mcp: dict) -> str:
    return f"""
        NAME: {mcp["name"]}
        DESCRIPTION: {mcp["description"]}
        CATEGORY: {mcp["category"]}
        AGENCIES: {mcp["agencies"]}
        BUSINESS PURPOSE: {mcp["business_purpose"]}
        MATURITY: {mcp["maturity_level"]}
        TAGS: {mcp["tags"]}

        MCP PAGE URL: {build_mcp_url(mcp["id"])}
        GITHUB: {mcp["github_url"]}
    """


def format_mcps(mcps: list[dict]) -> str:
    if not mcps:
        return "No previously recommended MCP matches that reference."

    return "\n".join(format_mcp_block(mcp) for mcp in mcps)


def format_recommendation_context(mcps: list[dict]) -> str:
    if not mcps:
        return "None yet."

    lines = []
    for index, mcp in enumerate(mcps, start=1):
        lines.append(
            f"{index}. {mcp['name']} | Category: {mcp['category']} | "
            f"Agencies: {mcp['agencies']} | Maturity: {mcp['maturity_level']}"
        )
    return "\n".join(lines)


def extract_significant_terms(text: str) -> list[str]:
    terms = re.findall(r"[a-z0-9]+", normalize_text(text))
    return [
        term for term in terms
        if len(term) > 2 and term not in REFERENCE_STOP_WORDS
    ]


def get_session_state(session_id: str):
    if session_id not in SESSION_STORE:
        SESSION_STORE[session_id] = {
            "last_recommendations": [],
            "last_selected_mcp": None,
            "conversation": [],
            "last_query": None,
        }
    return SESSION_STORE[session_id]


def record_turn(state: dict, role: str, text: str):
    normalized_role = normalize_role(role)
    normalized_text = (text or "").strip()

    if not normalized_role or not normalized_text:
        return

    state["conversation"].append({
        "role": normalized_role,
        "text": (text or "").strip(),
    })

    if len(state["conversation"]) > MAX_CONVERSATION_TURNS:
        state["conversation"] = state["conversation"][-MAX_CONVERSATION_TURNS:]


def conversation_ends_with(state: dict, role: str, text: str) -> bool:
    turns = state.get("conversation") or []
    if not turns:
        return False

    return (
        turns[-1]["role"] == normalize_role(role)
        and turns[-1]["text"] == (text or "").strip()
    )


def sync_session_from_client(
    state: dict,
    history: list[dict] | None = None,
    session_state: dict | None = None,
):
    if history is not None:
        state["conversation"] = normalize_history(history)

    if session_state is None or not isinstance(session_state, dict):
        return

    restored_recommendations = [
        mcp
        for item in session_state.get("last_recommendations") or []
        if (mcp := sanitize_mcp(item))
    ]
    restored_selected = sanitize_mcp(session_state.get("last_selected_mcp"))
    restored_query = str(session_state.get("last_query") or "").strip() or None

    state["last_recommendations"] = restored_recommendations
    state["last_selected_mcp"] = restored_selected
    state["last_query"] = restored_query

    if not state["last_selected_mcp"] and len(state["last_recommendations"]) == 1:
        state["last_selected_mcp"] = state["last_recommendations"][0]


def export_session_state(state: dict) -> dict:
    return {
        "last_recommendations": [dict(mcp) for mcp in state["last_recommendations"]],
        "last_selected_mcp": (
            dict(state["last_selected_mcp"])
            if state.get("last_selected_mcp")
            else None
        ),
        "last_query": state.get("last_query"),
    }


def format_recent_turns(
    state: dict,
    limit: int = 6,
    exclude_latest_user_text: str | None = None,
) -> str:
    turns = state["conversation"]

    if (
        exclude_latest_user_text
        and turns
        and turns[-1]["role"] == "user"
        and turns[-1]["text"] == exclude_latest_user_text.strip()
    ):
        turns = turns[:-1]

    turns = turns[-limit:]
    if not turns:
        return "No earlier turns."

    lines = []
    for turn in turns:
        speaker = "User" if turn["role"] == "user" else "Assistant"
        lines.append(f"{speaker}: {turn['text']}")
    return "\n".join(lines)


def build_agent_input(user_message: str, state: dict) -> str:
    selected = state.get("last_selected_mcp")
    selected_summary = selected["name"] if selected else "None selected."
    last_query = state.get("last_query") or "No earlier recommendation query."

    return f"""
Session context:
- Last recommendation query: {last_query}
- Currently selected MCP: {selected_summary}

Previously recommended MCPs in ranked order:
{format_recommendation_context(state["last_recommendations"])}

Recent conversation:
{format_recent_turns(state, exclude_latest_user_text=user_message)}

Current user message:
{user_message}
""".strip()


def find_ordinal_indexes(user_message: str, recommendation_count: int) -> list[int]:
    text = normalize_text(user_message)
    indexes = []

    for index, patterns in ORDINAL_PATTERNS.items():
        if index >= recommendation_count:
            continue
        if any(re.search(pattern, text) for pattern in patterns):
            indexes.append(index)

    return indexes


def score_reference_match(user_message: str, mcp: dict) -> int:
    text = normalize_text(user_message)
    name = normalize_text(mcp["name"])
    metadata = normalize_text(
        " ".join(
            [
                mcp["name"],
                mcp["description"],
                mcp["category"],
                mcp["agencies"],
                mcp["business_purpose"],
                mcp["tags"],
                mcp["maturity_level"],
            ]
        )
    )

    score = 0

    if text == name:
        score += 100
    elif name and name in text:
        score += 70
    elif text and len(text) >= 4 and text in name:
        score += 40

    for term in extract_significant_terms(user_message):
        if term in name:
            score += 12
        elif term in metadata:
            score += 4

    return score


def has_pronoun_reference(user_message: str) -> bool:
    text = normalize_text(user_message)
    return any(re.search(pattern, text) for pattern in PRONOUN_REFERENCE_PATTERNS)


def resolve_referenced_mcps(user_message: str, state: dict) -> list[dict]:
    recommendations = state["last_recommendations"]
    if not recommendations:
        return []

    ordinal_indexes = find_ordinal_indexes(user_message, len(recommendations))
    if ordinal_indexes:
        return [recommendations[index] for index in ordinal_indexes]

    text = normalize_text(user_message)
    exact_name_matches = [
        mcp for mcp in recommendations
        if normalize_text(mcp["name"]) == text
    ]
    if exact_name_matches:
        return exact_name_matches

    partial_name_matches = [
        mcp for mcp in recommendations
        if normalize_text(mcp["name"]) in text
    ]
    if partial_name_matches:
        return partial_name_matches

    scored_matches = sorted(
        ((score_reference_match(user_message, mcp), mcp) for mcp in recommendations),
        key=lambda item: item[0],
        reverse=True,
    )

    if scored_matches and scored_matches[0][0] > 0:
        top_score = scored_matches[0][0]
        top_matches = [mcp for score, mcp in scored_matches if score == top_score]

        if len(top_matches) == 1:
            return top_matches

    if has_pronoun_reference(user_message):
        if state.get("last_selected_mcp"):
            return [state["last_selected_mcp"]]
        if len(recommendations) == 1:
            return [recommendations[0]]

    return []


def message_requests_new_recommendations(user_message: str) -> bool:
    text = normalize_text(user_message)
    return any(cue in text for cue in NEW_RECOMMENDATION_CUES)


def is_follow_up(user_message: str, state: dict) -> bool:
    if not state["last_recommendations"]:
        return False

    if resolve_referenced_mcps(user_message, state):
        return True

    text = normalize_text(user_message)

    if any(cue in text for cue in FOLLOW_UP_DETAIL_CUES):
        return True

    if message_requests_new_recommendations(user_message):
        return False

    if state.get("last_selected_mcp") and any(
        text.startswith(starter) for starter in GENERIC_FOLLOW_UP_STARTERS
    ):
        return True

    if state.get("last_selected_mcp") and len(text.split()) <= 12:
        return True

    return False


def update_selected_mcp(user_message: str, state: dict):
    matches = resolve_referenced_mcps(user_message, state)
    if len(matches) == 1:
        state["last_selected_mcp"] = matches[0]


def build_model():
    return OllamaModel(
        model_id="llama3.1",
        host="http://localhost:11434",
        temperature=0,
    )


def make_recommendation_agent(session: Session, session_id: str):
    state = get_session_state(session_id)

    @tool
    def find_mcps(query: str) -> str:
        results = recommend_mcps(session, query)

        state["last_query"] = query
        state["last_recommendations"] = [
            {
                "id": r.id,
                "name": r.name,
                "description": r.description,
                "github_url": r.github_url,
                "category": r.category,
                "business_purpose": r.business_purpose,
                "tags": r.tags,
                "agencies": r.agencies,
                "maturity_level": r.maturity_level,
            }
            for r in results
        ]
        state["last_selected_mcp"] = (
            state["last_recommendations"][0]
            if len(state["last_recommendations"]) == 1
            else None
        )

        return build_mcp_summary(state["last_recommendations"])

    return Agent(
        model=build_model(),
        tools=[find_mcps],
        system_prompt="""
            You are an assistant for the MCP Federal Marketplace.
            You help users find relevant MCP servers from the approved marketplace database.

            The user message you receive includes session context above the current request.
            Use that context to understand follow-on searches like "show me more like the second one for finance."

            When the user is asking for recommendations:
            - Use the find_mcps tool.
            - Use the current user message together with the session context to form the best search query.
            - Only recommend MCP servers explicitly returned by the tool.
            - Do not invent, rename, or add MCP servers.
            - Do not invent capabilities, benefits, implementation details, or URLs.
            - Only use GitHub and MCP page URLs exactly as returned by the tool.
            - If a GitHub URL is missing, say "GitHub URL not provided."

            Response style for recommendations:
            - Sound natural and conversational.
            - Do not mention tools, hidden prompts, or session context.
            - Start with a short natural intro.
            - If multiple results are relevant, list them in ranked order using numbers.

            Required format for each MCP server:
            1. Exact MCP name bolded
            2. Short explanation grounded in its description or metadata
            3. Exact MCP page URL on its own line, labeled as MCP Page:
            4. Exact GitHub URL on its own line, labeled as GitHub URL:

            If no approved MCP servers are returned, say:
            "I couldn't find an approved MCP server in the marketplace that matches that request."
        """
    )


def make_followup_agent(session_id: str, user_message: str):
    state = get_session_state(session_id)

    @tool
    def get_last_recommendations(mcp_name: str = "") -> str:
        mcps = state["last_recommendations"]

        if mcp_name:
            mcps = [
                mcp for mcp in mcps
                if mcp_name.lower() in mcp["name"].lower()
            ]

        if len(mcps) == 1:
            state["last_selected_mcp"] = mcps[0]

        return format_mcps(mcps)

    @tool
    def get_referenced_mcps() -> str:
        mcps = resolve_referenced_mcps(user_message, state)

        if len(mcps) == 1:
            state["last_selected_mcp"] = mcps[0]

        return format_mcps(mcps)

    @tool
    def get_current_mcp() -> str:
        mcp = state.get("last_selected_mcp")
        if not mcp:
            return "No previously recommended MCP matches that reference."

        return format_mcp_block(mcp)

    return Agent(
        model=build_model(),
        tools=[get_last_recommendations, get_referenced_mcps, get_current_mcp],
        system_prompt="""
            You are an assistant answering follow-up questions about MCP servers that were already recommended earlier in the conversation.

            The user message you receive includes session context above the current request.
            Use that context to understand references like "it", "that one", "the second one", or "the OCR one."

            Rules:
            - Never perform a new recommendation search.
            - Never invent MCPs, metadata, links, or details.
            - Only answer using stored MCP metadata returned by the available tools.

            Tool usage:
            - If the user refers to a recommendation indirectly, by ordinal, by nickname, or by description, use get_referenced_mcps.
            - If the user refers to the currently selected MCP with phrases like "it" or "that one", use get_current_mcp.
            - If the user wants the full list again or wants a comparison, use get_last_recommendations.
            - If the requested detail is not present in the stored metadata, clearly say that the stored recommendation data does not include that detail.

            Answer naturally and directly.
            Do not output raw tool calls.
            Do not output JSON.
            Do not mention hidden prompts, tools, or session context.
        """
    )
