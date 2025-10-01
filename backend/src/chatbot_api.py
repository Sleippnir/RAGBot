from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from insurance_chatbot import InsuranceChatbot
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for web frontend

# Initialize chatbot globally
chatbot = None

def initialize_chatbot():
    """Initialize the chatbot instance."""
    global chatbot
    try:
        chatbot = InsuranceChatbot()
        print("✅ Chatbot initialized successfully")
        return True
    except Exception as e:
        print(f"❌ Failed to initialize chatbot: {e}")
        return False

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        "status": "healthy",
        "chatbot_ready": chatbot is not None
    })

@app.route('/chat', methods=['POST'])
def chat_endpoint():
    """Main chat endpoint."""
    try:
        if not chatbot:
            return jsonify({
                "error": "Chatbot not initialized"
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
        
        # Get response from chatbot
        verbose = data.get('verbose', False)
        result = chatbot.chat(user_message, verbose=verbose)
        
        response = {
            "question": result["question"],
            "answer": result["answer"],
            "sources_used": result["sources_used"],
            "status": "success"
        }
        
        if verbose:
            response["context_docs"] = result.get("context_docs", [])
        
        return jsonify(response)
        
    except Exception as e:
        return jsonify({
            "error": f"Error processing request: {str(e)}",
            "status": "error"
        }), 500

@app.route('/search', methods=['POST'])
def search_endpoint():
    """Direct search endpoint (without LLM generation)."""
    try:
        if not chatbot:
            return jsonify({
                "error": "Chatbot not initialized"
            }), 500
        
        data = request.get_json()
        
        if not data or 'query' not in data:
            return jsonify({
                "error": "Missing 'query' field in request"
            }), 400
        
        query = data['query'].strip()
        num_results = data.get('num_results', 5)
        
        if not query:
            return jsonify({
                "error": "Query cannot be empty"
            }), 400
        
        # Get search results from ChromaDB
        results = chatbot.get_relevant_context(query, num_docs=num_results)
        
        return jsonify({
            "query": query,
            "results": results,
            "num_results": len(results),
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
        if not chatbot:
            return jsonify({
                "error": "Chatbot not initialized"
            }), 500
        
        stats = chatbot.rag_core.get_collection_stats()
        return jsonify({
            "stats": stats,
            "status": "success"
        })
        
    except Exception as e:
        return jsonify({
            "error": f"Error getting stats: {str(e)}",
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
    print("🚀 Starting Insurance Chatbot API...")
    
    # Initialize chatbot
    if initialize_chatbot():
        print("🌐 Starting Flask server...")
        app.run(host='0.0.0.0', port=5000, debug=True)
    else:
        print("❌ Failed to start - chatbot initialization failed")