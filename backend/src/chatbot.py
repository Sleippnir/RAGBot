import openai
from typing import List
from .rag_core import RAGCore

class Chatbot:
    def __init__(self, api_key: str, rag_core: RAGCore):
        """
        Initializes the Chatbot with an API key and a RAGCore instance.

        Args:
            api_key: The API key for the language model service.
            rag_core: An instance of RAGCore that has been initialized with documents.
        """
        self.client = openai.OpenAI(
            api_key=api_key,
            base_url="https://openrouter.ai/api/v1"
        )
        self.rag_core = rag_core

    def generate_response(self, user_prompt: str, model_name: str) -> str:
        """
        Generates a response using the RAG pipeline.

        Args:
            user_prompt: The user's question.
            model_name: The name of the model to use (e.g., "Llama 3").

        Returns:
            The chatbot's response.
        """
        print(f"Received prompt for {model_name}: '{user_prompt}'")

        # Step 1: Retrieve relevant context from the RAG core
        relevant_context = self.rag_core.search(query=user_prompt, k=3)

        # Combine the context into a single string
        context_str = "\n\n".join(relevant_context)

        # Step 2: Build the prompt for the language model
        system_prompt = f"""
        You are an expert insurance assistant. Your task is to answer questions based on the provided context from insurance policy documents.
        Use the following context to answer the user's question. If the answer is not found in the context, state that you cannot find the information in the provided documents.

        Context:
        ---
        {context_str}
        ---
        """

        # Map user-friendly model names to API model identifiers
        model_map = {
            "Llama 3": "meta-llama/llama-3-8b-instruct",
            "Gemini Pro": "google/gemini-pro"
        }

        model_identifier = model_map.get(model_name)
        if not model_identifier:
            return "Sorry, that model is not implemented. Please select an available model."

        try:
            # Step 3: Generate the response from the language model
            response = self.client.chat.completions.create(
                model=model_identifier,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ]
            )
            return response.choices[0].message.content

        except Exception as e:
            return f"Sorry, an error occurred while connecting to the AI model: {e}"