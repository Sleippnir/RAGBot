# frontend/app.py

import streamlit as st
import sys
import os
import time
import base64

# --- CÓDIGO EXISTENTE DE PAGE_CONFIG ---
# Asegúrate de que st.set_page_config esté al principio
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
# ----------------------------------------

# --- CÓDIGO PARA MOSTRAR EL LOGO Y EL TÍTULO ALINEADOS ---
# Define la ruta de la imagen para el título
title_image_path = os.path.join('frontend', 'assets', 'anioneai.png')

# Verificamos si la imagen existe
if not os.path.exists(title_image_path):
    st.error(f"Error: Image not found at {title_image_path}. Please check the path and filename.")
    st.stop()

# Codifica la imagen en Base64 una sola vez
encoded_logo_for_title = base64.b64encode(open(title_image_path, "rb").read()).decode()

st.markdown(f"""
    <style>
        .stApp {{
            background-color: #F8F9FA;
        }}
        .centered-flex-container {{
            display: flex;
            justify-content: center;  /* Centra el contenedor principal */
            width: 100%;
        }}
        .title-container {{
            display: flex;
            align-items: center; /* Alinea verticalmente el logo y el texto */
            gap: 15px;
            margin-bottom: 30px;
        }}
        .title-logo {{
            width: 60px;
            height: auto;
        }}
        .main-title {{
            font-size: 2.5em;
            color: #FAFAFA;
            margin: 0;
            padding: 0;
        }}
    </style>
    <div class="centered-flex-container">
        <div class="title-container">
            <img src="data:image/png;base64,{encoded_logo_for_title}" class="title-logo">
            <h1 class="main-title">Insurance Chatbot</h1>
        </div>
    </div>
""", unsafe_allow_html=True)
# -------------------------------------------------------------

# Add the backend path to Python's PATH
backend_path = os.path.join(os.path.dirname(__file__), '..', 'backend')
if backend_path not in sys.path:
    sys.path.append(backend_path)

from chatbot_logic import get_chatbot_response

# Create the sidebar
with st.sidebar:
    st.header("⚙️ **Settings**")
    
    st.write("---")
    
    # Dropdown for model selection
    model_name = st.selectbox(
        "💻 **Choose your model:**",
        ("GPT-4", "Llama 3", "Gemini Pro"),
        help="Select the AI model for the chatbot."
    )


    st.write("---")
    st.info("💡 *To configure your API key, visit the backend settings.*")

# st.title("👨‍💼 Insurance Chatbot") # ELIMINA o COMENTA esta línea para evitar conflictos

if "messages" not in st.session_state:
    st.session_state.messages = []

for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

if prompt := st.chat_input("How can I help you today?"):
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)

    with st.chat_message("assistant", avatar="✨"):
        message_placeholder = st.empty()
        full_response = ""

        chatbot_response = get_chatbot_response(prompt, model_name, temperature)

        for chunk in chatbot_response.split():
            full_response += chunk + " "
            time.sleep(0.05)
            message_placeholder.markdown(full_response + "▌")
        message_placeholder.markdown(full_response)
    
    st.session_state.messages.append({"role": "assistant", "content": full_response})