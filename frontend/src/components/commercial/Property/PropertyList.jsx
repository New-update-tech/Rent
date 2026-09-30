import React, { useEffect, useState } from "react";
import { getProperties } from "../../../services/commercialPropertyService";
import PropertyCard from "../../../components/commercial/Property/PropertyCard";
import PropertyStats from "../../../components/commercial/Property/PropertyStats";
import PropertyFilter from "../../../components/commercial/Property/PropertyFilter";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../../components/common/PageHeader";

const PropertyList = () => {
  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [status, setStatus] = useState("");

  const navigate = useNavigate();

  const total = properties.length;

  const active = properties.filter((p) => p.status === "Active").length;

  const inactive = properties.filter((p) => p.status === "Inactive").length;

  const propertyTypes = new Set(properties.map((p) => p.propertyType)).size;

  const fetchProperties = async () => {
    try {
      const { data } = await getProperties({
        search,
        propertyType,
        status,
      });

      setProperties(data.properties);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [search, propertyType, status]);

  const handleReset = () => {
    setSearch("");
    setPropertyType("");
    setStatus("");
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <PageHeader
          title="Commercial Properties"
          subtitle="Manage all commercial properties"
          breadcrumbItems={[
            { label: "Commercial", path: "/dashboard" },
            { label: "Properties" },
          ]}
        />

        <button
          onClick={() => navigate("/commercial-property/add")}
          className="bg-orange-500 text-white px-5 py-2 rounded-lg hover:bg-orange-600"
        >
          + Add Property
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
        <PropertyStats title="Total" value={total} color="bg-blue-600" />

        <PropertyStats title="Active" value={active} color="bg-green-600" />

        <PropertyStats title="Inactive" value={inactive} color="bg-red-600" />

        <PropertyStats
          title="Property Types"
          value={propertyTypes}
          color="bg-purple-600"
        />
      </div>
      <PropertyFilter
        search={search}
        setSearch={setSearch}
        propertyType={propertyType}
        setPropertyType={setPropertyType}
        status={status}
        setStatus={setStatus}
        onReset={handleReset}
        onAdd={() => navigate("/commercial-property/add")}
      />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {properties.map((property) => (
          <PropertyCard key={property._id} property={property} />
        ))}
      </div>
    </div>
  );
};

export default PropertyList;
