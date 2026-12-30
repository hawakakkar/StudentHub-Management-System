import { useState } from "react";
import { Eye, Edit3, MoreVertical, Trash2, RefreshCw, X } from "lucide-react";

const RowActions = ({ item, title, onEdit, onToggleStatus, onDelete }) => {
  const [openMenu, setOpenMenu] = useState(false);
  const [showView, setShowView] = useState(false);

  return (
    <div className="relative flex justify-end gap-2 text-[#71808B]">
      <button
        type="button"
        title="View"
        onClick={() => {
          setShowView(true);
          setOpenMenu(false);
        }}
        className="hover:text-[#345A70]"
      >
        <Eye className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        title="Edit"
        onClick={() => {
          setOpenMenu(false);
          onEdit(item);
        }}
        className="hover:text-[#345A70]"
      >
        <Edit3 className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        title="More"
        onClick={() => setOpenMenu((prev) => !prev)}
        className="hover:text-[#345A70]"
      >
        <MoreVertical className="h-3.5 w-3.5" />
      </button>

      {openMenu && (
        <div className="absolute right-0 top-6 z-30 w-36 rounded-xl border border-[#E9E9E5] bg-white p-1.5 text-left text-[11px] shadow-lg">
          <button
            type="button"
            onClick={() => {
              onToggleStatus(item.id);
              setOpenMenu(false);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#071739] hover:bg-[#F5F8FA]"
          >
            <RefreshCw className="h-3 w-3 text-[#345A70]" />
            Change Status
          </button>

          <button
            type="button"
            onClick={() => {
              onDelete(item.id);
              setOpenMenu(false);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#A65A5A] hover:bg-[#F3E6E6]/60"
          >
            <Trash2 className="h-3 w-3" />
            Delete
          </button>
        </div>
      )}

      {showView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4 text-left">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b pb-2.5">
              <h3 className="text-[15px] font-bold text-[#071739]">{title}</h3>
              <button type="button" onClick={() => setShowView(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>

            <div className="space-y-2 text-[12px]">
              {Object.entries(item)
                .filter(([key]) => key !== "id")
                .map(([key, value]) => (
                  <div
                    key={key}
                    className="flex justify-between border-b border-[#F0F3F4] pb-1.5"
                  >
                    <span className="capitalize text-[#71808B]">{key}</span>
                    <span className="font-semibold text-[#071739]">
                      {String(value)}
                    </span>
                  </div>
                ))}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setShowView(false)}
                className="rounded-xl bg-[#486382] px-4 py-1.5 text-[11px] font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RowActions;
