import React, { useState, useRef, useEffect } from "react";
import { FiDownload, FiFileText, FiFile, FiPrinter, FiX } from "react-icons/fi";
import { FaFileExcel } from "react-icons/fa";

const DownloadMenu = ({ onExcel, onPDF, onWord, onPrint }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const Item = ({ icon, label, onClick }) => (
    <button
      onClick={() => {
        setOpen(false);
        onClick && onClick();
      }}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 transition"
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  return (
    <div className="relative" ref={menuRef}>
      {/* Download Button */}
      <button
        onClick={() => setOpen(!open)}
        className="p-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition shadow"
      >
        <FiDownload size={20} />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-xl border overflow-hidden z-50">
          <div className="px-4 py-3 font-semibold border-b bg-gray-50">
            Download Report
          </div>

          <Item
            icon={<FaFileExcel className="text-green-600" />}
            label="Export Excel"
            onClick={onExcel}
          />

          <Item
            icon={<FiFileText className="text-red-600" />}
            label="Export PDF"
            onClick={onPDF}
          />

          <Item
            icon={<FiFile className="text-blue-600" />}
            label="Export Word"
            onClick={onWord}
          />

          <Item
            icon={<FiPrinter className="text-gray-700" />}
            label="Print"
            onClick={onPrint}
          />

          <div className="border-t">
            <Item icon={<FiX />} label="Close" onClick={() => setOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default DownloadMenu;
