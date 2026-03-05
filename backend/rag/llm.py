from langchain_ollama.llms import OllamaLLM
from langchain_core.prompts import ChatPromptTemplate

model = OllamaLLM(model="llama3.2")

template = """


"""

prompt = ChatPromptTemplate.from_template(template)
chain = prompt | model

while True:
    print("----------------------------------------------------------")
    question = input("Ask your question (q to quit): ")
    print("\n\n")

    if question == "q":
        break