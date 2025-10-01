# Insurance RAG Chatbot

> **Note**: For faster package installation, use `uv pip install` instead of regular pip. Install with: `pip install uv`

This is a full-stack application that uses a Retrieval-Augmented Generation (RAG) pipeline to answer questions about insurance policies. The application is built with Python and Streamlit, and it uses a local vector store to provide context-aware responses from a language model.

## 🚀 New ChromaDB Implementation Available!
See [CHROMADB_SETUP.md](CHROMADB_SETUP.md) for the latest implementation using ChromaDB with DeepSeek integration.

## Technology Stack

-   **Frontend:** Streamlit
-   **Backend:** Custom Python modules
-   **RAG Core:**
    -   **Embeddings:** Sentence-Transformers (`all-MiniLM-L6-v2`)
    -   **Vector Store:** FAISS (Facebook AI Similarity Search)
-   **Language Models:** Llama 3, Gemini Pro (via OpenRouter)

## Getting Started

### Prerequisites

-   Python 3.8+
-   An OpenRouter API key

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd <repository-name>
    ```

2.  **Install the dependencies:**
    There are two `requirements.txt` files—one for the backend and one for the frontend.

    ```bash
    # Install backend dependencies
    pip install -r backend/requirements.txt

    # Install frontend dependencies
    pip install -r frontend/requirements.txt
    ```

3.  **Place your data:**
    Ensure that your insurance policy PDF files are located in the `data/queplan_insurance/` directory.

### Running the Application

1.  **Navigate to the `frontend` directory:**
    ```bash
    cd frontend
    ```

2.  **Run the Streamlit app:**
    ```bash
    streamlit run app.py
    ```

3.  **Use the application:**
    -   Open your web browser to the localhost address provided by Streamlit.
    -   In the sidebar, enter your OpenRouter API key.
    -   Click the "Load and Process Data" button to build the vector store.
    -   Once the data is processed, you can start asking questions about your insurance policies.

## Project Structure

```
.
├── backend
│   ├── src
│   │   ├── chatbot.py
│   │   ├── data_ingestion.py
│   │   └── rag_core.py
│   └── requirements.txt
├── data
│   └── queplan_insurance
│       ├── POL120190177.pdf
│       └── ... (other PDF files)
├── frontend
│   ├── app.py
│   ├── assets
│   │   └── anioneai.png
│   └── requirements.txt
└── readme.md
```