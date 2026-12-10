import { useState } from "react";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";

const AdminLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="relative min-h-screen">
      <AdminSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main
        className={`min-h-screen border-l border-[#cbd5e1] transition-all duration-500 ${
          isSidebarOpen ? "ml-[240px]" : "ml-[115px]"
        }`}
      >
        <AdminHeader />

        <div className="p-5">{children}</div>
      </main>
    </div>
  );
};

export default AdminLayout;
