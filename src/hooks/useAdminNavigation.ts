import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { DEFAULT_ADMIN_TAB } from "@/config/adminSections";

export function useAdminNavigation() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<string>(
    searchParams.get("tab") || DEFAULT_ADMIN_TAB
  );

  useEffect(() => {
    const tab = searchParams.get("tab") || DEFAULT_ADMIN_TAB;
    setActiveTab((prev) => (prev !== tab ? tab : prev));
  }, [searchParams]);

  const changeTab = (tab: string) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  return {
    activeTab,
    changeTab,
  };
}
