"use client";

import React, { createContext, useCallback, useContext, useState } from "react";

interface SidebarContextType {
  isSidebarCollapsed: boolean;
  /** The drawer that stands in for the sidebar below the `lg` breakpoint. */
  isMobileSidebarOpen: boolean;
  toggleSidebar: () => void;
  closeMobileSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // One menu button: it collapses the sidebar on wide screens and opens the drawer on narrow ones.
  const toggleSidebar = () => {
    if (window.matchMedia?.("(max-width: 1023px)").matches) {
      setIsMobileSidebarOpen((prev) => !prev);
    } else {
      setIsSidebarCollapsed((prev) => !prev);
    }
  };

  const closeMobileSidebar = useCallback(() => setIsMobileSidebarOpen(false), []);

  return (
    <SidebarContext.Provider value={{ isSidebarCollapsed, isMobileSidebarOpen, toggleSidebar, closeMobileSidebar }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}
