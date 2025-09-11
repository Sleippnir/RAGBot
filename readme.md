
# Insurance Policy Generation Chatbot

This is a full-stack application that uses a Retrieval-Augmented Generation (RAG) pipeline to generate insurance policies based on user queries. This project is built with a modern Python stack and is fully containerized for easy deployment.

## Technology Stack

-   **Backend:** FastAPI
-   **Frontend:** Streamlit
-   **RAG Pipeline:** Haystack
-   **Vector Store:** ChromaDB
-   **Containerization:** Docker & Docker Compose

## Getting Started

### Prerequisites

-   Docker and Docker Compose must be installed on your system.

### Installation & Running the Application (WIP)

    -  

## Project Structure (WIP)

```
.
├── backend
│   ├── chatbot_logic.py
│   ├── data_ingestion
│   │   ├── all_articles_extraction.py
│   │   ├── articles_extration.py
│   │   └── instructions.md
│   ├── requirements.txt
│   └── S3_connection
│       ├── check_aws_connection.py
│       ├── credentials_&_S3PathVerification.py
│       ├── Download_dataSet.py
│       └── instructions.md
├── data
│   ├── queplan_insurance
│   │   ├── POL120190177.pdf
│   │   ├── POL320130223.pdf
│   │   ├── POL320150503.pdf
│   │   ├── POL320180100.pdf
│   │   ├── POL320190074.pdf
│   │   ├── POL320200071.pdf
│   │   ├── POL320200214.pdf
│   │   ├── POL320210063.pdf
│   │   └── POL320210210.pdf
│   └── structure_data
│       ├── articulos_extraidos.csv
│       └── polizas_estructuradas.csv
├── frontend
│   ├── app.py
│   ├── assets
│   │   └── anioneai.png
│   └── requirements.txt
├── readme.md
└── WBS.md
```