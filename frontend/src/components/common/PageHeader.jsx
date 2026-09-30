import React from "react";
import Breadcrumb from "./Breadcrumb";

const PageHeader = ({ title, subtitle, breadcrumbItems, actionButton }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
      {/* Breadcrumb */}
      <Breadcrumb items={breadcrumbItems || []} />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mt-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">{title}</h1>

          <p className="text-gray-500 mt-1">{subtitle}</p>
        </div>

        {actionButton && <div className="mt-4 md:mt-0">{actionButton}</div>}
      </div>
    </div>
  );
};

export default PageHeader;
