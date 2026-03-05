from pathlib import Path
import pandas as pd
from langchain_ollama import OllamaEmbeddings
from langchain_chroma import Chroma
from langchain_core.documents import Document

def nist_retriever(k: int = 5):
    # Resolve paths reliably no matter where you run from
    backend_dir = Path(__file__).resolve().parents[1]  # .../backend
    csv_path = backend_dir / "data" / "nist_ai_rmf_playbook.csv"
    db_location = backend_dir / "rag" / "chroma_langchain_db"

    df = pd.read_csv(csv_path).fillna("")
    embeddings = OllamaEmbeddings(model="mxbai-embed-large")

    # Always initialize DB first
    vector_store = Chroma(
        collection_name="nist_ai_rmf_playbook",
        persist_directory=str(db_location),
        embedding_function=embeddings,
    )

    # Only index if collection is empty
    if vector_store._collection.count() == 0:
        section_col = "Unnamed: 0"
        sections = df[section_col].tolist()

        documents = []
        ids = []

        for col in df.columns:
            if col == section_col:
                continue

            parts = []
            for idx, section_name in enumerate(sections):
                text = str(df.loc[idx, col]).strip()
                if text:
                    nice_name = section_name.replace("section_", "").upper()
                    parts.append(f"{nice_name}:\n{text}")

            if not parts:
                continue

            tokens = col.split(" ")
            rmf_function = tokens[0] if tokens else ""
            practice_id = tokens[1] if len(tokens) > 1 else ""

            page_content = (
                f"NIST AI RMF Practice: {col}\n"
                f"Function: {rmf_function}\n"
                f"Practice ID: {practice_id}\n\n"
                + "\n\n---\n\n".join(parts)
            )

            documents.append(
                Document(
                    page_content=page_content,
                    metadata={
                        "source": "nist_ai_rmf_playbook.csv",
                        "rmf_function": rmf_function,
                        "practice_id": practice_id,
                        "practice": col,
                    },
                    id=col,
                )
            )
            ids.append(col)

        vector_store.add_documents(documents=documents, ids=ids)
        print(f"Indexed {len(documents)} RMF practices.")

    return vector_store.as_retriever(search_kwargs={"k": k})