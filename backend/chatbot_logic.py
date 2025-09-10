import openai
import streamlit as st
import time
import os

def get_chatbot_response(user_prompt, model_name):
    """
    Function that uses the OpenRouter API to generate a chatbot response.
    """
    try:
        # Load API key and set the API base URL for OpenRouter
        # Use `st.secrets` to securely access the API key
        client = openai.OpenAI(
            api_key = st.secrets["OPENROUTER_API_KEY"],
            base_url = "https://openrouter.ai/api/v1"
        )

        # Configure the generative model based on the selected model name
        if model_name == "Llama 3":
            # OpenRouter's Llama model
            model = "meta-llama/llama-3-8b-instruct"
        elif model_name == "Gemini Pro":
            # OpenRouter's Gemini Pro model
            model = "google/gemini-pro"
        else:
            return "Lo siento, ese modelo aún no está implementado. Por favor, selecciona un modelo disponible."

        # Generate content using the ChatCompletion endpoint
        # Send the prompt and generate a response
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": user_prompt}]
        )

        return response.choices[0].message.content

    except Exception as e:
        return f"Lo siento, ocurrió un error al conectar con el modelo de IA: {e}"
