import React from "react";

const STYLES = {
  Active: "bg-[#E3F1E8] text-[#3D7A58]",
  Inactive: "bg-[#F3E6E6] text-[#A65A5A]",
  Completed: "bg-[#EAEFF2] text-[#5B7083]",
  Upcoming: "bg-[#DCE8EC] text-[#345A70]",
  Planned: "bg-[#F5EBE0] text-[#A68868]",
};

const StatusBadge = ({ status }) => {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
        STYLES[status] || "bg-[#F0F3F4] text-[#486382]"
      }`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
