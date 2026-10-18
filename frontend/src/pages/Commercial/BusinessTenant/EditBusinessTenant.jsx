import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import useApi from "../../../hook/useApi";
import PageHeader from "../../../components/common/PageHeader";
import BusinessTenantForm from "../../../components/commercial/BusinessTenant/BusinessTenantForm";

import { locationData } from "../../../constants/locationData";

import {
  getBusinessTenantById,
  updateBusinessTenant,
} from "../../../services/businessTenantService";

const EditBusinessTenant = () => {
  const api = useApi();
  const navigate = useNavigate();
  const { id } = useParams();

  const [properties, setProperties] = useState([]);

  const [formData, setFormData] = useState({
    companyName: "",
    businessType: "",
    industry: "",
    gstNumber: "",
    panNumber: "",
    cinNumber: "",
    registrationNumber: "",
    incorporationDate: "",

    address: "",
    state: "",
    district: "",
    city: "",
    pincode: "",
    landmark: "",

    contactPersonName: "",
    designation: "",
    mobile: "",
    alternateMobile: "",
    email: "",
    idProofType: "",
    idProofNumber: "",

    propertyId: "",
    leaseStartDate: "",
    leaseEndDate: "",
    monthlyRent: "",
    securityDeposit: "",
    rentDueDay: 1,
    leaseStatus: "Active",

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
    fetchProperties();
    fetchTenant();
  }, []);

  const fetchProperties = async () => {
    try {
      const { data } = await api.get("/api/commercial-property/all");

      setProperties(data.properties);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchTenant = async () => {
    try {
      const { data } = await getBusinessTenantById(id);

      setFormData((prev) => ({
        ...prev,
        ...data.tenant,
      }));
    } catch (error) {
      console.log(error);

      toast.error("Unable to load tenant");
    }
  };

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

      const { data } = await updateBusinessTenant(id, form);

      if (data.success) {
        toast.success("Business Tenant Updated");

        navigate("/business-tenant");
      }
    } catch (error) {
      console.log(error);

      toast.error(error.response?.data?.message || "Update Failed");
    }
  };

  if (!formData.companyName) {
    return <div className="p-10">Loading...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="p-6">
      <PageHeader
        title="Edit Business Tenant"
        subtitle="Update company information"
        breadcrumbItems={[
          { label: "Business Tenants", path: "/business-tenant" },
          { label: "Edit Business Tenant" },
        ]}
      />

      <BusinessTenantForm
        formData={formData}
        handleChange={handleChange}
        handleSubmit={handleSubmit}
        districts={districts}
        cities={cities}
        properties={properties}
        isEdit={true}
      />
    </form>
  );
};

export default EditBusinessTenant;
