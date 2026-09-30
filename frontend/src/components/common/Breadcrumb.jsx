import React from "react";
import { Link } from "react-router-dom";
import { FaChevronRight, FaHome } from "react-icons/fa";

const Breadcrumb = ({ items = [] }) => {
  return (
    <nav className="flex items-center text-sm text-gray-600 mb-6">
      <Link to="/dashboard" className="flex items-center hover:text-orange-500">
        <FaHome className="mr-2" />
        Dashboard
      </Link>

      {items.map((item, index) => (
        <React.Fragment key={index}>
          <FaChevronRight className="mx-3 text-gray-400 text-xs" />

          {item.path ? (
            <Link to={item.path} className="hover:text-orange-500">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-orange-600">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumb;
