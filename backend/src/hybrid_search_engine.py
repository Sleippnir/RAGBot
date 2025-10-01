from typing import List, Dict, Optional, Tuple
from chroma_rag_core import ChromaRAGCore
from brave_search_client import BraveSearchClient
import re

class HybridSearchEngine:
    """
    Hybrid search engine that combines ChromaDB vector search with Brave web search.
    """
    
    def __init__(self, 
                 chroma_db_path: str = "../chroma_db",
                 brave_api_key: str = None,
                 default_local_results: int = 3,
                 default_web_results: int = 2):
        """
        Initialize hybrid search engine.
        
        Args:
            chroma_db_path: Path to ChromaDB database
            brave_api_key: Brave Search API key
            default_local_results: Default number of local results to retrieve
            default_web_results: Default number of web results to retrieve
        """
        
        # Initialize ChromaDB RAG core
        try:
            self.rag_core = ChromaRAGCore(db_path=chroma_db_path)
            print(f"✅ Connected to ChromaDB with {self.rag_core.collection.count()} documents")
        except Exception as e:
            raise RuntimeError(f"Failed to initialize ChromaDB: {e}")
        
        # Initialize Brave Search client
        try:
            self.brave_client = BraveSearchClient(api_key=brave_api_key)
            print("✅ Brave Search client initialized")
        except Exception as e:
            print(f"⚠️ Brave Search client not available: {e}")
            self.brave_client = None
        
        self.default_local_results = default_local_results
        self.default_web_results = default_web_results
    
    def should_use_web_search(self, query: str) -> bool:
        """
        Always allow web search to be available. The AI chatbot will decide
        when web search results are relevant and incorporate them as needed.
        
        Args:
            query: User's query
            
        Returns:
            True - always allow web search as an option
        """
        # Always return True - let the AI decide when web search is useful
        # This removes the rigid keyword restrictions and gives the chatbot
        # full autonomy to use web search when it deems necessary
        return True
    
    def search_local(self, query: str, k: int = None) -> List[Dict]:
        """
        Search local ChromaDB for relevant documents.
        
        Args:
            query: Search query
            k: Number of results to return
            
        Returns:
            List of relevant documents from ChromaDB
        """
        if k is None:
            k = self.default_local_results
        
        print(f"🏠 Searching local ChromaDB for: '{query}' (k={k})")
        return self.rag_core.search(query, k=k)
    
    def search_web(self, query: str, count: int = None) -> List[Dict]:
        """
        Search the web using Brave Search API.
        
        Args:
            query: Search query
            count: Number of results to return
            
        Returns:
            List of web search results formatted for RAG
        """
        if not self.brave_client:
            print("⚠️ Web search not available - Brave client not initialized")
            return []
        
        if count is None:
            count = self.default_web_results
        
        print(f"🌐 Searching web for: '{query}' (count={count})")
        return self.brave_client.search_insurance_related(query, count=count)
    
    def hybrid_search(self, 
                     query: str, 
                     force_web_search: bool = False,
                     local_results: int = None,
                     web_results: int = None) -> Tuple[List[Dict], Dict]:
        """
        Perform hybrid search combining local and web results.
        
        Args:
            query: Search query
            force_web_search: Force web search even if not detected as needed
            local_results: Number of local results to retrieve
            web_results: Number of web results to retrieve
            
        Returns:
            Tuple of (combined_results, search_metadata)
        """
        if local_results is None:
            local_results = self.default_local_results
        if web_results is None:
            web_results = self.default_web_results
        
        search_metadata = {
            "query": query,
            "used_local_search": True,
            "used_web_search": False,
            "local_results_count": 0,
            "web_results_count": 0,
            "total_results": 0
        }
        
        # Always search local ChromaDB first
        local_docs = self.search_local(query, k=local_results)
        search_metadata["local_results_count"] = len(local_docs)
        
        combined_results = local_docs.copy()
        
        # Determine if we should use web search
        use_web = force_web_search or self.should_use_web_search(query)
        
        if use_web and self.brave_client:
            search_metadata["used_web_search"] = True
            web_docs = self.search_web(query, count=web_results)
            search_metadata["web_results_count"] = len(web_docs)
            
            # Add web results to combined results
            combined_results.extend(web_docs)
        
        search_metadata["total_results"] = len(combined_results)
        
        # Sort combined results by relevance (distance for local, fixed score for web)
        combined_results.sort(key=lambda x: x.get("distance", 0.5))
        
        print(f"📊 Hybrid search completed: {search_metadata['local_results_count']} local + {search_metadata['web_results_count']} web = {search_metadata['total_results']} total")
        
        return combined_results, search_metadata
    
    def format_context_for_llm(self, search_results: List[Dict], search_metadata: Dict) -> str:
        """
        Format search results for LLM consumption.
        
        Args:
            search_results: Combined search results
            search_metadata: Metadata about the search
            
        Returns:
            Formatted context string
        """
        if not search_results:
            return "No hay información relevante disponible."
        
        formatted_context = "INFORMACIÓN RELEVANTE:\n\n"
        
        # Add search metadata
        formatted_context += f"Fuentes consultadas: "
        sources = []
        if search_metadata["used_local_search"]:
            sources.append(f"Base de datos local ({search_metadata['local_results_count']} documentos)")
        if search_metadata["used_web_search"]:
            sources.append(f"Búsqueda web ({search_metadata['web_results_count']} resultados)")
        formatted_context += " + ".join(sources) + "\n\n"
        
        # Format each result
        for i, doc in enumerate(search_results, 1):
            metadata = doc.get("metadata", {})
            content = doc["content"]
            source_type = metadata.get("source", "unknown")
            
            formatted_context += f"FUENTE {i} ({'LOCAL' if source_type != 'brave_search' else 'WEB'}):\n"
            
            if source_type == "brave_search":
                # Web search result
                formatted_context += f"Título: {metadata.get('title', 'Sin título')}\n"
                formatted_context += f"URL: {metadata.get('url', '')}\n"
                formatted_context += f"Contenido: {content}\n"
            else:
                # Local database result
                formatted_context += f"Archivo: {metadata.get('file_name', 'Desconocido')}\n"
                if metadata.get("article_number"):
                    formatted_context += f"Artículo: {metadata['article_number']}\n"
                if metadata.get("article_title"):
                    formatted_context += f"Título: {metadata['article_title']}\n"
                formatted_context += f"Contenido: {content}\n"
            
            formatted_context += "-" * 80 + "\n\n"
        
        return formatted_context


def main():
    """Test the hybrid search engine."""
    try:
        # Initialize hybrid search engine
        hybrid_engine = HybridSearchEngine()
        
        # Test queries
        test_queries = [
            "¿Hay cobertura para COVID-19?",  # Should find in local DB
            "¿Cuáles son las nuevas regulaciones de seguros en España?",  # Should trigger web search
            "¿Qué gastos médicos están cubiertos?",  # Local only
            "¿Cuál es el mejor seguro médico del mercado?",  # Should trigger web search
        ]
        
        for query in test_queries:
            print(f"\n{'='*80}")
            print(f"Testing hybrid search for: {query}")
            print('='*80)
            
            results, metadata = hybrid_engine.hybrid_search(query)
            
            print(f"\nSearch metadata:")
            print(f"- Local search: {metadata['used_local_search']} ({metadata['local_results_count']} results)")
            print(f"- Web search: {metadata['used_web_search']} ({metadata['web_results_count']} results)")
            print(f"- Total results: {metadata['total_results']}")
            
            print(f"\nFormatted context preview:")
            context = hybrid_engine.format_context_for_llm(results, metadata)
            print(context[:500] + "..." if len(context) > 500 else context)
        
    except Exception as e:
        print(f"❌ Error testing hybrid search: {e}")


if __name__ == "__main__":
    main()