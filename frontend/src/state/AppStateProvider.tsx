import React, { createContext, useMemo, useReducer } from "react";

type AppState = {
  chatHistory: Array<unknown>;
  documents: Array<unknown>;
  statistics: Record<string, unknown>;
  lastError: string | null;
};

type AppAction =
  | { type: "setChatHistory"; payload: Array<unknown> }
  | { type: "setDocuments"; payload: Array<unknown> }
  | { type: "setStatistics"; payload: Record<string, unknown> }
  | { type: "setLastError"; payload: string | null };

const initialState: AppState = {
  chatHistory: [],
  documents: [],
  statistics: {},
  lastError: null,
};

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "setChatHistory":
      return { ...state, chatHistory: action.payload };
    case "setDocuments":
      return { ...state, documents: action.payload };
    case "setStatistics":
      return { ...state, statistics: action.payload };
    case "setLastError":
      return { ...state, lastError: action.payload };
    default:
      return state;
  }
}

export const AppStateContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}
