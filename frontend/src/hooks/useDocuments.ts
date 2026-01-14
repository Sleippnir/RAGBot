import { useCallback, useState } from "react";

import {
  DocumentListParams,
  listDocuments,
} from "../services/documentsService";
import { mapErrorToToast } from "../utils/errorHandling";
import { useToasts } from "./useToasts";
import { DocumentItem } from "../screens/DocumentTypes";

const DEFAULT_LIMIT = 20;

export function useDocuments() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<DocumentListParams>({
    limit: DEFAULT_LIMIT,
    offset: 0,
  });
  const { addToast } = useToasts();

  const loadDocuments = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await listDocuments(filters);
      if (response.status === "success") {
        setDocuments(response.documents as DocumentItem[]);
      } else {
        setDocuments([]);
      }
    } catch (error) {
      addToast(mapErrorToToast(error, "Documents"));
      setDocuments([]);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  return {
    documents,
    isLoading,
    filters,
    setFilters,
    loadDocuments,
  };
}
