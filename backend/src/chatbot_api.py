from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import tempfile
import uuid
try:
    from werkzeug.utils import secure_filename
except ImportError:
    # Fallback if werkzeug is not available
    def secure_filename(filename):
        return filename.replace('/', '_').replace('\\', '_')

from insurance_chatbot import InsuranceChatbot
from hybrid_insurance_chatbot import HybridInsuranceChatbot
from data_ingestion import extract_text_from_pdf, extract_articles_from_text
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for web frontend

# Configure file upload settings
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
app.config['UPLOAD_FOLDER'] = tempfile.gettempdir()

# Initialize chatbots globally
chatbot = None
hybrid_chatbot = None

def initialize_chatbots():
    """Initialize both standard and hybrid chatbot instances."""
    global chatbot, hybrid_chatbot
    
    # Initialize standard chatbot
    try:
        chatbot = InsuranceChatbot()
        print("✅ Standard chatbot initialized successfully")
    except Exception as e:
        print(f"❌ Failed to initialize standard chatbot: {e}")
        chatbot = None
    
    # Initialize hybrid chatbot
    try:
        hybrid_chatbot = HybridInsuranceChatbot()
        print("✅ Hybrid chatbot initialized successfully")
    except Exception as e:
        print(f"⚠️ Failed to initialize hybrid chatbot: {e}")
        print("   Falling back to standard chatbot only")
        hybrid_chatbot = None
    
    return chatbot is not None or hybrid_chatbot is not None

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        "status": "healthy",
        "chatbot_ready": chatbot is not None,
        "hybrid_chatbot_ready": hybrid_chatbot is not None,
        "chatbot_type": "hybrid" if hybrid_chatbot is not None else "standard" if chatbot is not None else "none"
    })

@app.route('/chat', methods=['POST'])
def chat_endpoint():
    """Main chat endpoint with hybrid search support."""
    try:
        # Prefer hybrid chatbot if available, fall back to standard
        active_chatbot = hybrid_chatbot if hybrid_chatbot is not None else chatbot
        
        if not active_chatbot:
            return jsonify({
                "error": "No chatbot available"
            }), 500
        
        data = request.get_json()
        
        if not data or 'message' not in data:
            return jsonify({
                "error": "Missing 'message' field in request"
            }), 400
        
        user_message = data['message'].strip()
        
        if not user_message:
            return jsonify({
                "error": "Message cannot be empty"
            }), 400
        
        # Get optional parameters
        verbose = data.get('verbose', False)
        force_web_search = data.get('force_web_search', False)
        
        # Get response from chatbot
        if hybrid_chatbot is not None:
            # Use hybrid chatbot with web search capability
            result = hybrid_chatbot.chat(
                user_message, 
                force_web_search=force_web_search,
                verbose=verbose
            )
            
            response = {
                "question": result["question"],
                "answer": result["answer"],
                "sources_used": result["sources_used"],
                "local_sources": result["local_sources"],
                "web_sources": result["web_sources"],
                "search_strategy": result["search_strategy"],
                "used_web_search": result["used_web_search"],
                "chatbot_type": "hybrid",
                "status": "success"
            }
        else:
            # Fall back to standard chatbot
            result = chatbot.chat(user_message, verbose=verbose)
            
            response = {
                "question": result["question"],
                "answer": result["answer"],
                "sources_used": result["sources_used"],
                "local_sources": result["sources_used"],
                "web_sources": 0,
                "search_strategy": "local_only",
                "used_web_search": False,
                "chatbot_type": "standard",
                "status": "success"
            }
        
        if verbose and hybrid_chatbot is not None:
            response["search_results"] = result.get("search_results", [])
            response["search_metadata"] = result.get("search_metadata", {})
        elif verbose:
            response["context_docs"] = result.get("context_docs", [])
        
        return jsonify(response)
        
    except Exception as e:
        return jsonify({
            "error": f"Error processing request: {str(e)}",
            "status": "error"
        }), 500

@app.route('/search', methods=['POST'])
def search_endpoint():
    """Direct search endpoint supporting both local and hybrid search."""
    try:
        # Prefer hybrid chatbot if available, fall back to standard
        active_chatbot = hybrid_chatbot if hybrid_chatbot is not None else chatbot
        
        if not active_chatbot:
            return jsonify({
                "error": "No chatbot available"
            }), 500
        
        data = request.get_json()
        
        if not data or 'query' not in data:
            return jsonify({
                "error": "Missing 'query' field in request"
            }), 400
        
        query = data['query'].strip()
        num_results = data.get('num_results', 5)
        force_web_search = data.get('force_web_search', False)
        
        if not query:
            return jsonify({
                "error": "Query cannot be empty"
            }), 400
        
        if hybrid_chatbot is not None:
            # Use hybrid search
            search_results, search_metadata = hybrid_chatbot.get_relevant_context(
                query, 
                force_web_search=force_web_search
            )
            
            return jsonify({
                "query": query,
                "results": search_results,
                "num_results": len(search_results),
                "search_metadata": search_metadata,
                "search_type": "hybrid",
                "status": "success"
            })
        else:
            # Fall back to standard ChromaDB search
            results = chatbot.get_relevant_context(query, num_docs=num_results)
            
            return jsonify({
                "query": query,
                "results": results,
                "num_results": len(results),
                "search_type": "local_only",
                "status": "success"
            })
        
    except Exception as e:
        return jsonify({
            "error": f"Error processing search: {str(e)}",
            "status": "error"
        }), 500

@app.route('/stats', methods=['GET'])
def stats_endpoint():
    """Get database statistics."""
    try:
        # Prefer hybrid chatbot if available, fall back to standard
        active_chatbot = hybrid_chatbot if hybrid_chatbot is not None else chatbot
        
        if not active_chatbot:
            return jsonify({
                "error": "No chatbot available"
            }), 500
        
        if hybrid_chatbot is not None:
            # Get stats from hybrid search engine
            stats = hybrid_chatbot.search_engine.rag_core.get_collection_stats()
            stats["hybrid_search_available"] = True
            stats["web_search_available"] = hybrid_chatbot.search_engine.brave_client is not None
        else:
            # Get stats from standard chatbot
            stats = chatbot.rag_core.get_collection_stats()
            stats["hybrid_search_available"] = False
            stats["web_search_available"] = False
        
        return jsonify({
            "stats": stats,
            "chatbot_type": "hybrid" if hybrid_chatbot is not None else "standard",
            "status": "success"
        })
        
    except Exception as e:
        return jsonify({
            "error": f"Error getting stats: {str(e)}",
            "status": "error"
        }), 500

@app.route('/add_document', methods=['POST'])
def add_document():
    """
    Add a new document to the ChromaDB collection.
    Supports both PDF file upload and direct text input.
    """
    try:
        global chatbot, hybrid_chatbot
        
        print("🔍 Add document request received")
        
        if chatbot is None and hybrid_chatbot is None:
            print("❌ No chatbot available")
            return jsonify({
                "error": "No chatbot available",
                "status": "error"
            }), 500
        
        # Get the ChromaDB collection (use hybrid if available, otherwise standard)
        if hybrid_chatbot is not None:
            rag_core = hybrid_chatbot.search_engine.rag_core
            print("✅ Using hybrid chatbot RAG core")
        else:
            rag_core = chatbot.rag_core
            print("✅ Using standard chatbot RAG core")
        
        collection = rag_core.collection
        
        # Initialize embedding model (same as used in ChromaDBBuilder)
        print("🔄 Initializing embedding model...")
        try:
            embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
            print("✅ Embedding model loaded")
        except Exception as e:
            print(f"❌ Embedding model error: {e}")
            return jsonify({
                "error": f"Failed to load embedding model: {str(e)}",
                "status": "error"
            }), 500
        
        documents = []
        metadatas = []
        ids = []
        
        # Check if it's a file upload
        if 'file' in request.files:
            print("📄 Processing file upload")
            file = request.files['file']
            if file.filename == '':
                return jsonify({
                    "error": "No file selected",
                    "status": "error"
                }), 400
            
            if file and file.filename.lower().endswith('.pdf'):
                print(f"📄 Processing PDF: {file.filename}")
                # Save uploaded file temporarily
                filename = secure_filename(file.filename)
                with tempfile.NamedTemporaryFile(suffix='.pdf', delete=False) as temp_file:
                    try:
                        file.save(temp_file.name)
                        print(f"💾 Saved temp file: {temp_file.name}")
                        
                        # Extract text from PDF
                        text = extract_text_from_pdf(temp_file.name)
                        print(f"📝 Extracted {len(text)} characters from PDF")
                        
                        # Clean up temp file
                        os.unlink(temp_file.name)
                        print("🗑️ Cleaned up temp file")
                    except Exception as e:
                        print(f"❌ PDF processing error: {e}")
                        # Try to clean up temp file even if there was an error
                        try:
                            os.unlink(temp_file.name)
                        except:
                            pass
                        return jsonify({
                            "error": f"Failed to process PDF: {str(e)}",
                            "status": "error"
                        }), 500
                
                if not text:
                    return jsonify({
                        "error": "Could not extract text from PDF",
                        "status": "error"
                    }), 400
                
                # Extract articles from text
                try:
                    articles = extract_articles_from_text(text, filename)
                    print(f"📖 Extracted {len(articles)} articles")
                except Exception as e:
                    print(f"❌ Article extraction error: {e}")
                    return jsonify({
                        "error": f"Failed to extract articles: {str(e)}",
                        "status": "error"
                    }), 500
                
                if not articles:
                    return jsonify({
                        "error": "No articles found in PDF",
                        "status": "error"
                    }), 400
                
                # Process each article
                for article in articles:
                    doc_id = f"article_{filename}_{article['article_number']}_{str(uuid.uuid4())[:8]}"
                    document_text = f"Article {article['article_number']}: {article['article_title']}\n\n{article['article_content']}"
                    
                    documents.append(document_text)
                    metadatas.append({
                        "source": "pdf_upload",
                        "document_type": "policy_article",
                        "file_name": filename,
                        "article_number": str(article['article_number']),
                        "article_title": article['article_title']
                    })
                    ids.append(doc_id)
        
        # Check if it's direct text input
        elif request.is_json:
            print("📝 Processing JSON text input")
            try:
                data = request.get_json()
                print(f"📄 JSON data keys: {data.keys() if data else 'None'}")
            except Exception as e:
                print(f"❌ JSON parsing error: {e}")
                return jsonify({
                    "error": f"Invalid JSON data: {str(e)}",
                    "status": "error"
                }), 400
            
            if not data or 'text' not in data:
                return jsonify({
                    "error": "Missing 'text' field in JSON data",
                    "status": "error"
                }), 400
            
            text = data['text']
            title = data.get('title', 'Untitled Document')
            doc_type = data.get('document_type', 'general_document')
            source = data.get('source', 'manual_input')
            
            print(f"📝 Text document: title='{title}', type='{doc_type}', length={len(text)}")
            
            doc_id = f"doc_{str(uuid.uuid4())}"
            
            documents.append(text)
            metadatas.append({
                "source": source,
                "document_type": doc_type,
                "title": title,
                "file_name": f"{title}.txt"
            })
            ids.append(doc_id)
        
        else:
            print("❌ No valid input found")
            return jsonify({
                "error": "No file or JSON data provided",
                "status": "error"
            }), 400
        
        if not documents:
            return jsonify({
                "error": "No documents to add",
                "status": "error"
            }), 400
        
        # Generate embeddings
        print(f"🔄 Generating embeddings for {len(documents)} documents...")
        try:
            embeddings = embedding_model.encode(documents).tolist()
            print(f"✅ Generated {len(embeddings)} embeddings")
        except Exception as e:
            print(f"❌ Embedding generation error: {e}")
            return jsonify({
                "error": f"Failed to generate embeddings: {str(e)}",
                "status": "error"
            }), 500
        
        # Add to ChromaDB collection
        try:
            print("💾 Adding documents to ChromaDB...")
            collection.add(
                documents=documents,
                metadatas=metadatas,
                ids=ids,
                embeddings=embeddings
            )
            print("✅ Documents added to ChromaDB successfully")
        except Exception as e:
            print(f"❌ ChromaDB add error: {e}")
            return jsonify({
                "error": f"Failed to add documents to database: {str(e)}",
                "status": "error"
            }), 500
        
        # Get updated stats
        try:
            new_stats = rag_core.get_collection_stats()
            print(f"📊 Updated stats: {new_stats['total_documents']} total documents")
        except Exception as e:
            print(f"⚠️ Stats error (non-critical): {e}")
            new_stats = {"total_documents": "unknown"}
        
        print(f"🎉 Successfully added {len(documents)} documents")
        return jsonify({
            "message": f"Successfully added {len(documents)} documents to the knowledge base",
            "documents_added": len(documents),
            "new_total_documents": new_stats["total_documents"],
            "document_ids": ids,
            "status": "success"
        })
        
    except Exception as e:
        print(f"❌ Unexpected error in add_document: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            "error": f"Error adding document: {str(e)}",
            "status": "error"
        }), 500

@app.route('/list_documents', methods=['GET'])
def list_documents():
    """
    List all documents in the ChromaDB collection with pagination.
    """
    try:
        global chatbot, hybrid_chatbot
        
        if chatbot is None and hybrid_chatbot is None:
            return jsonify({
                "error": "No chatbot available",
                "status": "error"
            }), 500
        
        # Get the ChromaDB collection
        if hybrid_chatbot is not None:
            rag_core = hybrid_chatbot.search_engine.rag_core
        else:
            rag_core = chatbot.rag_core
        
        collection = rag_core.collection
        
        # Get pagination parameters
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)  # Max 100 per page
        
        # Calculate offset
        offset = (page - 1) * per_page
        
        # Get documents with pagination
        results = collection.get(
            limit=per_page,
            offset=offset,
            include=["documents", "metadatas"]
        )
        
        # Get total count
        total_docs = collection.count()
        
        # Format results
        documents = []
        for i, doc in enumerate(results["documents"]):
            metadata = results["metadatas"][i] if i < len(results["metadatas"]) else {}
            documents.append({
                "id": results["ids"][i],
                "preview": doc[:200] + "..." if len(doc) > 200 else doc,
                "metadata": metadata,
                "length": len(doc)
            })
        
        return jsonify({
            "documents": documents,
            "pagination": {
                "page": page,
                "per_page": per_page,
                "total_documents": total_docs,
                "total_pages": (total_docs + per_page - 1) // per_page,
                "has_next": offset + per_page < total_docs,
                "has_prev": page > 1
            },
            "status": "success"
        })
        
    except Exception as e:
        return jsonify({
            "error": f"Error listing documents: {str(e)}",
            "status": "error"
        }), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        "error": "Endpoint not found",
        "status": "error"
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        "error": "Internal server error",
        "status": "error"
    }), 500

if __name__ == '__main__':
    print("🚀 Starting Enhanced Insurance Chatbot API with Hybrid Search...")
    
    # Initialize chatbots
    if initialize_chatbots():
        if hybrid_chatbot is not None:
            print("🌐 Hybrid search enabled (ChromaDB + Brave Search)")
        elif chatbot is not None:
            print("� Standard search only (ChromaDB)")
        
        print("�🌐 Starting Flask server...")
        app.run(host='0.0.0.0', port=5000, debug=True)
    else:
        print("❌ Failed to start - no chatbot available")