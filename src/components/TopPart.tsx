// @ts-nocheck
import React, { useState, useEffect, useRef } from "react";
import { FaWifi, FaSignal, FaBatteryHalf, FaEllipsisV } from "react-icons/fa";

const TopPart: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Auto-close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative w-full bg-white shadow-sm border-b border-gray-200">
      {/* Status Bar */}
      <div className="flex justify-between items-center px-4 py-1 text-sm text-gray-700 font-semibold">
        <span>{new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
        <div className="flex items-center space-x-2">
          <FaSignal className="text-gray-700" />
          <FaWifi className="text-gray-700" />
          <FaBatteryHalf className="text-gray-700" />
        </div>
      </div>

      {/* Top Menu Section */}
      <div className="flex justify-end px-4 py-2">
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-gray-700 hover:text-gray-900 focus:outline-none"
          >
            <FaEllipsisV size={20} />
          </button>

          {/* Dropdown Menu */}
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
              <ul className="flex flex-col text-gray-700 text-sm">
                <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Otjiherero</li>
                <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Nama</li>
                <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Damara</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopPart;
