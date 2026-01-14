import React from "react";
import { NavigationContainer } from "@react-navigation/native";

import { AppNavigator } from "../navigation/AppNavigator";
import { AppStateProvider } from "../state/AppStateProvider";
import { ModalHost } from "../components/ui/ModalHost";
import { ToastStack } from "../components/ui/ToastStack";
import { LoadingOverlay } from "../components/ui/LoadingOverlay";
import { ErrorBoundary } from "../components/ui/ErrorBoundary";
import { useToasts } from "../hooks/useToasts";

export function AppRoot() {
  const { toasts } = useToasts();

  return (
    <AppStateProvider>
      <ErrorBoundary>
        <NavigationContainer>
          <AppNavigator />
          <ModalHost>
            <ToastStack toasts={toasts} />
            <LoadingOverlay visible={false} />
          </ModalHost>
        </NavigationContainer>
      </ErrorBoundary>
    </AppStateProvider>
  );
}
