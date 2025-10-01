# 🏥 AnyoneAI Insurance Chatbot

> **Advanced RAG-powered Insurance Assistant with Modern Web Interface**

A sophisticated insurance policy chatbot that combines **ChromaDB vector search**, **Google Gemini 2.0 Flash**, and **semantic document processing** to provide accurate, context-aware responses about insurance policies and coverage.

![AnyoneAI Logo](frontend/assets/anioneai.png)

## ✨ Features

### 🤖 **AI-Powered Responses**
- **Google Gemini 2.0 Flash**: Latest AI model for fast, accurate responses
- **Hybrid Search**: ChromaDB vector search + Brave web search for comprehensive coverage
- **COVID-19 Detection**: Fixed semantic chunking for comprehensive coverage detection
- **Multi-language**: Spanish-optimized for insurance documents
- **Smart Context**: Automatically chooses between local DB and web search based on query type

### 🌐 **Hybrid Search Capabilities**
- **Local Knowledge**: 386+ insurance documents with semantic search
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

### 🔧 **Technical Excellence**
- **Persistent Vector Database**: ChromaDB with 386+ documents indexed
- **Secure API Management**: Environment variables for API keys
- **RESTful API**: Flask backend with CORS support
- **Semantic Chunking**: Content-boundary document splitting (377 vs 171 chunks with regex)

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
Successfully stored 377 articles in ChromaDB.
Successfully stored 9 structured records in ChromaDB.

ChromaDB Collection Stats:
Total Documents: 386
Database Path: ../chroma_db
```

**What this does:**
- Processes all PDF files in `/data` directory
- Uses semantic chunking to extract 377 articles
- Loads structured CSV data (9 records)
- Creates persistent ChromaDB with 386 total documents
- Generates embeddings using `all-MiniLM-L6-v2`

### Step 5: Start the Backend API

```bash
# From backend/src directory
python chatbot_api.py
```

**Expected output:**
```
🚀 Starting Insurance Chatbot API...
Connected to ChromaDB collection 'insurance_policies' with 386 documents.
✅ Connected to ChromaDB with 386 documents
✅ Chatbot initialized successfully
🌐 Starting Flask server...
 * Running on http://127.0.0.1:5000
```

**API Endpoints available:**
- `POST /chat` - Send questions to the chatbot
- `POST /search` - Search documents directly
- `GET /stats` - Get system statistics
- `GET /health` - Health check

### Step 6: Start the Frontend Server

**Open a new terminal** and run:

```bash
# Navigate to frontend directory
cd frontend

# Start HTTP server for static files
python -m http.server 3000
```

**Expected output:**
```
Serving HTTP on :: port 3000 (http://[::]:3000/) ...
```

### Step 7: Open and Test

1. **Open your browser** and navigate to: **http://localhost:3000**
2. **Test the interface** with sample questions:
   - *"¿Hay cobertura para COVID-19?"*
   - *"¿Qué coberturas tiene la póliza POL320190074?"*
   - *"¿Cuáles son los requisitos para hacer un reclamo?"*

### Step 8: Verify Everything Works

**Test the API directly** (optional):

```bash
# Test chat endpoint
curl -X POST http://localhost:5000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "¿Hay cobertura para COVID-19?"}'

# Check system stats
curl http://localhost:5000/stats
```

**Expected response:**
```json
{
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
python chatbot_api.py

# Frontend with live reload (optional)
cd frontend
npx live-server --port=3000  # If you have Node.js
# Or use Python's built-in server (no auto-reload)
python -m http.server 3000
```

### Project Structure Overview

```
proyectoFinal_InsuranceChatBot/
├── .env                       # 🔒 Your API keys (create this)
├── backend/
│   ├── src/
│   │   ├── chatbot_api.py     # 🌐 Flask REST API
│   │   ├── insurance_chatbot.py # 🤖 Main chatbot logic
│   │   ├── chroma_rag_core.py # 🔍 Vector search
│   │   ├── chroma_db_builder.py # 🏗️ Database builder
│   │   └── data_ingestion.py  # 📄 PDF processing
│   ├── chroma_db/             # 💾 Persistent vector database
│   └── requirements.txt       # 📦 Python dependencies
├── frontend/
│   ├── index.html             # 🎨 Main web interface
│   ├── styles.css             # ✨ 3D styling & animations
│   ├── script.js              # ⚡ Chat functionality
│   └── assets/anioneai.png    # 🏷️ AnyoneAI logo
└── data/                      # 📁 Insurance documents
    ├── POL*.pdf               # Insurance policy PDFs
    └── structure_data/        # CSV data files
```

## ⚡ Quick Start (One-Liner)

For experienced developers, here's the quick setup:

```bash
git clone https://github.com/Sleippnir/proyectoFinal_InsuranceChatBot.git && \
cd proyectoFinal_InsuranceChatBot && \
echo "GOOGLE_API_KEY=your_key_here" > .env && \
cd backend && pip install -r requirements.txt && \
cd src && python chroma_db_builder.py && \
python chatbot_api.py &
cd ../../frontend && python -m http.server 3000
```

**Remember to replace `your_key_here` with your actual Google API key!**

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Web Frontend (Port 3000)                 │
│  • Modern HTML/CSS/JS interface                            │
│  • 3D animations & AnyoneAI branding                       │
│  • Real-time chat with typing indicators                   │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP REST API
┌─────────────────────▼───────────────────────────────────────┐
│                 Flask API Server (Port 5000)               │
│  • /chat endpoint for questions                            │
│  • /search for document retrieval                          │
│  • /stats for system statistics                            │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│              Insurance Chatbot Core                        │
│  • Google Gemini 2.0 Flash integration                     │
│  • ChromaDB vector search                                  │
│  • Semantic document chunking                              │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                ChromaDB Vector Database                     │
│  • 377 PDF articles (semantic chunking)                    │
│  • 9 structured CSV records                                │
│  • Sentence-transformers embeddings                        │
│  • Persistent storage on disk                              │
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
├── 🔧 backend/                     # Core RAG system
│   ├── src/
│   │   ├── insurance_chatbot.py    # Main chatbot (Gemini)
│   │   ├── chroma_rag_core.py      # ChromaDB interface
│   │   ├── chroma_db_builder.py    # Database builder
│   │   ├── data_ingestion.py       # PDF processing
│   │   └── chatbot_api.py          # Flask REST API
│   ├── chroma_db/                  # Persistent vector DB
│   └── requirements.txt            # Python dependencies
├── 📄 data/                        # Insurance documents
│   ├── POL*.pdf                    # Policy PDF files
│   └── structure_data/             # CSV data
├── 🔒 .env                         # Environment variables
└── 📖 readme.md                    # This file
```

## 🔧 Technical Details

### Database Performance
- **Documents Indexed**: 386 total
- **PDF Articles**: 377 (via semantic chunking)
- **Structured Records**: 9 (CSV data)
- **Embedding Model**: `all-MiniLM-L6-v2` (384 dimensions)
- **Storage**: Persistent ChromaDB on disk

### AI Model Configuration
- **Primary**: Google Gemini 2.0 Flash Experimental
- **Temperature**: 0.1 (factual responses)
- **Max Output**: 1000 tokens
- **Context Window**: Up to 5 relevant documents per query

### Frontend Features
- **Real-time Chat**: WebSocket-like experience
- **3D Animations**: Perspective transforms and shadows
- **Loading States**: Animated typing dots
- **Statistics Tracking**: Questions, sources, response times
- **Chat History**: Local storage persistence

## 🎯 Key Improvements Made

### ✅ **Semantic Chunking Success**
- **Problem**: Regex chunking missed COVID-19 references
- **Solution**: Semantic boundary detection
- **Result**: 377 chunks vs 171 (2.2x improvement)
- **Impact**: COVID-19 queries now answered correctly

### ✅ **Model Upgrade**
- **From**: OpenRouter + DeepSeek v3.1
- **To**: Google Gemini 2.0 Flash
- **Benefits**: Faster responses, better Spanish support

### ✅ **Security Enhancement**
- **From**: Hardcoded API keys
- **To**: Environment variables with python-dotenv
- **Protection**: .gitignore prevents key exposure

### ✅ **UI/UX Overhaul**
- **From**: Full-screen loading overlay
- **To**: Subtle typing dots animation
- **Design**: Modern 3D interface with AnyoneAI branding

## 🧪 Testing

Test the system with these sample questions:

```bash
# COVID-19 Coverage (Fixed!)
curl -X POST http://localhost:5000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "¿Hay cobertura para COVID-19?"}'

# Policy Coverage
curl -X POST http://localhost:5000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "¿Qué coberturas tiene la póliza POL320190074?"}'

# System Statistics  
curl http://localhost:5000/stats
```

## 🌟 Future Enhancements

- [ ] **Brave MCP Integration**: Web search capabilities
- [ ] **Multi-modal Support**: Image and document upload
- [ ] **Advanced Analytics**: Usage tracking and insights
- [ ] **API Rate Limiting**: Production-ready scalability
- [ ] **Authentication**: User management system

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

1. **Check Environment Variables**: Ensure API keys are properly set
2. **Verify Database**: Run `chroma_db_builder.py` if search fails
3. **Port Conflicts**: Use different ports if 3000/5000 are occupied
4. **Dependencies**: Update packages with `pip install -r requirements.txt`

---

**Built with ❤️ by AnyoneAI** | **Powered by Google Gemini 2.0 Flash & ChromaDB**