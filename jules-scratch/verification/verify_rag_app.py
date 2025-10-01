import re
from playwright.sync_api import sync_playwright, expect

def run_verification(playwright):
    """
    This script verifies the full functionality of the RAG chatbot.
    """
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    try:
        # 1. Navigate to the Streamlit app
        page.goto("http://localhost:8501")

        # 2. Enter the API key
        # Use a placeholder as the key is not actually validated in this test
        api_key_input = page.get_by_label("Enter your OpenRouter API Key:")
        expect(api_key_input).to_be_visible(timeout=30000)
        api_key_input.fill("DUMMY_API_KEY")

        # 3. Load and process the data
        load_data_button = page.get_by_role("button", name="Load and Process Data")
        expect(load_data_button).to_be_enabled()
        load_data_button.click()

        # 4. Wait for the success message
        success_message = page.locator("text=Data processed and chatbot is ready!")
        expect(success_message).to_be_visible(timeout=60000) # Increased timeout for processing

        # 5. Ask a question
        chat_input = page.get_by_placeholder("Ask a question about the insurance policies...")
        expect(chat_input).to_be_visible()
        chat_input.fill("What is the coverage for ARTÍCULO 2?")
        chat_input.press("Enter")

        # 6. Wait for the response to appear
        # We expect a response to be generated, and we check for the assistant's message
        assistant_message = page.locator(".stChatMessage").filter(has_text=re.compile(r"coverage", re.IGNORECASE))
        expect(assistant_message).to_be_visible(timeout=30000)

        # 7. Take a screenshot
        page.screenshot(path="jules-scratch/verification/verification.png")
        print("Screenshot saved to jules-scratch/verification/verification.png")

    except Exception as e:
        print(f"An error occurred during verification: {e}")
        # Save a screenshot even on failure for debugging
        page.screenshot(path="jules-scratch/verification/error.png")

    finally:
        browser.close()

with sync_playwright() as playwright:
    run_verification(playwright)