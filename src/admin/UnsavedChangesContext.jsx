import React, { createContext, useContext, useState, useCallback } from 'react';

const UnsavedChangesContext = createContext({
  isDirty: false,
  markDirty: () => {},
  markClean: () => {},
});

export function UnsavedChangesProvider({ children }) {
  const [isDirty, setIsDirty] = useState(false);

  const markDirty = useCallback(() => setIsDirty(true), []);
  const markClean = useCallback(() => setIsDirty(false), []);

  return (
    <UnsavedChangesContext.Provider value={{ isDirty, markDirty, markClean }}>
      {children}
    </UnsavedChangesContext.Provider>
  );
}

export const useUnsavedChanges = () => useContext(UnsavedChangesContext);
