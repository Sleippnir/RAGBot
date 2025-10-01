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

def chunk_document_semantically(text: str, filename: str, chunk_size: int = 1000) -> List[Dict[str, str]]:
    """
    Creates semantic chunks from document text instead of using brittle regex patterns.
    This approach is more reliable and often better for RAG systems.

    Args:
        text: The text content of the document.
        filename: The name of the source file, for reference.
        chunk_size: Target size for semantic chunks.

    Returns:
        A list of dictionaries, where each dictionary represents a structured chunk.
    """
    # Clean up the text
    text = re.sub(r'\s+', ' ', text.strip())
    
    if not text:
        return []
    
    chunks = []
    
    # Strategy 1: Try to split on clear article boundaries if they exist
    article_pattern = r'(?i)(?:artículo|articulo|article)\s*(?:n°?\s*)?\d+'
    article_splits = re.split(article_pattern, text)
    
    if len(article_splits) > 3:  # Multiple articles found
        article_numbers = re.findall(r'(?i)(?:artículo|articulo|article)\s*(?:n°?\s*)?(\d+)', text)
        
        for i, chunk in enumerate(article_splits[1:]):  # Skip first empty split
            chunk = chunk.strip()
            if not chunk:
                continue
                
            # Get article number if available
            article_num = article_numbers[i] if i < len(article_numbers) else str(i + 1)
            
            # Extract title (first reasonable sentence/line)
            title_match = re.match(r'^[^\.\n]{1,100}', chunk)
            title = title_match.group(0).strip() if title_match else f"Section {article_num}"
            
            # Clean up title
            title = re.sub(r'^[:\.\-\s]+', '', title)
            if not title:
                title = f"Article {article_num}"
            
            chunks.append({
                'file_name': os.path.basename(filename),
                'article_number': article_num,
                'article_title': title,
                'article_content': chunk,
                'chunk_type': 'article'
            })
    
    # Strategy 2: If no clear articles, create semantic chunks by content
    if not chunks or len(chunks) < 2:
        chunks = []  # Reset if we didn't find good articles
        
        # Split into reasonable sized chunks on paragraph boundaries
        paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]
        
        if not paragraphs:  # If no double newlines, split on single newlines
            paragraphs = [p.strip() for p in text.split('\n') if p.strip()]
        
        if not paragraphs:  # If still no splits, use the whole text
            paragraphs = [text]
        
        current_chunk = ""
        chunk_num = 1
        
        for para in paragraphs:
            # If adding this paragraph would make chunk too big, save current chunk
            if len(current_chunk) + len(para) > chunk_size and current_chunk:
                # Extract a meaningful title
                title_match = re.match(r'^[^\.\n]{1,100}', current_chunk.strip())
                title = title_match.group(0).strip() if title_match else f"Section {chunk_num}"
                
                # Clean up title
                title = re.sub(r'^[:\.\-\s]+', '', title)
                if not title:
                    title = f"Section {chunk_num}"
                
                chunks.append({
                    'file_name': os.path.basename(filename),
                    'article_number': str(chunk_num),
                    'article_title': title,
                    'article_content': current_chunk.strip(),
                    'chunk_type': 'semantic_chunk'
                })
                
                current_chunk = para
                chunk_num += 1
            else:
                current_chunk += " " + para if current_chunk else para
        
        # Don't forget the last chunk
        if current_chunk.strip():
            title_match = re.match(r'^[^\.\n]{1,100}', current_chunk.strip())
            title = title_match.group(0).strip() if title_match else f"Section {chunk_num}"
            
            # Clean up title
            title = re.sub(r'^[:\.\-\s]+', '', title)
            if not title:
                title = f"Section {chunk_num}"
            
            chunks.append({
                'file_name': os.path.basename(filename),
                'article_number': str(chunk_num),
                'article_title': title,
                'article_content': current_chunk.strip(),
                'chunk_type': 'semantic_chunk'
            })
    
    return chunks

def extract_articles_from_text(text: str, filename: str) -> List[Dict[str, str]]:
    """
    Wrapper function to maintain compatibility with existing code.
    Now uses semantic chunking instead of regex-based article extraction.
    """
    return chunk_document_semantically(text, filename)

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