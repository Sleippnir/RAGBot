import os
import re
import pandas as pd
import fitz  # PyMuPDF
from typing import List, Dict, Tuple

def extract_text_from_pdf(pdf_path: str) -> str:
    """
    Extracts all text from a PDF file using PyMuPDF.

    Args:
        pdf_path: Path to the PDF file.

    Returns:
        A string with the full content of the PDF.
    """
    try:
        doc = fitz.open(pdf_path)
        text = ""
        for page in doc:
            text += page.get_text()
        doc.close()
        return text
    except Exception as e:
        print(f"Error reading file {pdf_path}: {e}")
        return ""

def extract_articles_from_text(text: str, filename: str) -> List[Dict[str, str]]:
    """
    Extracts numbered articles from the text of a policy document.

    Args:
        text: The text content of the policy.
        filename: The name of the source file, for reference.

    Returns:
        A list of dictionaries, where each dictionary represents a structured article.
    """
    # Normalize text for better article detection
    text = re.sub(r'(\d+°)\s*:', r'\1:', text)
    text = text.replace("ARTICULO", "ARTÍCULO")

    # Regex to find articles, starting with "ARTÍCULO X" and ending at the next article or end of text
    matches = list(re.finditer(r'ARTÍCULO\s*(\d+)°?\.?\W*\s*([\s\S]*?)(?=ARTÍCULO\s*\d+°?\.?\W*|\Z)', text, re.MULTILINE))

    articles = []
    for match in matches:
        article_number = match.group(1).strip()
        content_after_number = match.group(2).strip()

        # Extract the title of the article (usually the first line)
        title_match = re.search(r'^\s*([^\n\r]+)', content_after_number)
        article_title = title_match.group(1).strip().replace(".-", "").replace(":", "") if title_match else ""

        # The rest is the content
        article_content = content_after_number[len(article_title):].strip()

        articles.append({
            'file_name': os.path.basename(filename),
            'article_number': article_number,
            'article_title': article_title,
            'article_content': article_content.replace('\n', ' ')
        })

    return articles

def process_pdfs_from_directory(pdf_directory: str) -> pd.DataFrame:
    """
    Processes all PDF files in a given directory, extracts articles, and returns a DataFrame.

    Args:
        pdf_directory: The path to the directory containing PDF files.

    Returns:
        A pandas DataFrame with the structured data of all extracted articles.
    """
    if not os.path.isdir(pdf_directory):
        print(f"Error: The directory '{pdf_directory}' was not found.")
        return pd.DataFrame()

    all_articles_data = []

    for filename in os.listdir(pdf_directory):
        if filename.lower().endswith(".pdf"):
            pdf_path = os.path.join(pdf_directory, filename)
            print(f"Processing file: {filename}")

            text_content = extract_text_from_pdf(pdf_path)

            if text_content:
                articles = extract_articles_from_text(text_content, filename)
                if articles:
                    all_articles_data.extend(articles)
                    print(f" -> Extracted {len(articles)} articles from {filename}")

    if all_articles_data:
        df = pd.DataFrame(all_articles_data)
        return df
    else:
        print("No articles were extracted from the provided PDF files.")
        return pd.DataFrame()