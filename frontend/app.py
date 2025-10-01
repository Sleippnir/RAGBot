import streamlit as st
import sys
import os
import time
import base64
import pandas as pd

# --- Page Configuration ---
# Set the page configuration as the first Streamlit command
favicon_path = os.path.join('frontend', 'assets', 'anioneai.png')
st.set_page_config(
    page_title="AnyoneAI Insurance Chatbot",
    page_icon=favicon_path,
    layout="wide",
    initial_sidebar_state="expanded",
    menu_items={
        'About': "This is an AI-powered Insurance Chatbot by AnyoneAI."
    }
)

# --- Add Backend to Python's PATH ---
# This allows importing modules from the backend directory
backend_path = os.path.join(os.path.dirname(__file__), '..', 'backend', 'src')
if backend_path not in sys.path:
    sys.path.append(backend_path)

# --- Import Backend Modules ---
# These are the core components of our RAG application
try:
    from data_ingestion import process_pdfs_from_directory
    from rag_core import RAGCore
    from chatbot import Chatbot
except ImportError as e:
    st.error(f"Error importing backend modules: {e}. Please ensure the backend is correctly structured.")
    st.stop()

# --- UI: Title and Logo ---
# Display the title and logo using a custom layout
title_image_path = os.path.join('frontend', 'assets', 'anioneai.png')
if os.path.exists(title_image_path):
    encoded_logo = base64.b64encode(open(title_image_path, "rb").read()).decode()
    st.markdown(f"""
        <style>
            .title-container {{
                display: flex;
                align-items: center;
                gap: 15px;
                margin-bottom: 30px;
            }}
            .title-logo {{ width: 60px; height: auto; }}
            .main-title {{ font-size: 2.5em; color: #333; }}
        </style>
        <div class="title-container">
            <img src="data:image/png;base64,{encoded_logo}" class="title-logo">
            <h1 class="main-title">Insurance RAG Chatbot</h1>
        </div>
    """, unsafe_allow_html=True)
else:
    st.title("Insurance RAG Chatbot")

# --- Sidebar for Configuration ---
with st.sidebar:
    st.header("⚙️ Settings")
    st.write("---")
    
    # API Key Input
    api_key = st.text_input("Enter your OpenRouter API Key:", type="password", help="Required to connect to the language models.")

    # Model Selection
    model_name = st.selectbox(
        "💻 Choose your model:",
        ("Llama 3", "Gemini Pro"),
        help="Select the AI model for the chatbot."
    )

    st.write("---")

    # Data Loading Section
    st.header("📂 Data Pipeline")
    pdf_directory = st.text_input("PDFs Directory Path:", value="data/queplan_insurance/", help="Path to the folder with insurance policy PDFs.")

    if st.button("Load and Process Data"):
        if not api_key:
            st.warning("Please enter your API key before loading data.")
        elif not os.path.isdir(pdf_directory):
            st.error(f"The directory '{pdf_directory}' does not exist. Please check the path.")
        else:
            with st.spinner("Processing PDFs and building vector store..."):
                try:
                    # 1. Process PDFs to get a DataFrame
                    articles_df = process_pdfs_from_directory(pdf_directory)

                    if not articles_df.empty:
                        # 2. Build the RAG core with the data
                        rag_core = RAGCore(articles_df)

                        # 3. Initialize the chatbot
                        st.session_state.chatbot = Chatbot(api_key=api_key, rag_core=rag_core)
                        st.success("Data processed and chatbot is ready!")
                    else:
                        st.error("No articles could be extracted from the PDFs. The chatbot could not be initialized.")

                except Exception as e:
                    st.error(f"An error occurred during data processing: {e}")

# --- Chat Interface ---
# Initialize chat history if it doesn't exist
if "messages" not in st.session_state:
    st.session_state.messages = []

# Display previous messages
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

# Handle new user input
if prompt := st.chat_input("Ask a question about the insurance policies..."):
    # Add user message to history and display it
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)

    # Check if the chatbot is ready
    if "chatbot" not in st.session_state:
        st.warning("Please load the data and initialize the chatbot using the sidebar before asking questions.")
    else:
        # Generate and display the assistant's response
        with st.chat_message("assistant", avatar="✨"):
            message_placeholder = st.empty()
            full_response = ""

            # Get the response from the new RAG-powered chatbot
            chatbot_response = st.session_state.chatbot.generate_response(prompt, model_name)

            # Stream the response for a better user experience
            for chunk in chatbot_response.split():
                full_response += chunk + " "
                time.sleep(0.05)
                message_placeholder.markdown(full_response + "▌")
            message_placeholder.markdown(full_response)

        # Add assistant response to chat history
        st.session_state.messages.append({"role": "assistant", "content": full_response})