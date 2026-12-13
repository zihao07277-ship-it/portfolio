import { Outlet } from "react-router-dom";
import SiteHeader from "@/components/SiteHeader";

export const Layout = () => {
  return (
    <div className="relative min-h-screen bg-background">
      <SiteHeader />
      <Outlet />
    </div>
  );
};
