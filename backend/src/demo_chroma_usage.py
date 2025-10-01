#!/usr/bin/env python3
"""
ChromaDB Insurance Chatbot Demo

This script demonstrates how to use the ChromaDB vector database 
for insurance policy document retrieval and question answering.

Usage:
    python demo_chroma_usage.py

Requirements:
    - ChromaDB database must be built first using chroma_db_builder.py
    - All dependencies must be installed (see requirements.txt)
"""

import os
import sys
from typing import List, Dict
from chroma_rag_core import ChromaRAGCore

class InsuranceChatbotDemo:
    """
    Demonstration class for insurance policy chatbot using ChromaDB.
    """
    
    def __init__(self, db_path: str = "../chroma_db"):
        """
        Initialize the chatbot demo.
        
        Args:
            db_path: Path to the ChromaDB database
        """
        try:
            self.rag_core = ChromaRAGCore(db_path=db_path)
            print("✅ Successfully connected to ChromaDB!")
            
            # Display database statistics
            stats = self.rag_core.get_collection_stats()
            print(f"📊 Database contains {stats['total_documents']} documents")
            print(f"📁 Source distribution: {stats['source_distribution']}")
            print()
            
        except Exception as e:
            print(f"❌ Error connecting to ChromaDB: {e}")
            print("Make sure to run 'python chroma_db_builder.py' first!")
            sys.exit(1)
    
    def answer_question(self, question: str, num_context: int = 3) -> str:
        """
        Answer a question using the insurance policy database.
        
        Args:
            question: User's question
            num_context: Number of context documents to retrieve
            
        Returns:
            Formatted answer with context
        """
        print(f"🔍 Searching for: '{question}'")
        
        # Get relevant context
        results = self.rag_core.search(question, k=num_context)
        
        if not results:
            return "❌ No relevant information found in the database."
        
        # Format the response
        response = f"📋 **Answer based on insurance policy documents:**\n\n"
        
        for i, result in enumerate(results, 1):
            metadata = result.get("metadata", {})
            content = result["content"]
            distance = result["distance"]
            
            response += f"**Source {i}** (relevance: {1-distance:.2%}):\n"
            response += f"📄 File: {metadata.get('file_name', 'Unknown')}\n"
            
            if metadata.get("article_number"):
                response += f"📖 Article: {metadata['article_number']}\n"
            
            # Limit content length for readability
            if len(content) > 500:
                content = content[:500] + "..."
            
            response += f"📝 Content: {content}\n\n"
            response += "-" * 80 + "\n\n"
        
        return response
    
    def run_interactive_demo(self):
        """Run an interactive demo session."""
        
        print("🤖 Insurance Policy Chatbot Demo")
        print("=" * 50)
        print("Ask questions about insurance policies!")
        print("Type 'quit' to exit, 'help' for examples")
        print()
        
        while True:
            try:
                question = input("❓ Your question: ").strip()
                
                if question.lower() in ['quit', 'exit', 'q']:
                    print("👋 Goodbye!")
                    break
                    
                elif question.lower() == 'help':
                    self.show_help()
                    continue
                    
                elif not question:
                    print("Please enter a question!")
                    continue
                
                print()
                answer = self.answer_question(question)
                print(answer)
                
            except KeyboardInterrupt:
                print("\n👋 Goodbye!")
                break
            except Exception as e:
                print(f"❌ Error: {e}")
    
    def show_help(self):
        """Show example questions."""
        print("\n💡 **Example Questions:**")
        print("• ¿Qué gastos médicos cubre la hospitalización?")
        print("• ¿Cuáles son las exclusiones de la póliza?")
        print("• ¿Qué cobertura tiene el servicio de ambulancia?")
        print("• ¿Qué son las prótesis quirúrgicas?")
        print("• ¿Cuál es el período de carencia?")
        print("• ¿Qué gastos se reembolsan?")
        print()
    
    def run_predefined_demo(self):
        """Run a demo with predefined questions."""
        
        demo_questions = [
            "¿Qué gastos médicos cubre la hospitalización?",
            "¿Cuáles son las exclusiones principales de la póliza?",
            "¿Qué cobertura tiene el servicio de ambulancia?",
            "¿Qué se considera como prótesis quirúrgicas?",
            "¿Cuáles son los requisitos para el reembolso?"
        ]
        
        print("🎬 **Predefined Demo Questions**")
        print("=" * 50)
        
        for i, question in enumerate(demo_questions, 1):
            print(f"\n**Question {i}:** {question}")
            print("-" * 60)
            
            answer = self.answer_question(question, num_context=2)
            print(answer)
            
            # Wait for user input to continue
            input("Press Enter to continue to next question...")
    
    def search_by_policy(self, policy_file: str, query: str):
        """Search within a specific policy file."""
        
        print(f"🔍 Searching in {policy_file} for: '{query}'")
        
        results = self.rag_core.search_by_file(query, policy_file, k=3)
        
        if not results:
            print(f"❌ No results found in {policy_file}")
            return
        
        print(f"📋 **Results from {policy_file}:**\n")
        
        for i, result in enumerate(results, 1):
            metadata = result.get("metadata", {})
            content = result["content"]
            
            print(f"**Result {i}:**")
            if metadata.get("article_number"):
                print(f"📖 Article: {metadata['article_number']}")
            
            print(f"📝 Content: {content[:300]}...")
            print()


def main():
    """Main function to run the demo."""
    
    print("🏥 Insurance Policy ChromaDB Demo")
    print("=" * 40)
    
    # Initialize the demo
    demo = InsuranceChatbotDemo()
    
    # Ask user what type of demo to run
    print("Choose demo mode:")
    print("1. Interactive Q&A session")
    print("2. Predefined demo questions")
    print("3. Search specific policy file")
    print("4. Show database statistics only")
    
    try:
        choice = input("\nEnter your choice (1-4): ").strip()
        
        if choice == "1":
            demo.run_interactive_demo()
            
        elif choice == "2":
            demo.run_predefined_demo()
            
        elif choice == "3":
            # Show available files
            stats = demo.rag_core.get_collection_stats()
            files = list(stats['file_distribution'].keys())
            
            print("\n📁 Available policy files:")
            for i, file in enumerate(files[:10], 1):  # Show first 10
                print(f"{i}. {file}")
            
            file_choice = input("\nEnter file name: ").strip()
            if file_choice in files:
                query = input("Enter search query: ").strip()
                demo.search_by_policy(file_choice, query)
            else:
                print("❌ File not found!")
                
        elif choice == "4":
            stats = demo.rag_core.get_collection_stats()
            print("\n📊 **Database Statistics:**")
            print(f"Total documents: {stats['total_documents']}")
            print(f"PDF extractions: {stats['source_distribution'].get('pdf_extraction', 0)}")
            print(f"Structured data: {stats['source_distribution'].get('structured_data', 0)}")
            print(f"Files processed: {len(stats['file_distribution'])}")
            
        else:
            print("❌ Invalid choice!")
            
    except KeyboardInterrupt:
        print("\n👋 Demo interrupted. Goodbye!")
    except Exception as e:
        print(f"❌ Error during demo: {e}")


if __name__ == "__main__":
    main()