from strands import Agent, tool
from strands.models.ollama import OllamaModel
from sqlmodel import Session

from services.recommendation_service import recommend_mcps

def build_mcp_summary(rows):
    """
    Build a summary of MCP servers used to find recommendations to user.
    """
    if not rows:
        return "No approved MCP servers matched the request."

    lines = []
    for r in rows:      # For each recommended server, create a nested list containing details of each server
        mcp_url = f"http://localhost:5173/mcp/{r['id']}"

        lines.append(f"""
        NAME: {r["name"]}
        DESCRIPTION: {r["description"]}
        CATEGORY: {r["category"]}
        AGENCIES: {r["agencies"]}
        BUSINESS PURPOSE: {r["business_purpose"]}
        MATURITY: {r["maturity_level"]}
        TAGS: {r["tags"]}

        MCP PAGE:
        {mcp_url}

        GITHUB:
        {r["github_url"]}
        """)

    return "\n".join(lines)

SESSION_STORE = {}      # Initialize model short term memory to hold current chat context

def is_follow_up(user_message: str, state: dict) -> bool:
    """
    Determines intention of determining whether a user is asking for a recommendation or asking a follow up question
    """
    if not state["last_recommendations"]:
        return False

    text = user_message.lower()

    follow_up_phrases = [
        "first one", "second one", "third one",
        "tell me more", "what agencies", "what category",
        "would that one work", "does it support",
        "the redaction one", "the dataset one", "the OCR one",
        "that one", "this one", "those", "them",
        "what about it", "what about its", "its ", "it "
    ]

    if any(p in text for p in follow_up_phrases):
        return True

    # Check whether user mentions one of the previously recommended MCP names
    for mcp in state["last_recommendations"]:
        if mcp["name"].lower() in text:
            return True

    return False

def get_session_state(session_id: str):
    if session_id not in SESSION_STORE:
        SESSION_STORE[session_id] = {
            "last_recommendations": [],
            "last_selected_mcp": None
        }
    return SESSION_STORE[session_id]

def update_selected_mcp(user_message: str, state: dict):
    text = user_message.lower()

    for mcp in state["last_recommendations"]:
        if mcp["name"].lower() == text:
            state["last_selected_mcp"] = mcp
            return

def make_recommendation_agent(session: Session, session_id: str):
    state = get_session_state(session_id)

    @tool
    def find_mcps(query: str) -> str:
        results = recommend_mcps(session, query)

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

        return build_mcp_summary(state["last_recommendations"])

    model = OllamaModel(
        model_id="llama3.1",
        host="http://localhost:11434",
        temperature=0
    )

    return Agent(
        model=model,
        tools=[find_mcps],
        system_prompt="""
            You are an assistant for the MCP Federal Marketplace.
            Your job is to help users find relevant MCP servers from the approved marketplace database and answer any 
            follow up questions about previously recommended servers.
            
            When a user asks for recommendations:
            - Use the find_mcps tool.
            - Only recommend MCP servers explicitly returned by the tool.
            - Do not invent, rename, or add MCP servers.
            - Do not invent capabilities, benefits, implementation details, or URLs.
            - Only use GitHub and MCP page URLs exactly as returned by the tool.
            - If a GitHub URL is missing, say "GitHub URL not provided."
            
            Response style for sending recommendations:
            - Sound natural and conversational.
            - Do not say "based on tool output" or "according to the tool."
            - Instead, say things like "I found a few good matches for you" or "Here are the best matches I found."
            
            Required format for recommendations:
            - Start with a short natural intro.
            - For each MCP server, include:
              1. Exact MCP name bolded
              2. Short explanation grounded in its description or metadata
              3. Exact MCP page url on its own line, labeled as MCP Page:
              4. Exact GitHub URL on its own line, labeled as GitHub URL:
            - If multiple results are relevant, list them in ranked order using numbers.
            - When mentioning a GitHub URL, copy it exactly character-for-character from the tool result.
            - Do not shorten, rewrite, or reconstruct URLs.
            
            If no approved MCP servers are returned, say:
            "I couldn't find an approved MCP server in the marketplace that matches that request." 
        """
    )

def make_followup_agent(session_id: str):
    state = get_session_state(session_id)

    def format_mcps(mcps):
        if not mcps:
            return "No previously recommended MCP matches that name."

        lines = []
        for m in mcps:
            lines.append(f"""
                NAME: {m["name"]}
                DESCRIPTION: {m["description"]}
                CATEGORY: {m["category"]}
                AGENCIES: {m["agencies"]}
                BUSINESS PURPOSE: {m["business_purpose"]}
                MATURITY: {m["maturity_level"]}
                TAGS: {m["tags"]}
                
                GITHUB:
                {m["github_url"]}
                """)

        return "\n".join(lines)

    @tool
    def get_last_recommendations(mcp_name: str = "") -> str:
        mcps = state["last_recommendations"]

        if mcp_name:
            mcps = [
                m for m in mcps
                if mcp_name.lower() in m["name"].lower()
            ]

        if len(mcps) == 1:
            state["last_selected_mcp"] = mcps[0]

        return format_mcps(mcps)

    @tool
    def get_current_mcp() -> str:
        m = state.get("last_selected_mcp")
        if not m:
            return "No previously recommended MCP matches that name."

        mcp_url = f"http://localhost:5173/mcp/{m['id']}"

        return f"""
                    NAME: {m["name"]}
                    DESCRIPTION: {m["description"]}
                    CATEGORY: {m["category"]}
                    AGENCIES: {m["agencies"]}
                    BUSINESS PURPOSE: {m["business_purpose"]}
                    MATURITY: {m["maturity_level"]}
                    TAGS: {m["tags"]}
                    
                    MCP Page URL: {mcp_url}
                    
                    GITHUB: {m["github_url"]} 
                """

    model = OllamaModel(
        model_id="llama3.1",
        host="http://localhost:11434",
        temperature=0
    )

    return Agent(
        model=model,
        tools=[get_last_recommendations, get_current_mcp],
        system_prompt="""
            You are an assistant answering follow-up questions about MCP servers that were already recommended earlier in the conversation.
            
            Rules:
            - Never perform a new recommendation search.
            - Never invent MCPs, metadata, links, or details.
            - Only answer using stored MCP metadata returned by the available tools.
            
            Tool usage:
            - If the user mentions an MCP by name, use get_last_recommendations with that name.
            - If the user refers to the currently discussed MCP indirectly using phrases like "it", "its", "that one", or "what about it", use get_current_mcp.
            - If the user refers to one of the previously recommended MCPs indirectly, such as "the first one", "the second one", or "the redaction one", use get_last_recommendations to identify the correct MCP and then answer from that stored metadata.
            - If the requested detail is not present in the stored metadata, clearly say that the stored recommendation data does not include that detail.
            
            Answer naturally and directly.
            Do not output raw tool calls.
            Do not output JSON.
            """
    )