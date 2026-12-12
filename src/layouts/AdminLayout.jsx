import { useState } from "react";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";

const AdminLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="relative min-h-screen">
      <AdminSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main
        className={`min-h-screen border-l border-[#CFDDE5] transition-all duration-500 ${
          isSidebarOpen ? "ml-[260px]" : "ml-[90px]"
        }`}
      >
        <AdminHeader />

        {/* Horizontal Line */}
        <div className="h-[1px] w-full bg-[#CFDDE5] mt-2" />

        {/* Welcome Section */}

        <div className="p-5">{children}</div>
      </main>
    </div>
  );
};

export default AdminLayout;
