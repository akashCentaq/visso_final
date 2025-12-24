"use client";

import { Calendar, LayoutGrid, Inbox } from 'lucide-react';
import { EnhancedFloatingTabSwitcher } from '@/components/ui/enhanced-floating-tabs';
import { floatingTabs, inboxToggle, ViewType } from '@/constants/tabConfig';
import { useSidebar } from '@/app/contexts/SidebarContext';

interface FloatingNavigationProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export function FloatingNavigation({ currentView, onViewChange }: FloatingNavigationProps) {
  const { isSidebarVisible, setSidebarVisible } = useSidebar();

  const handleInboxToggle = (isActive: boolean) => {
    setSidebarVisible(isActive);
  };

  const handleTabChange = (view: string) => {
    onViewChange(view as ViewType);
  };

  // Add icons to tabs
  const tabsWithIcons = floatingTabs.map(tab => ({
    ...tab,
    icon: tab.view === 'calendar' ? <Calendar className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />
  }));

  // Add icon to toggle button
  const toggleWithIcon = {
    ...inboxToggle,
    icon: <Inbox className="w-4 h-4" />,
    defaultActive: true
  };

  return (
    <EnhancedFloatingTabSwitcher 
      tabs={tabsWithIcons}
      toggleButton={toggleWithIcon}
      onToggleChange={handleInboxToggle}
      toggleActive={isSidebarVisible}
      onTabChange={handleTabChange}
      activeView={currentView}
    />
  );
}