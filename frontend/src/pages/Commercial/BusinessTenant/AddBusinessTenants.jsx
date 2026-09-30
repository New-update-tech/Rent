import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

import PageHeader from "../../../components/common/PageHeader";
import BusinessTenantForm from "../../../components/commercial/BusinessTenant/BusinessTenantForm";

import { locationData } from "../../../constants/locationData";

import { addBusinessTenant } from "../../../services/businessTenantService";

import { getProperties } from "../../../services/commercialPropertyService";

const AddBusinessTenant = () => {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);

  const [formData, setFormData] = useState({
    // Company Information
    companyName: "",
    businessType: "",
    industry: "",
    gstNumber: "",
    panNumber: "",
    cinNumber: "",
    registrationNumber: "",
    incorporationDate: "",

    // Registered Address
    address: "",
    state: "",
    district: "",
    city: "",
    pincode: "",
    landmark: "",

    // Primary Contact
    contactPersonName: "",
    designation: "",
    mobile: "",
    alternateMobile: "",
    email: "",
    idProofType: "",
    idProofNumber: "",

    // Lease
    propertyId: "",
    leaseStartDate: "",
    leaseEndDate: "",
    monthlyRent: "",
    securityDeposit: "",
    rentDueDay: 1,
    leaseStatus: "Active",

    // Documents
    gstCertificate: null,
    panDocument: null,
    incorporationCertificate: null,
    tradeLicense: null,
    companyLogo: null,
    idProofDocument: null,
  });

  const districts = formData.state
    ? Object.keys(locationData[formData.state] || {})
    : [];

  const cities =
    formData.state && formData.district
      ? locationData[formData.state]?.[formData.district] || []
      : [];

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const res = await getProperties();

        console.log("Properties API:", res.data);

        setProperties(res.data.properties || []);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProperties();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    if (name === "state") {
      setFormData((prev) => ({
        ...prev,
        state: value,
        district: "",
        city: "",
      }));
      return;
    }

    if (name === "district") {
      setFormData((prev) => ({
        ...prev,
        district: value,
        city: "",
      }));
      return;
    }

    if (name === "propertyId") {
      const property = properties.find((p) => p._id === value);

      setFormData((prev) => ({
        ...prev,
        propertyId: value,
        monthlyRent: property?.monthlyMaintenance || "",
        securityDeposit: property?.securityDeposit || "",
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "file" ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const form = new FormData();

      Object.keys(formData).forEach((key) => {
        form.append(key, formData[key]);
      });

      const { data } = await addBusinessTenant(form);

      if (data.success) {
        toast.success(data.message);

        navigate("/business-tenant");
      }
    } catch (error) {
      console.log(error);

      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };
  return (
    <div onSubmit={handleSubmit} className="p-6">
      <PageHeader
        title="Add Business Tenant"
        subtitle="Register a new company"
        breadcrumbItems={[
          { label: "Business Tenants", path: "/business-tenant" },
          { label: "Add Business Tenant" },
        ]}
      />

      <BusinessTenantForm
        formData={formData}
        handleChange={handleChange}
        districts={districts}
        cities={cities}
        properties={properties}
      />
    </div>
  );
};

export default AddBusinessTenant;
