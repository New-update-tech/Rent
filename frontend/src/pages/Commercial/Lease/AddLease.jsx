import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import PageHeader from "../../../components/common/PageHeader";
import LeaseForm from "../../../components/commercial/Lease/LeaseForm";

import { getBusinessTenants } from "../../../services/businessTenantService";
import { getProperties } from "../../../services/commercialPropertyService";
import { addLease } from "../../../services/commercialLeaseService";
import useApi from "../../../hook/useApi.js";

const AddLease = () => {
  const api = useApi();
  const navigate = useNavigate();

  const [tenants, setTenants] = useState([]);
  const [properties, setProperties] = useState([]);

  const [selectedTenant, setSelectedTenant] = useState(null);
  const [selectedProperty, setSelectedProperty] = useState(null);

  const [formData, setFormData] = useState({
    tenantId: "",
    propertyId: "",

    leaseNumber: "",

    agreementDate: "",

    leaseStartDate: "",

    leaseEndDate: "",

    leaseType: "Yearly",

    rentDueDay: 5,

    noticePeriod: 30,

    leaseStatus: "Draft",

    monthlyRent: "",

    securityDeposit: "",

    advancePaid: "",

    maintenanceCharge: "",

    lateFee: "",

    gstPercentage: 18,

    terms: "",

    agreementFile: null,

    signedAgreement: null,

    ownerSignature: null,

    tenantSignature: null,
  });

  const loadData = async () => {
    try {
      const tenantRes = await getBusinessTenants();
      const propertyRes = await getProperties();

      setTenants(tenantRes.data.tenants || []);
      setProperties(propertyRes.data.properties || []);
    } catch (error) {
      console.log(error);
      toast.error("Failed to load data");
    }
  };

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      leaseNumber: generateLeaseNumber(),
    }));

    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "tenantId") {
      const tenant = tenants.find((t) => t._id === value);

      setSelectedTenant(tenant);

      setFormData((prev) => ({
        ...prev,
        tenantId: value,
      }));

      return;
    }

    if (name === "propertyId") {
      const property = properties.find((p) => p._id === value);

      setSelectedProperty(property);

      setFormData((prev) => ({
        ...prev,

        propertyId: value,

        monthlyRent: property?.monthlyRent || "",

        securityDeposit: property?.securityDeposit || "",

        maintenanceCharge: property?.maintenanceCharge || "",
      }));

      return;
    }

    const generateLeaseNumber = () => {
      const year = new Date().getFullYear();

      const random = Math.floor(1000 + Math.random() * 9000);

      return `LEASE-${year}-${random}`;
    };

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const { data } = await addLease(formData);

      if (data.success) {
        toast.success(data.message);
        navigate("/commercial/lease");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <>
      <PageHeader
        title="Create Lease Agreement"
        subtitle="Create a new commercial lease"
        breadcrumbItems={[
          { label: "Commercial Lease", path: "/commercial/lease" },
          { label: "Create Lease" },
        ]}
      />

      <LeaseForm
        formData={formData}
        handleChange={handleChange}
        handleSubmit={handleSubmit}
        tenants={tenants}
        properties={properties}
        selectedTenant={selectedTenant}
        selectedProperty={selectedProperty}
      />
    </>
  );
};

export default AddLease;
