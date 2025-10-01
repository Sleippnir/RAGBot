import pandas as pd
import numpy as np
import faiss
from sentence_transformers import SentenceTransformer
from typing import List, Tuple

# Define the model for embeddings
EMBEDDING_MODEL = 'all-MiniLM-L6-v2'

class RAGCore:
    def __init__(self, articles_df: pd.DataFrame):
        """
        Initializes the RAG core with a DataFrame of articles.

        Args:
            articles_df: A DataFrame with columns 'article_content'.
        """
        if articles_df.empty:
            raise ValueError("The provided DataFrame of articles is empty.")

        self.articles_df = articles_df
        self.model = SentenceTransformer(EMBEDDING_MODEL)
        self.index = None
        self._build_vector_store()

    def _build_vector_store(self):
        """
        Builds the FAISS vector store from the article content.
        """
        print("Building the vector store...")
        # Extract the content to be embedded
        contents = self.articles_df['article_content'].tolist()

        # Generate embeddings for each article's content
        embeddings = self.model.encode(contents, show_progress_bar=True)

        # Dimension of embeddings
        d = embeddings.shape[1]

        # Create a FAISS index
        self.index = faiss.IndexFlatL2(d)

        # Add the embeddings to the index
        self.index.add(np.array(embeddings, dtype=np.float32))

        print(f"Vector store built successfully with {self.index.ntotal} vectors.")

    def search(self, query: str, k: int = 3) -> List[str]:
        """
        Searches the vector store for the most relevant article chunks.

        Args:
            query: The user's query string.
            k: The number of relevant chunks to retrieve.

        Returns:
            A list of the most relevant article content strings.
        """
        if self.index is None:
            raise RuntimeError("The vector store has not been built. Please run _build_vector_store() first.")

        print(f"Searching for top {k} relevant documents for query: '{query}'")
        # Generate the embedding for the query
        query_embedding = self.model.encode([query])

        # Perform the search
        distances, indices = self.index.search(np.array(query_embedding, dtype=np.float32), k)

        # Retrieve the relevant documents
        relevant_docs = self.articles_df['article_content'].iloc[indices[0]].tolist()

        print(f"Found {len(relevant_docs)} relevant documents.")
        return relevant_docs