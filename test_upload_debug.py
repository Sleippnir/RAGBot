import sys
sys.path.append('c:/Projects/GitHub/proyectoFinal_InsuranceChatBot/backend/src')

try:
    from data_ingestion import extract_articles_from_text
    print("✅ extract_articles_from_text imported successfully")
except ImportError as e:
    print(f"❌ Import error: {e}")

try:
    from sentence_transformers import SentenceTransformer
    print("✅ SentenceTransformer imported successfully")
except ImportError as e:
    print(f"❌ SentenceTransformer import error: {e}")

try:
    import tempfile
    import uuid
    from werkzeug.utils import secure_filename
    print("✅ All other imports successful")
except ImportError as e:
    print(f"❌ Other import error: {e}")

# Test the function
try:
    test_text = "This is a test document with some content."
    articles = extract_articles_from_text(test_text, "test.pdf")
    print(f"✅ Function works, returned {len(articles)} articles")
    print(f"Sample: {articles[0] if articles else 'No articles'}")
except Exception as e:
    print(f"❌ Function error: {e}")