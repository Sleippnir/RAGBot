# backend/chatbot_logic.py

def get_chatbot_response(user_prompt, model_name):
    """
    Function that simulates the chatbot's logic.
    This function will process the user's question
    and generate a response.
    """
    # Here would go your real business logic:
    # 1. Process the question (e.g., text cleaning)
    # 2. Consult your language model (OpenAI, Llama, etc.)
    # 3. Integrate with your insurance data (from the 'data' folder)
    # 4. Generate the final response

    # For now, we return a simulated response
    if "policy" in user_prompt.lower():
        return "To get information about your policy, please enter your customer number."
    elif "claim" in user_prompt.lower():
        return "You can start a claim online through our homepage."
    else:
        return "I'm sorry, I couldn't find information about that. Please try asking in a different way."
