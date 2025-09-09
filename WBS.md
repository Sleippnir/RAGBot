### **Work Breakdown Structure (WBS) for Insurance Policy Generation Chatbot**

This document provides a hierarchical decomposition of the total scope of work to be carried out by the development team to accomplish the project objectives and create the required deliverables.

---

**1.0 Project Management and Initiation**
*   **1.1 Project Kick-off & Planning**
    *   1.1.1 Define final project scope, objectives, and deliverables.
    *   1.1.2 Establish project timeline and key milestones.
    *   1.1.3 Finalize technology stack and system architecture design.
*   **1.2 Environment Setup**
    *   1.2.1 Initialize Git repository for version control.
    *   1.2.2 Configure local development environments (Python virtual environments).
    *   1.2.3 Install core dependencies and frameworks.
    *   1.2.4 Initialize Git repository for collaboration.

**2.0 Data Ingestion and Processing Pipeline**
*   **2.1 Dataset Acquisition**
    *   2.1.1 Develop scripts to connect to the AWS S3 bucket using `boto3`.
    *   2.1.2 Implement logic to download the insurance policy documents.
*   **2.2 Exploratory Data Analysis (EDA)**
    *   2.2.1 Analyze the structure and format of the PDF documents.
    *   2.2.2 Identify common patterns, sections, and potential data extraction challenges (e.g., tables, complex layouts).
*   **2.3 Data Pre-processing**
    *   2.3.1 Implement a robust PDF text extraction module.
    *   2.3.2 Develop text cleaning functions to remove artifacts like headers, footers, and page numbers.
    *   2.3.3 Design and implement a document chunking strategy to split policies into semantically meaningful segments.
*   **2.4 Document Indexing**
    *   2.4.1 Set up and configure the chosen vector database (e.g., ChromaDB).
    *   2.4.2 Integrate an embedding model (e.g., Sentence-Transformers) to convert text chunks into vectors.
    *   2.4.3 Build and execute the indexing pipeline to populate the vector database with document chunks and their metadata.

**3.0 Core RAG System Development (MVP)**
*   **3.1 Question-Answering from Database**
    *   3.1.1 Implement the retrieval component to perform similarity searches on the vector database.
    *   3.1.2 Large Language Model (LLM) Integration and Configuration for generation.
        * Select LLM deployment strategy
        * If using a local model, set up a local server (e.g., Ollama, Llama.cpp) and download the model
        * If using a cloud API, securely manage the provider's API key
        * Establish the connection with the LLM (API call or local client)
        * Configure LLM parameters (e.g., model, temperature, max tokens)
    *   3.1.3 Develop prompt templates that combine user questions with retrieved context.
    *   3.1.4 Build the complete Retrieval-Augmented Generation (RAG) chain/pipeline to answer questions based on the indexed policies.
*   **3.2 MVP Testing**
    *   3.2.1 Conduct initial tests with a predefined set of questions to validate retrieval accuracy and response quality.

**4.0 Advanced Feature Integration( second iteration ??????)**
*   **4.1 Internet Search Capability**
    *   4.1.1 Select and integrate a web search tool API (e.g., Tavily Search).
    *   4.1.2 Manage API key access and configuration securely.
*   **4.2 Agent Implementation**
    *   4.2.1 Define the available tools for the agent: `database_search` and `internet_search`.
    *   4.2.2 Implement the agent logic (e.g., using LangChain Agents) to dynamically choose the appropriate tool based on the user's query.
    *   4.2.3 Develop logic to synthesize a final answer by combining information from both the internal database and external web searches.

**5.0 Application Layer and User Interface**
*   **5.1 Backend API Development (FastAPI)**
    *   5.1.1 Structure the FastAPI application with clear modules and routes.
    *   5.1.2 Create API endpoints (e.g., `/query`) to expose the agent's functionality.
    *   5.1.3 Implement data validation for incoming requests using Pydantic.
*   **5.2 Frontend UI Development (Streamlit/ChainLit)**
    *   5.2.1 Design and build a simple, ChatGPT-like user interface.
    *   5.2.2 Implement UI components for user input and displaying chat history.
    *   5.2.3 Connect the frontend to the FastAPI backend to send queries and receive responses.

**6.0 Containerization and Deployment**
*   **6.1 Dockerization**
    *   6.1.1 Create a `Dockerfile` for the FastAPI backend service.
    *   6.1.2 Create a `Dockerfile` for the Streamlit frontend service.
*   **6.2 Orchestration**
    *   6.2.1 Develop a `docker-compose.yml` file to define and manage all application services (backend, frontend, vector database).
    *   6.2.2 Configure networking, volumes for data persistence, and environment variables.

**7.0 Testing, Documentation, and Delivery**
*   **7.1 Quality Assurance**
    *   7.1.1 Write unit tests for critical functions (e.g., data processing, API logic).
    *   7.1.2 Perform end-to-end integration testing of the full application workflow.
*   **7.2 Documentation**
    *   7.2.1 Create a comprehensive `README.md` file with project overview, setup instructions, and usage guide.
    *   7.2.2 Document code and API endpoints.
*   **7.3 Final Deliverables**
    *   7.3.1 Prepare a final presentation summarizing the project.
    *   7.3.2 Record a live demo of the fully functional, containerized system.
    *   7.3.3 Package and submit all required scripts, code, and documentation.

**8.0 Optional Deliverable: New Policy Generation**
*   **8.1 Research and Design**
    *   8.1.1 Analyze methods for document synthesis, such as LangChain's `RefineDocumentsChain` or `MapReduceDocumentsChain`.
*   **8.2 Implementation**
    *   8.2.1 Develop a specialized pipeline to retrieve relevant sections from multiple policies.
    *   8.2.2 Engineer prompts that instruct the LLM to combine and rewrite the retrieved sections into a new, coherent policy document.
*   **8.3 Integration**
    *   8.3.1 Add a new API endpoint (e.g., `/generate_policy`) to the backend.
    *   8.3.2 Extend the UI with functionality to trigger and display the newly generated policy.****