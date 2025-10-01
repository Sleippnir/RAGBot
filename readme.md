# 🏥 AnyoneAI Insurance Chatbot

> **Advanced RAG-powered Insurance Assistant with Modern Modular Architecture**

A sophisticated insurance policy chatbot that combines **ChromaDB vector search**, **Google Gemini 2.0 Flash**, and **semantic document processing** to provide accurate, context-aware responses about insurance policies and coverage. Now featuring a fully refactored **modular backend architecture** with REST API endpoints.

![AnyoneAI Logo](frontend/assets/anioneai.png)

## ✨ Features

### 🤖 **AI-Powered Responses**
- **Google Gemini 2.0 Flash**: Latest AI model for fast, accurate responses
- **Hybrid Search**: ChromaDB vector search + Brave web search for comprehensive coverage
- **Semantic Chunking**: Content-boundary document splitting for comprehensive coverage
- **Multi-language**: Spanish-optimized for insurance documents
- **Smart Context**: Automatically chooses between local DB and web search based on query type

### 🌐 **Hybrid Search Capabilities**
- **Local Knowledge**: 692+ insurance documents with semantic search
- **Web Intelligence**: Real-time Brave Search API integration
- **Smart Routing**: Automatic detection of queries needing current information
- **Source Attribution**: Clear distinction between internal policies and web sources
- **Force Web Mode**: Option to manually trigger web search for any query

### 🎨 **Modern Web Interface**
- **3D Effects**: Beautiful animations and visual depth
- **AnyoneAI Branding**: Custom color scheme and design
- **Hybrid Indicators**: Visual feedback for search strategy used
- **Animated Loading**: Subtle typing dots instead of full-screen overlays
- **Real-time Chat**: Live conversation with chat history
- **Source Tracking**: Separate counters for local vs web sources

### 🏗️ **Enterprise-Ready Architecture**
- **Modular Backend**: Clean Flask Blueprint architecture with service layers
- **RESTful API**: Versioned endpoints with proper error handling
- **Pydantic Validation**: Type-safe request/response models
- **Service Layer Pattern**: Separation of concerns for maintainability
- **Persistent Vector Database**: ChromaDB with 692+ documents indexed
- **Secure API Management**: Environment variables for API keys

## 🚀 Complete Setup Guide

### Prerequisites
- **Python 3.8+** (recommended: 3.10 or 3.12)
- **Git** for cloning the repository
- **Google API Key** for Gemini 2.0 Flash ([Get one here](https://makersuite.google.com/app/apikey))
- **Brave Search API Key** for web search ([Get one here](https://api.search.brave.com/))
- **Optional**: OpenRouter API key as fallback

### Step 1: Clone and Navigate

```bash
# Clone the repository
git clone https://github.com/Sleippnir/proyectoFinal_InsuranceChatBot.git
cd proyectoFinal_InsuranceChatBot
```

### Step 2: Environment Configuration

Create a `.env` file in the project root directory:

```bash
# Create environment file
touch .env  # On Windows: type nul > .env
```

Add your API keys to the `.env` file:

```env
# Google API Key (Primary - for Gemini 2.0 Flash)
GOOGLE_API_KEY=your_google_api_key_here

# Brave Search API Key (for hybrid web search)
BRAVE_API_KEY=your_brave_api_key_here

# OpenRouter API Key (Optional fallback)
OPENROUTER_API_KEY=your_openrouter_key_here
```

**🔒 Security Note**: The `.env` file is already in `.gitignore` to prevent accidentally committing your API keys.

### Step 3: Install Dependencies

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies (recommended: use uv for faster installs)
pip install uv  # Optional: for faster package installation
pip install -r requirements.txt

# Alternative with uv (faster):
# uv pip install -r requirements.txt
```

**Required packages installed:**
- `google-generativeai` - Google Gemini integration
- `chromadb` - Vector database
- `sentence-transformers` - Text embeddings
- `flask` & `flask-cors` - REST API server
- `python-dotenv` - Environment variable management
- `PyMuPDF` - PDF processing
- `pandas` - Data manipulation
- `requests` - HTTP client for Brave Search API

### Step 4: Build the Knowledge Base

```bash
# Navigate to source directory
cd src

# Build ChromaDB from your insurance documents
python chroma_db_builder.py
```

**Expected output:**
```
Building complete ChromaDB database...
Processing PDFs from directory: ../data
Processing file: POL120190177.pdf
 -> Extracted 46 articles from POL120190177.pdf
...
Successfully stored documents in ChromaDB.

ChromaDB Collection Stats:
Total Documents: 692
Database Path: ../chroma_db
```

**What this does:**
- Processes all PDF files in `/data` directory
- Uses semantic chunking for optimal text segmentation
- Creates persistent ChromaDB with 692 total documents
- Generates embeddings using `all-MiniLM-L6-v2`
- Removes duplicate content automatically

### Step 5: Start the Backend API

```bash
# From backend/src directory
python main.py
```

**Expected output:**
```
🚀 Starting Enhanced Insurance Chatbot API with Hybrid Search...
🔍 Looking for ChromaDB at: C:\Projects\GitHub\proyectoFinal_InsuranceChatBot\backend\chroma_db
Connected to ChromaDB collection 'insurance_policies' with 692 documents.
✅ Connected to ChromaDB with 692 documents
✅ Standard chatbot initialized successfully
✅ Hybrid chatbot initialized successfully
🌐 Starting Flask server...
 * Running on http://127.0.0.1:5000
```

**API Endpoints available:**
- `POST /api/v1/chat` - Main chat endpoint with hybrid search
- `GET /api/v1/health` - System health check and capabilities
- `GET /api/v1/stats` - Database and usage statistics
- `POST /api/v1/documents/upload` - Upload new documents
- `GET /api/v1/documents` - List all documents
- `DELETE /api/v1/documents/{id}` - Delete specific document
- `POST /api/v1/search` - Direct document search

### Step 6: Start the Frontend Server

**Open a new terminal** and run:

```bash
# Navigate to frontend directory
cd frontend

# Start HTTP server for static files
python -m http.server 8080
```

**Expected output:**
```
Serving HTTP on :: port 8080 (http://[::]:8080/) ...
```

### Step 7: Open and Test

1. **Open your browser** and navigate to: **http://localhost:8080**
2. **Test the interface** with sample questions:
   - *"¿Qué tipos de seguros tienes?"*
   - *"¿Hay cobertura para COVID-19?"*
   - *"¿Qué coberturas tiene la póliza POL320190074?"*
   - *"¿Cuáles son los requisitos para hacer un reclamo?"*

### Step 8: Verify Everything Works

**Test the API directly** (optional):

```bash
# Test chat endpoint (new versioned API)
curl -X POST http://localhost:5000/api/v1/chat \
  -H "Content-Type: application/json; charset=utf-8" \
  -d '{"message": "¿Qué tipos de seguros tienes?"}'

# Check system health and capabilities
curl http://localhost:5000/api/v1/health

# Check database statistics
curl http://localhost:5000/api/v1/stats
```

**Expected response:**
```json
{
  "answer": "Basándome en la información disponible, ofrezco seguros de...",
  "chatbot_type": "hybrid",
  "local_sources": 10,
  "web_sources": 3,
  "sources_used": 13,
  "status": "success",
  "used_web_search": true
}
```
  "question": "¿Hay cobertura para COVID-19?",
  "answer": "Sí, hay cobertura para COVID-19 según la información...",
  "sources_used": 5,
  "status": "success"
}
```

## 🛠️ Development Setup

### For Development Mode

If you want to modify the code and see changes in real-time:

```bash
# Backend with auto-reload
cd backend/src
export FLASK_ENV=development  # On Windows: set FLASK_ENV=development
python main.py

# Frontend with live reload (optional)
cd frontend
npx live-server --port=8080  # If you have Node.js
# Or use Python's built-in server (no auto-reload)
python -m http.server 8080
```

### Project Structure Overview

```
proyectoFinal_InsuranceChatBot/
├── .env                       # 🔒 Your API keys (create this)
├── backend/
│   ├── src/
│   │   ├── main.py           # 🚀 Application entry point
│   │   ├── api/              # 🌐 Modern Flask API architecture
│   │   │   ├── app.py        # Flask application factory
│   │   │   ├── config.py     # Configuration management
│   │   │   ├── extensions.py # CORS and extensions
│   │   │   └── routes/       # RESTful API endpoints
│   │   │       ├── health.py # Health check endpoint
│   │   │       ├── chat.py   # Chat functionality
│   │   │       ├── search.py # Search endpoints
│   │   │       ├── stats.py  # Statistics endpoints
│   │   │       └── documents.py # Document management
│   │   ├── services/         # 🎯 Business logic layer
│   │   │   ├── chatbot_service.py # Chatbot orchestration
│   │   │   └── document_service.py # Document operations
│   │   ├── models/           # 📋 Pydantic models
│   │   │   ├── request_models.py # API request validation
│   │   │   └── response_models.py # API response formatting
│   │   ├── utils/            # 🛠️ Utility functions
│   │   └── [legacy files]    # � To be refactored
│   ├── chroma_db/            # 💾 Persistent vector database
│   └── requirements.txt      # 📦 Python dependencies
├── frontend/
│   ├── index.html            # 🎨 Main web interface
│   ├── styles.css            # ✨ 3D styling & animations
│   ├── script.js             # ⚡ Chat functionality
│   └── assets/anioneai.png   # 🏷️ AnyoneAI logo
└── data/                     # 📁 Insurance documents
    ├── POL*.pdf              # Insurance policy PDFs
    └── structure_data/       # CSV data files
```

## ⚡ Quick Start (One-Liner)

For experienced developers, here's the quick setup:

```bash
git clone https://github.com/Sleippnir/proyectoFinal_InsuranceChatBot.git && \
cd proyectoFinal_InsuranceChatBot && \
echo "GOOGLE_API_KEY=your_key_here" > .env && \
echo "BRAVE_API_KEY=your_brave_key_here" >> .env && \
cd backend && pip install -r requirements.txt && \
cd src && python chroma_db_builder.py && \
python main.py &
cd ../../frontend && python -m http.server 8080
```

**Remember to replace the API keys with your actual keys!**

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Web Frontend (Port 8080)                 │
│  • Modern HTML/CSS/JS interface                            │
│  • 3D animations & AnyoneAI branding                       │
│  • Real-time chat with typing indicators                   │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP REST API
┌─────────────────────▼───────────────────────────────────────┐
│             Flask API Server (Port 5000)                   │
│  • /api/v1/chat - Main chat endpoint                       │
│  • /api/v1/health - System health check                    │
│  • /api/v1/stats - Database statistics                     │
│  • /api/v1/documents/* - Document management               │
│  • Modern Blueprint architecture with service layers       │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│              Service Layer (Business Logic)                │
│  • ChatbotService - Orchestrates chatbot instances         │
│  • DocumentService - Handles document operations           │
│  • Pydantic models for request/response validation         │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│         Hybrid Insurance Chatbot Core                      │
│  • Standard Chatbot (ChromaDB only)                        │
│  • Hybrid Chatbot (ChromaDB + Brave Search)                │
│  • Google Gemini 2.0 Flash integration                     │
│  • Smart search strategy selection                         │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                ChromaDB Vector Database                     │
│  • 692+ documents with semantic embeddings                 │
│  • Sentence-transformers embeddings                        │
│  • Persistent storage with duplicate removal               │
│  • Optimized retrieval for 1000-char chunks                │
└─────────────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
proyectoFinal_InsuranceChatBot/
├── 🌐 frontend/                    # Modern web interface
│   ├── index.html                  # Main HTML file
│   ├── styles.css                  # 3D styling & animations  
│   ├── script.js                   # Chat functionality
│   └── assets/anioneai.png         # AnyoneAI logo
├── 🔧 backend/                     # Modular backend architecture
│   ├── src/
│   │   ├── main.py                 # Application entry point
│   │   ├── api/                    # Flask Blueprint architecture
│   │   │   ├── app.py              # Application factory
│   │   │   ├── config.py           # Configuration management
│   │   │   ├── extensions.py       # CORS and extensions
│   │   │   └── routes/             # API endpoints
│   │   │       ├── health.py       # Health check
│   │   │       ├── chat.py         # Chat functionality
│   │   │       ├── stats.py        # Statistics
│   │   │       └── documents.py    # Document management
│   │   ├── services/               # Business logic layer
│   │   │   ├── chatbot_service.py  # Chatbot orchestration
│   │   │   └── document_service.py # Document operations
│   │   ├── models/                 # Pydantic models
│   │   │   ├── request_models.py   # Request validation
│   │   │   └── response_models.py  # Response formatting
│   │   ├── utils/                  # Utility functions
│   │   └── [legacy files]          # To be refactored
│   ├── chroma_db/                  # Persistent vector DB
│   └── requirements.txt            # Python dependencies
├── 📄 data/                        # Insurance documents
│   ├── POL*.pdf                    # Policy PDF files
│   └── structure_data/             # CSV data
├── 🔒 .env                         # Environment variables
├── 📋 refactor backend.md          # Backend refactoring guide
├── 📋 frontend/refactor frontend.md # Frontend refactoring guide
└── 📖 readme.md                    # This file
```

## 🔧 Technical Details

### Database Performance
- **Documents Indexed**: 692 total (after duplicate removal)
- **Content Strategy**: 1000-character semantic chunking
- **Embedding Model**: `all-MiniLM-L6-v2` (384 dimensions)
- **Storage**: Persistent ChromaDB on disk
- **Retrieval**: Optimized for smaller chunks (10-15 documents per query)

### AI Model Configuration
- **Primary**: Google Gemini 2.0 Flash Experimental
- **Hybrid Search**: ChromaDB + Brave Search API
- **Temperature**: 0.1 (factual responses)
- **Max Output**: 1000 tokens
- **Context Window**: Up to 10 local + 3 web sources per query

### Modern Architecture Features
- **API Versioning**: `/api/v1/*` endpoints for future compatibility
- **Request Validation**: Pydantic models for type safety
- **Error Handling**: Centralized error management with user-friendly messages
- **Service Layer**: Clean separation between API routes and business logic
- **Blueprint Pattern**: Modular Flask architecture for scalability
- **CORS Configuration**: Proper headers for frontend communication

### Frontend Features
- **Real-time Chat**: Seamless user experience
- **3D Animations**: Perspective transforms and shadows
- **Loading States**: Animated typing dots
- **Statistics Tracking**: Questions, sources, response times
- **Chat History**: Local storage persistence
- **UTF-8 Support**: Proper handling of Spanish characters

## 🎯 Key Improvements Made

### ✅ **Complete Backend Refactoring**
- **From**: Monolithic 1212-line `chatbot_api.py`
- **To**: Modular Flask Blueprint architecture
- **Benefits**: Maintainable, scalable, testable code structure
- **Features**: Service layers, Pydantic models, proper error handling

### ✅ **Database Optimization**
- **Content**: Rebuilt ChromaDB with 692 documents
- **Deduplication**: Removed 24 duplicate documents
- **Chunking**: 1000-character semantic boundaries
- **Retrieval**: Optimized for smaller chunks (10-15 docs vs 3-5)

### ✅ **Frontend-Backend Integration**
- **API Versioning**: `/api/v1/*` endpoints
- **CORS Fixes**: Resolved preflight redirect issues
- **UTF-8 Support**: Proper Spanish character encoding
- **Error Handling**: User-friendly error messages

### ✅ **Enhanced Search Capabilities**
- **Hybrid Mode**: ChromaDB + Brave Search integration
- **Smart Routing**: Automatic search strategy selection
- **Web Fallback**: External sources when local knowledge insufficient
- **Source Attribution**: Clear distinction between local and web sources

### ✅ **Developer Experience**
- **Documentation**: Comprehensive refactoring guides
- **Testing**: API endpoint validation
- **Debugging**: Enhanced error logging and troubleshooting
- **Architecture**: Clean separation of concerns

## 🧪 Testing

Test the system with these sample questions:

```bash
# Basic insurance inquiry
curl -X POST http://localhost:5000/api/v1/chat \
  -H "Content-Type: application/json; charset=utf-8" \
  -d '{"message": "¿Qué tipos de seguros tienes?"}'

# COVID-19 Coverage
curl -X POST http://localhost:5000/api/v1/chat \
  -H "Content-Type: application/json; charset=utf-8" \
  -d '{"message": "¿Hay cobertura para COVID-19?"}'

# Policy Coverage
curl -X POST http://localhost:5000/api/v1/chat \
  -H "Content-Type: application/json; charset=utf-8" \
  -d '{"message": "¿Qué coberturas tiene la póliza POL320190074?"}'

# System Health Check
curl http://localhost:5000/api/v1/health

# Database Statistics  
curl http://localhost:5000/api/v1/stats
```

**Expected Response Format:**
```json
{
  "answer": "Detailed response based on insurance documents...",
  "chatbot_type": "hybrid",
  "local_sources": 10,
  "web_sources": 3,
  "sources_used": 13,
  "status": "success",
  "used_web_search": true,
  "search_strategy": "hybrid"
}
```

## 🌟 Future Enhancements

- [ ] **Complete Backend Refactoring**: Consolidate legacy components into service modules
- [ ] **Frontend Modularization**: Break 1400-line script.js into ES6 modules
- [ ] **Multi-modal Support**: Image and document upload capabilities
- [ ] **Advanced Analytics**: Usage tracking and performance insights
- [ ] **API Rate Limiting**: Production-ready scalability and throttling
- [ ] **Authentication System**: User management and access control
- [ ] **Real-time Updates**: WebSocket integration for live chat
- [ ] **Testing Suite**: Comprehensive unit and integration tests

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is part of a final project for educational purposes.

## 🆘 Support

If you encounter any issues:

1. **Check Environment Variables**: Ensure API keys are properly set in `.env` file
2. **Verify Database**: Run `chroma_db_builder.py` if search results are missing
3. **Port Conflicts**: Use different ports if 8080/5000 are occupied
4. **Dependencies**: Update packages with `pip install -r requirements.txt`
5. **API Endpoints**: Ensure you're using the new `/api/v1/*` endpoints
6. **CORS Issues**: Verify frontend and backend are running on correct ports
7. **UTF-8 Encoding**: Check that Spanish characters are properly encoded

### Common Issues:

**"Error al comunicarse con el servidor"**
- Check that backend is running on port 5000
- Verify frontend is accessing correct API endpoints
- Ensure CORS is properly configured

**"No documents found"**
- Rebuild ChromaDB with `python chroma_db_builder.py`
- Check that PDF files exist in `/data` directory
- Verify ChromaDB path configuration

**"API key errors"**
- Confirm `.env` file exists in project root
- Verify API keys are valid and properly formatted
- Check API key permissions and quotas

---

**Built with ❤️ by AnyoneAI** | **Powered by Google Gemini 2.0 Flash & ChromaDB** | **Modern Flask Architecture**