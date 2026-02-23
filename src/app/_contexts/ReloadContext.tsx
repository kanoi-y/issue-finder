"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

interface ReloadContextType {
  reloadCounter: number;
  triggerReload: () => void;
}

const ReloadContext = createContext<ReloadContextType | undefined>(undefined);

export const ReloadProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [reloadCounter, setReloadCounter] = useState(0);

  const triggerReload = useCallback(() => {
    setReloadCounter((prev) => prev + 1);
  }, []);

  return (
    <ReloadContext.Provider value={{ reloadCounter, triggerReload }}>
      {children}
    </ReloadContext.Provider>
  );
};

export const useReload = () => {
  const context = useContext(ReloadContext);
  if (context === undefined) {
    throw new Error("useReload must be used within a ReloadProvider");
  }
  return context;
};
