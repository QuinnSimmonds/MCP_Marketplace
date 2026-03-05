from langchain_ollama.llms import OllamaLLM
from langchain_core.prompts import ChatPromptTemplate
from backend.rag.nist_vector import nist_retriever

retriever = nist_retriever(k=6)
model = OllamaLLM(model="llama3.2")

template = """
You are an assistant helping users understand the NIST AI Risk Management Framework (AI RMF).

Use ONLY the provided RMF guidelines to answer the question.
Do NOT invent practice names or descriptions.
If the answer is not clearly contained in the guidelines, respond exactly:
"I cannot find this information in the NIST AI RMF guidance."

In your answer:
- Use bullet points when listing practices.
- After the answer, include: "Citations: <comma-separated practice IDs used>"

Guidelines:
{guidelines}

Question:
{question}

Answer:
"""

prompt = ChatPromptTemplate.from_template(template)
chain = prompt | model

while True:
    print("----------------------------------------------------------")
    question = input("Ask your question (q to quit): ")
    print("\n\n")

    if question == "q":
        break

    docs = retriever.invoke(question)

    guidelines = "\n\n---\n\n".join(
        f"Practice ID: {d.metadata.get('practice', '')}\n"
        f"Function: {d.metadata.get('rmf_function', '')}\n"
        f"Source: {d.metadata.get('source', '')}\n\n"
        f"{d.page_content}"
        for d in docs
    )

    result = chain.invoke({"guidelines": guidelines, "question": question})

    print("\nRetrieved practices:")
    for d in docs:
        print(d.metadata["practice"])

    print(result)

    print("\nRetrieved practices:")
    for d in docs:
        print(d.metadata["practice"])
