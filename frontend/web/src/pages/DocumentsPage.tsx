import { useEffect, useState } from "react";

import {
  deleteDocument,
  getDocument,
  listDocuments,
  updateDocument,
  uploadFile,
  uploadText,
} from "../services/documentsService";
import type { DocumentItem } from "../types";

type DocumentsPageProps = {
  onStatus: (value: string) => void;
};

const DEFAULT_LIMIT = 20;

export function DocumentsPage({ onStatus }: DocumentsPageProps) {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState({
    source: "",
    documentType: "",
    fileName: "",
  });
  const [textPayload, setTextPayload] = useState({
    title: "",
    source: "",
    document_type: "",
    text: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDetails, setSelectedDetails] = useState<Record<string, unknown> | null>(null);
  const [editPayload, setEditPayload] = useState({
    title: "",
    source: "",
    document_type: "",
  });
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  const loadDocs = async () => {
    setIsLoading(true);
    onStatus("Loading documents...");
    try {
      const response = await listDocuments({
        limit: DEFAULT_LIMIT,
        offset: 0,
        source: filters.source || undefined,
        documentType: filters.documentType || undefined,
        fileName: filters.fileName || undefined,
      });
      setDocuments(response.documents as DocumentItem[]);
      onStatus("Documents loaded.");
    } catch (error) {
      onStatus("Failed to load documents.");
      setDocuments([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDocs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUploadFile = async () => {
    if (!selectedFile) {
      onStatus("Select a file first.");
      return;
    }
    onStatus("Uploading file...");
    try {
      await uploadFile(selectedFile);
      onStatus("File uploaded.");
      setSelectedFile(null);
      loadDocs();
    } catch (error) {
      onStatus("File upload failed.");
    }
  };

  const handleUploadText = async () => {
    if (!textPayload.title || !textPayload.text) {
      onStatus("Title and text are required.");
      return;
    }
    onStatus("Uploading text...");
    try {
      await uploadText(textPayload);
      onStatus("Text uploaded.");
      setTextPayload({ title: "", source: "", document_type: "", text: "" });
      loadDocs();
    } catch (error) {
      onStatus("Text upload failed.");
    }
  };

  const handleDelete = async (id: string) => {
    onStatus("Deleting document...");
    try {
      await deleteDocument(id);
      onStatus("Document deleted.");
      loadDocs();
    } catch (error) {
      onStatus("Delete failed.");
    }
  };

  const handleView = async (id: string) => {
    setSelectedId(id);
    setIsDetailLoading(true);
    onStatus("Loading document...");
    try {
      const detail = await getDocument(id);
      setSelectedDetails(detail);
      setEditPayload({
        title: String(detail.title ?? ""),
        source: String(detail.source ?? ""),
        document_type: String(detail.document_type ?? ""),
      });
      onStatus("Document loaded.");
    } catch (error) {
      setSelectedDetails(null);
      onStatus("Failed to load document.");
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedId) {
      return;
    }
    onStatus("Saving document...");
    try {
      await updateDocument(selectedId, editPayload);
      onStatus("Document updated.");
      loadDocs();
    } catch (error) {
      onStatus("Update failed.");
    }
  };

  return (
    <div>
      <div className="card">
        <h2>Documents</h2>
        <div className="field">
          <label htmlFor="source">Source</label>
          <input
            id="source"
            value={filters.source}
            onChange={(event) =>
              setFilters({ ...filters, source: event.target.value })
            }
          />
        </div>
        <div className="field">
          <label htmlFor="type">Document Type</label>
          <input
            id="type"
            value={filters.documentType}
            onChange={(event) =>
              setFilters({ ...filters, documentType: event.target.value })
            }
          />
        </div>
        <div className="field">
          <label htmlFor="file">File Name</label>
          <input
            id="file"
            value={filters.fileName}
            onChange={(event) =>
              setFilters({ ...filters, fileName: event.target.value })
            }
          />
        </div>
        <div className="actions">
          <button className="primary" onClick={loadDocs} disabled={isLoading}>
            {isLoading ? "Loading..." : "Apply Filters"}
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Upload File</h3>
        <div className="field">
          <input
            type="file"
            onChange={(event) =>
              setSelectedFile(event.target.files?.[0] ?? null)
            }
          />
        </div>
        <div className="actions">
          <button className="primary" onClick={handleUploadFile}>
            Upload File
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Upload Text</h3>
        <div className="field">
          <label>Title</label>
          <input
            value={textPayload.title}
            onChange={(event) =>
              setTextPayload({ ...textPayload, title: event.target.value })
            }
          />
        </div>
        <div className="field">
          <label>Source</label>
          <input
            value={textPayload.source}
            onChange={(event) =>
              setTextPayload({ ...textPayload, source: event.target.value })
            }
          />
        </div>
        <div className="field">
          <label>Document Type</label>
          <input
            value={textPayload.document_type}
            onChange={(event) =>
              setTextPayload({
                ...textPayload,
                document_type: event.target.value,
              })
            }
          />
        </div>
        <div className="field">
          <label>Text</label>
          <textarea
            rows={4}
            value={textPayload.text}
            onChange={(event) =>
              setTextPayload({ ...textPayload, text: event.target.value })
            }
          />
        </div>
        <div className="actions">
          <button className="primary" onClick={handleUploadText}>
            Upload Text
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Document List</h3>
        {documents.length === 0 ? (
          <p className="status">No documents found.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Source</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <td>{doc.title ?? "Untitled"}</td>
                  <td>{doc.document_type ?? "Unknown"}</td>
                  <td>{doc.source ?? "Unknown"}</td>
                  <td>
                    <button
                      className="secondary"
                      onClick={() => handleView(doc.id)}
                    >
                      View
                    </button>
                    <button
                      className="secondary"
                      onClick={() => handleDelete(doc.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h3>Document Viewer</h3>
        {!selectedId ? (
          <p className="status">Select a document to view details.</p>
        ) : isDetailLoading ? (
          <p className="status">Loading document details...</p>
        ) : selectedDetails ? (
          <div>
            <div className="field">
              <label>Title</label>
              <input
                value={editPayload.title}
                onChange={(event) =>
                  setEditPayload({ ...editPayload, title: event.target.value })
                }
              />
            </div>
            <div className="field">
              <label>Source</label>
              <input
                value={editPayload.source}
                onChange={(event) =>
                  setEditPayload({ ...editPayload, source: event.target.value })
                }
              />
            </div>
            <div className="field">
              <label>Document Type</label>
              <input
                value={editPayload.document_type}
                onChange={(event) =>
                  setEditPayload({
                    ...editPayload,
                    document_type: event.target.value,
                  })
                }
              />
            </div>
            <div className="actions">
              <button className="primary" onClick={handleUpdate}>
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <p className="status">No details available.</p>
        )}
      </div>
    </div>
  );
}
