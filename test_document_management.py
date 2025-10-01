#!/usr/bin/env python3
"""
Test script for document management functionality
"""

import requests
import json

API_BASE = "http://localhost:5000"

def test_endpoint(endpoint, method="GET", data=None):
    """Test an API endpoint and return the response"""
    url = f"{API_BASE}{endpoint}"
    
    try:
        if method == "GET":
            response = requests.get(url)
        elif method == "POST":
            response = requests.post(url, json=data)
        elif method == "DELETE":
            response = requests.delete(url)
        
        print(f"\n🔍 Testing {method} {endpoint}")
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Success: {json.dumps(result, indent=2)}")
            return result
        else:
            print(f"❌ Error: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Exception: {e}")
        return None

def main():
    print("🧪 Testing Document Management API Endpoints")
    print("=" * 50)
    
    # Test 1: Get server health
    test_endpoint("/health")
    
    # Test 2: Get document statistics
    test_endpoint("/document_stats")
    
    # Test 3: List first 3 documents
    test_endpoint("/list_documents?page=1&per_page=3")
    
    # Test 4: Add a test document
    test_doc = {
        "text": "Este es un documento de prueba para verificar la funcionalidad de gestión de documentos. Contiene información sobre coberturas de seguro dental básico.",
        "title": "Documento de Prueba - Seguro Dental",
        "document_type": "policy_article",
        "source": "manual_test"
    }
    
    result = test_endpoint("/add_document", method="POST", data=test_doc)
    
    if result and result.get("status") == "success":
        # Test 5: Try to delete the document we just added
        doc_ids = result.get("document_ids", [])
        if doc_ids:
            test_doc_id = doc_ids[0]
            print(f"\n🗑️ Attempting to delete test document: {test_doc_id}")
            test_endpoint(f"/delete_document/{test_doc_id}", method="DELETE")
    
    # Test 6: Search for documents containing "seguro"
    search_data = {
        "query": "seguro dental",
        "num_results": 3
    }
    test_endpoint("/search_documents", method="POST", data=search_data)
    
    print("\n✅ Document Management API testing completed!")

if __name__ == "__main__":
    main()