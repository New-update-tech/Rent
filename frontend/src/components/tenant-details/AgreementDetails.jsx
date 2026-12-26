import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Download, ExternalLink, Eye, Share2, Upload } from "lucide-react";
import { useAuth, useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import toast from "react-hot-toast";
import useApi, { API_URL } from "../../hook/useApi";
import {
  buildAgreementSections,
  generateAgreementPDF,
  getLast4Digits,
} from "../../utils/exportAgreementPDF";

const DEFAULT_RENT_INCLUDES = {
  Bed: true,
  Food: false,
  "Wi-Fi": true,
  Electricity: false,
  Water: true,
  Housekeeping: false,
};

const getOwnerStorageKey = (userId) =>
  `rent_manager_owner_profile_${userId || "default"}`;

const computeEndDate = (startDate, periodMonths) => {
  if (!startDate) return null;
  const d = new Date(startDate);
  if (Number.isNaN(d.getTime())) return null;
  const end = new Date(d);
  end.setMonth(end.getMonth() + (Number(periodMonths) || 11));
  end.setDate(end.getDate() - 1);
  return end;
};

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const resolveDocumentUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

const AgreementDetails = () => {
  const navigate = useNavigate();
  const api = useApi();
  const { isLoaded, isSignedIn, userId } = useAuth();
  const { user } = useUser();
  const signedFileInputRef = useRef(null);
  const replaceInputRef = useRef(null);

  const [tenants, setTenants] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [houses, setHouses] = useState([]);
  const [savedAgreements, setSavedAgreements] = useState([]);
  const [activeAgreement, setActiveAgreement] = useState(null);
  const [replacingId, setReplacingId] = useState(null);
  const [uploadingSigned, setUploadingSigned] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [form, setForm] = useState({
    template: "Residential",
    agreementDate: new Date(),
    customEndDate: computeEndDate(new Date(), 11),
    city: "",
    district: "",
    tenantId: "",
    tenantName: "",
    tenantRelation: "S/o",
    tenantParentName: "",
    tenantPhone: "",
    tenantAddress: "",
    aadhaarLast4: "",
    landlordName: "",
    ownerRelation: "S/o",
    ownerParentName: "",
    landlordAddress: "",
    pgName: "",
    houseId: "",
    houseNumber: "",
    houseConfiguration: "",
    bedNumber: "",
    sharingCapacity: "",
    houseAddress: "",
    advanceAmount: "",
    rentAmount: "",
    rentDate: "5th",
    gracePeriod: "5",
    rentType: "Monthly",
    periodMonths: "11",
    vacateIntimate: "One month Before",
    // Residential specific
    monthlyMaintenance: "Included in rent",
    waterCharges: "Paid by Tenant",
    minorRepairsLimit: "500",
    resTerminationDays: "15",
    paintingCharges: "",
    resSecondaryId: "PAN / Company ID / other proof",
    // PG specific
    rentIncludes: { ...DEFAULT_RENT_INCLUDES },
    extraCharges: "As per actual usage",
    noticePeriod: "30 days",
    earlyExitDeduction: "one month rent / deposit amount",
    visitorFrom: "9:00 AM",
    visitorTo: "8:00 PM",
    refundDays: "7",
    terminationDays: "15",
    secondaryIdType: "College ID",
    witness1: "",
    witness2: "",
  });

  // Load saved Owner Profile from localStorage (defaulting Owner Name from Clerk user)
  useEffect(() => {
    let saved = null;
    try {
      const raw = localStorage.getItem(getOwnerStorageKey(userId));
      saved = raw ? JSON.parse(raw) : null;
    } catch {
      saved = null;
    }

    const clerkName = user?.fullName || user?.firstName || "";

    setForm((prev) => ({
      ...prev,
      landlordName: saved?.landlordName || prev.landlordName || clerkName,
      ownerRelation: saved?.ownerRelation || prev.ownerRelation || "S/o",
      ownerParentName: saved?.ownerParentName ?? prev.ownerParentName,
      landlordAddress: saved?.landlordAddress ?? prev.landlordAddress,
    }));
  }, [userId, user?.fullName, user?.firstName]);

  const saveOwnerProfile = () => {
    try {
      localStorage.setItem(
        getOwnerStorageKey(userId),
        JSON.stringify({
          landlordName: form.landlordName,
          ownerRelation: form.ownerRelation,
          ownerParentName: form.ownerParentName,
          landlordAddress: form.landlordAddress,
        }),
      );
      toast.success("Owner profile saved.");
    } catch {
      toast.error("Unable to save owner profile.");
    }
  };

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const fetchAgreements = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;
    try {
      const res = await api.get("/api/agreement/all");
      if (Array.isArray(res.data?.data)) {
        setSavedAgreements(res.data.data);
      }
    } catch (error) {
      console.error(
        "Failed to load saved agreements:",
        error.response?.data || error.message,
      );
    }
  }, [api, isLoaded, isSignedIn]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    const loadReferenceData = async () => {
      const [tenantRes, allocRes, houseRes] = await Promise.allSettled([
        api.get("/api/tenant/all"),
        api.get("/api/allocation/all"),
        api.get("/api/house/list"),
      ]);

      if (tenantRes.status === "fulfilled") {
        setTenants(tenantRes.value.data?.data || []);
      }
      if (allocRes.status === "fulfilled") {
        setAllocations(allocRes.value.data?.data || []);
      }
      if (houseRes.status === "fulfilled") {
        setHouses(houseRes.value.data?.data || []);
      }
    };

    loadReferenceData();
    fetchAgreements();
  }, [api, isLoaded, isSignedIn, fetchAgreements]);

  const handleTemplateSwitch = (nextTemplate) => {
    setForm((prev) => ({
      ...prev,
      template: nextTemplate,
      rentDate: prev.rentDate || "5th",
    }));
  };

  const handleAgreementDateChange = (date) => {
    setForm((prev) => ({
      ...prev,
      agreementDate: date,
      customEndDate: computeEndDate(date, prev.periodMonths),
    }));
  };

  const handlePeriodMonthsChange = (value) => {
    setForm((prev) => ({
      ...prev,
      periodMonths: value,
      customEndDate: computeEndDate(prev.agreementDate, value),
    }));
  };

  const handleSelectTenant = (selectedTenantId) => {
    const tenant = tenants.find(
      (item) => String(item._id) === String(selectedTenantId),
    );

    if (!tenant) {
      setForm((prev) => ({ ...prev, tenantId: "" }));
      setActiveAgreement(null);
      return;
    }

    const matchingAllocation = allocations.find((alloc) => {
      const allocTenantId =
        typeof alloc.tenantId === "object"
          ? alloc.tenantId?._id
          : alloc.tenantId;
      return String(allocTenantId || "") === String(tenant._id);
    });

    const allocHouseId =
      typeof matchingAllocation?.houseId === "object"
        ? matchingAllocation.houseId?._id
        : matchingAllocation?.houseId;

    const matchingHouse =
      houses.find((h) => String(h._id) === String(allocHouseId || "")) ||
      houses.find(
        (h) =>
          String(h.houseNumber || "")
            .trim()
            .toLowerCase() ===
          String(matchingAllocation?.houseNumber || tenant.houseNumber || "")
            .trim()
            .toLowerCase(),
      );

    const existingAgreement = savedAgreements.find(
      (agr) => String(agr.tenantId || "") === String(tenant._id),
    );
    setActiveAgreement(existingAgreement || null);

    const houseConfig = [matchingHouse?.roomType, matchingHouse?.floor]
      .filter(Boolean)
      .join(", ");

    setForm((prev) => ({
      ...prev,
      tenantId: tenant._id,
      tenantName: tenant.tenantName || "",
      tenantPhone: tenant.phone || "",
      tenantAddress: [tenant.address, tenant.city, tenant.state]
        .filter(Boolean)
        .join(", "),
      city: matchingHouse?.district || matchingHouse?.city || tenant.city || prev.city || "",
      district: matchingHouse?.district || tenant.city || prev.district || "",
      pgName: matchingHouse?.propertyName || prev.pgName || "",
      houseId: matchingHouse?._id || "",
      houseNumber:
        matchingHouse?.houseNumber ||
        matchingAllocation?.houseNumber ||
        tenant.houseNumber ||
        prev.houseNumber,
      houseConfiguration: houseConfig || prev.houseConfiguration,
      sharingCapacity:
        matchingHouse?.capacity != null
          ? String(matchingHouse.capacity)
          : prev.sharingCapacity,
      houseAddress: [
        matchingHouse?.address,
        matchingHouse?.city || matchingAllocation?.houseLocation,
        matchingHouse?.district,
        matchingHouse?.state,
        matchingHouse?.pincode,
      ]
        .filter(Boolean)
        .join(", "),
      advanceAmount: String(
        matchingAllocation?.advanceAmount ??
          matchingHouse?.advance ??
          prev.advanceAmount ??
          "",
      ),
      rentAmount: String(
        matchingAllocation?.rentAmount ??
          matchingHouse?.rentAmount ??
          tenant.monthlyRent ??
          prev.rentAmount ??
          "",
      ),
      rentDate: matchingAllocation?.rentDueDay
        ? `${matchingAllocation.rentDueDay}`
        : prev.rentDate || "5th",
      rentType: matchingHouse?.rentType || prev.rentType || "Monthly",
      vacateIntimate:
        matchingHouse?.vacateIntimate ||
        prev.vacateIntimate ||
        "One month Before",
      monthlyMaintenance:
        matchingHouse?.maintenance || prev.monthlyMaintenance || "Included in rent",
      periodMonths: prev.periodMonths || "11",
      customEndDate: computeEndDate(
        prev.agreementDate,
        prev.periodMonths || 11,
      ),
    }));
  };

  const handleFieldChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleInclude = (label) => {
    setForm((prev) => ({
      ...prev,
      rentIncludes: {
        ...prev.rentIncludes,
        [label]: !prev.rentIncludes[label],
      },
    }));
  };

  const previewSections = useMemo(() => buildAgreementSections(form), [form]);

  const handleDownloadPDF = () => {
    if (!form.tenantName.trim()) {
      toast.error("Please select or enter a tenant name first.");
      return;
    }
    try {
      generateAgreementPDF(form);
      toast.success(
        `${form.template === "PG" ? "PG" : "Residential"} Agreement PDF downloaded.`,
      );
    } catch (error) {
      console.error("Agreement PDF error:", error);
      toast.error("Failed to generate agreement PDF.");
    }
  };

  const handleShare = () => {
    const summary = `${previewSections.title}
Date: ${previewSections.startDate} to ${previewSections.endDate} (${form.periodMonths || 11} months)
Tenant: ${form.tenantName || "-"} (${form.tenantPhone || "-"})
Property / Room: ${form.pgName ? `${form.pgName} - ` : ""}${form.houseNumber || "-"}${form.template === "PG" && form.bedNumber ? ` (Bed ${form.bedNumber})` : ""}
Rent: ₹${form.rentAmount || 0} (${form.rentType}) | Due: ${form.rentDate}
Security Deposit / Advance: ₹${form.advanceAmount || 0}`;

    window.open(`https://wa.me/?text=${encodeURIComponent(summary)}`);
  };

  const handleSignedFileUpload = async (file, targetAgreementId = null) => {
    if (!file) return;
    if (!isSignedIn) {
      toast.error("Please sign in to upload a signed agreement copy.");
      return;
    }

    const allowed = /\.(pdf|jpe?g|png)$/i.test(file.name);
    if (!allowed) {
      toast.error("Please upload a .pdf, .jpg, .jpeg, or .png file.");
      return;
    }

    try {
      setUploadingSigned(true);
      const fd = new FormData();
      fd.append("signedFile", file);
      fd.append("template", form.template);
      if (form.tenantId) fd.append("tenantId", form.tenantId);
      fd.append("tenantName", form.tenantName || "");
      if (form.houseId) fd.append("houseId", form.houseId);
      fd.append("houseNumber", form.houseNumber || "");
      if (form.agreementDate) {
        fd.append("agreementDate", new Date(form.agreementDate).toISOString());
      }
      if (form.customEndDate) {
        fd.append("endDate", new Date(form.customEndDate).toISOString());
      }
      fd.append("periodMonths", String(form.periodMonths || 11));
      fd.append("rentAmount", String(form.rentAmount || 0));
      fd.append("advanceAmount", String(form.advanceAmount || 0));

      const endpoint = targetAgreementId
        ? `/api/agreement/${targetAgreementId}/signed-document`
        : "/api/agreement/upload-signed";

      const res = await api.post(endpoint, fd);
      const saved = res.data?.data;

      if (saved) {
        setActiveAgreement(saved);
        await fetchAgreements();
      }
      toast.success("Signed agreement uploaded successfully.");
    } catch (error) {
      console.error(
        "Signed agreement upload error:",
        error.response?.data || error.message,
      );
      toast.error(
        error.response?.data?.message || "Failed to upload signed copy.",
      );
    } finally {
      setUploadingSigned(false);
      setReplacingId(null);
      if (signedFileInputRef.current) signedFileInputRef.current.value = "";
      if (replaceInputRef.current) replaceInputRef.current.value = "";
    }
  };

  const isPG = form.template === "PG";
  const currentStatus =
    activeAgreement?.agreementStatus === "Signed" ? "Signed" : "Draft";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={() => navigate(-1)}
      />

      <div className="relative bg-white w-[96%] max-w-5xl h-[92dvh] rounded-2xl shadow-xl z-10 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 px-3 py-1.5 border rounded-lg hover:bg-gray-100 text-sm"
            >
              <ArrowLeft size={15} />
              Back
            </button>
            <h2 className="text-base font-semibold">Rental Agreement</h2>

            <div className="flex rounded-lg border bg-gray-100 p-0.5 text-xs sm:text-sm">
              <button
                type="button"
                onClick={() => handleTemplateSwitch("Residential")}
                className={`rounded-md px-3 py-1 font-medium transition ${
                  !isPG
                    ? "bg-white text-blue-700 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Residential Agreement
              </button>
              <button
                type="button"
                onClick={() => handleTemplateSwitch("PG")}
                className={`rounded-md px-3 py-1 font-medium transition ${
                  isPG
                    ? "bg-white text-blue-700 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                PG Agreement
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((prev) => !prev)}
              className="flex items-center gap-1.5 rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-100"
            >
              <Eye size={15} />
              {showPreview ? "Edit Form" : "Preview A4"}
            </button>
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
            >
              <Download size={15} />
              Download Agreement PDF
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Share2 size={15} />
              Share
            </button>
          </div>
        </div>

        {/* Body */}
        {showPreview ? (
          <div className="flex-1 overflow-y-auto bg-gray-100 p-4 sm:p-6 space-y-6">
            {/* Page 1 Preview (top ~2/3 blank for physical stamp paper) */}
            <div className="mx-auto w-full max-w-[210mm] aspect-[210/297] bg-white shadow-md border flex flex-col justify-end p-4 sm:p-8 overflow-y-auto">
              <div className="mb-auto border-b border-dashed border-gray-300 py-8 text-center text-xs text-gray-400">
                Top ~2/3 intentionally left blank for physical Stamp Paper
              </div>
              <div className="space-y-1.5 text-xs leading-relaxed text-gray-800">
                <h3 className="text-center text-sm font-bold border-b pb-2 mb-2">
                  {previewSections.title}
                </h3>
                {previewSections.page1Lines.map((line, idx) => (
                  <p
                    key={idx}
                    className={
                      line === "Between:" || line === "And:"
                        ? "font-bold pt-1"
                        : ""
                    }
                  >
                    {line}
                  </p>
                ))}
                <p className="pt-3 text-center text-[10px] text-gray-500">
                  Continued on Page 2
                </p>
              </div>
            </div>

            {/* Page 2 Preview */}
            <div className="mx-auto w-full max-w-[210mm] min-h-[200mm] bg-white shadow-md border p-8 space-y-4 text-xs leading-relaxed text-gray-800">
              {previewSections.bodySections.map((sec) => (
                <div key={sec.heading} className="space-y-1">
                  <h4 className="font-bold text-sm">{sec.heading}</h4>
                  {sec.lines.map((line, idx) => (
                    <p key={idx}>{line}</p>
                  ))}
                </div>
              ))}
              <p className="pt-2">
                Both parties agree to the above terms and sign below.
              </p>
              <div className="pt-6 space-y-5 text-[11px]">
                <div>
                  <p>
                    <strong>
                      {isPG ? "Owner Signature:" : "Landlord Signature:"}
                    </strong>{" "}
                    _________________________
                  </p>
                  <p>Name: {form.landlordName || "________________"}</p>
                  {isPG && <p>Date: {previewSections.startDate}</p>}
                </div>
                <div>
                  <p>
                    <strong>Tenant Signature:</strong> _________________________
                  </p>
                  <p>Name: {form.tenantName || "________________"}</p>
                  {isPG && <p>Date: {previewSections.startDate}</p>}
                </div>
                <div className="space-y-1 pt-2">
                  <p>
                    <strong>Witness 1:</strong> _________________________
                    {form.witness1 ? ` (${form.witness1})` : ""}
                  </p>
                  <p>
                    <strong>Witness 2:</strong> _________________________
                    {form.witness2 ? ` (${form.witness2})` : ""}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto overflow-x-visible p-5 sm:p-6 space-y-6">
            {/* Signed / Scanned Document Upload Bar */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-800">
                    Signed Agreement Copy
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      currentStatus === "Signed"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {currentStatus}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={signedFileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) =>
                      handleSignedFileUpload(
                        e.target.files?.[0],
                        activeAgreement?._id || null,
                      )
                    }
                  />
                  <button
                    type="button"
                    disabled={uploadingSigned}
                    onClick={() => signedFileInputRef.current?.click()}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Upload size={14} />
                    {uploadingSigned
                      ? "Uploading..."
                      : currentStatus === "Signed"
                        ? "Replace Signed Copy"
                        : "Upload Signed Copy"}
                  </button>

                  {activeAgreement?.signedDocumentUrl && (
                    <a
                      href={resolveDocumentUrl(activeAgreement.signedDocumentUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                    >
                      <ExternalLink size={14} />
                      View / Download Signed Copy
                    </a>
                  )}
                </div>
              </div>

              {activeAgreement?.signedDocumentUrl ? (
                <p className="text-xs text-gray-600">
                  File:{" "}
                  <span className="font-medium text-gray-800">
                    {activeAgreement.signedDocumentName || "Signed document"}
                  </span>{" "}
                  · Uploaded: {formatDateTime(activeAgreement.signedUploadedAt)}
                </p>
              ) : (
                <p className="text-xs text-gray-500">
                  Upload the scanned/signed agreement (.pdf, .jpg, .jpeg, .png).
                </p>
              )}
            </div>

            {/* Owner Profile (persisted in localStorage) */}
            <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-gray-800">
                  Owner / Landlord Profile
                </h3>
                <button
                  type="button"
                  onClick={saveOwnerProfile}
                  className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Save Owner Profile
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-xs text-gray-600">Owner Name</label>
                  <input
                    value={form.landlordName}
                    onChange={(e) =>
                      handleFieldChange("landlordName", e.target.value)
                    }
                    placeholder="Owner name"
                    className="w-full border rounded-lg bg-white p-2.5 mt-1 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">S/o or D/o</label>
                  <select
                    value={form.ownerRelation}
                    onChange={(e) =>
                      handleFieldChange("ownerRelation", e.target.value)
                    }
                    className="w-full border rounded-lg bg-white p-2.5 mt-1 text-sm"
                  >
                    <option value="S/o">S/o</option>
                    <option value="D/o">D/o</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-600">
                    Father/Mother Name
                  </label>
                  <input
                    value={form.ownerParentName}
                    onChange={(e) =>
                      handleFieldChange("ownerParentName", e.target.value)
                    }
                    placeholder="Parent name"
                    className="w-full border rounded-lg bg-white p-2.5 mt-1 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Owner Address</label>
                  <input
                    value={form.landlordAddress}
                    onChange={(e) =>
                      handleFieldChange("landlordAddress", e.target.value)
                    }
                    placeholder="Owner full address"
                    className="w-full border rounded-lg bg-white p-2.5 mt-1 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Common Agreement Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm text-gray-600">
                  Agreement / Start Date
                </label>
                <DatePicker
                  selected={form.agreementDate}
                  onChange={handleAgreementDateChange}
                  dateFormat="dd/MM/yyyy"
                  wrapperClassName="w-full"
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">
                  Select Tenant (Auto-fills details)
                </label>
                <select
                  value={form.tenantId}
                  onChange={(e) => handleSelectTenant(e.target.value)}
                  className="w-full border rounded-lg p-3 mt-1 bg-white"
                >
                  <option value="">Choose tenant (or type manually)</option>
                  {tenants.map((tenant) => (
                    <option key={tenant._id} value={tenant._id}>
                      {tenant.tenantName}
                      {tenant.phone ? ` — ${tenant.phone}` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-600">
                  {isPG ? "District" : "City (e.g. Chennai / City)"}
                </label>
                <input
                  value={isPG ? form.district : form.city}
                  onChange={(e) =>
                    handleFieldChange(
                      isPG ? "district" : "city",
                      e.target.value,
                    )
                  }
                  placeholder={isPG ? "Enter district" : "Chennai / City"}
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Tenant Name *</label>
                <input
                  value={form.tenantName}
                  onChange={(e) =>
                    handleFieldChange("tenantName", e.target.value)
                  }
                  placeholder="Enter tenant name"
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">
                  Tenant S/o or D/o
                </label>
                <select
                  value={form.tenantRelation}
                  onChange={(e) =>
                    handleFieldChange("tenantRelation", e.target.value)
                  }
                  className="w-full border rounded-lg p-3 mt-1 bg-white"
                >
                  <option value="S/o">S/o</option>
                  <option value="D/o">D/o</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-600">
                  Tenant Parent Name
                </label>
                <input
                  value={form.tenantParentName}
                  onChange={(e) =>
                    handleFieldChange("tenantParentName", e.target.value)
                  }
                  placeholder="Father / Mother name"
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Tenant Mobile</label>
                <input
                  value={form.tenantPhone}
                  onChange={(e) =>
                    handleFieldChange("tenantPhone", e.target.value)
                  }
                  placeholder="Enter tenant mobile"
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              {isPG && (
                <div>
                  <label className="text-sm text-gray-600">
                    Aadhaar No. (Last 4 Digits Only)
                  </label>
                  <input
                    maxLength={4}
                    inputMode="numeric"
                    value={form.aadhaarLast4}
                    onChange={(e) =>
                      handleFieldChange(
                        "aadhaarLast4",
                        getLast4Digits(e.target.value),
                      )
                    }
                    placeholder="e.g. 1234"
                    className="w-full border rounded-lg p-3 mt-1"
                  />
                </div>
              )}

              <div className="md:col-span-2">
                <label className="text-sm text-gray-600">
                  Tenant Permanent Address
                </label>
                <input
                  value={form.tenantAddress}
                  onChange={(e) =>
                    handleFieldChange("tenantAddress", e.target.value)
                  }
                  placeholder="Enter tenant permanent address"
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              {isPG && (
                <div>
                  <label className="text-sm text-gray-600">PG Name</label>
                  <input
                    value={form.pgName}
                    onChange={(e) =>
                      handleFieldChange("pgName", e.target.value)
                    }
                    placeholder="Enter PG / building name"
                    className="w-full border rounded-lg p-3 mt-1"
                  />
                </div>
              )}

              <div>
                <label className="text-sm text-gray-600">
                  {isPG ? "Room No." : "House Number"}
                </label>
                <input
                  value={form.houseNumber}
                  onChange={(e) =>
                    handleFieldChange("houseNumber", e.target.value)
                  }
                  placeholder={isPG ? "Enter room number" : "Enter house number"}
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              {!isPG && (
                <div>
                  <label className="text-sm text-gray-600">
                    Configuration (e.g. 2BHK / 3BHK, floor)
                  </label>
                  <input
                    value={form.houseConfiguration}
                    onChange={(e) =>
                      handleFieldChange("houseConfiguration", e.target.value)
                    }
                    placeholder="e.g. 2BHK, 1st floor"
                    className="w-full border rounded-lg p-3 mt-1"
                  />
                </div>
              )}

              {isPG && (
                <>
                  <div>
                    <label className="text-sm text-gray-600">Bed No.</label>
                    <input
                      value={form.bedNumber}
                      onChange={(e) =>
                        handleFieldChange("bedNumber", e.target.value)
                      }
                      placeholder="e.g. B2"
                      className="w-full border rounded-lg p-3 mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">
                      Sharing Capacity (Persons)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={form.sharingCapacity}
                      onChange={(e) =>
                        handleFieldChange("sharingCapacity", e.target.value)
                      }
                      placeholder="e.g. 4"
                      className="w-full border rounded-lg p-3 mt-1"
                    />
                  </div>
                </>
              )}

              <div className="md:col-span-2">
                <label className="text-sm text-gray-600">
                  {isPG ? "PG Full Address" : "Full House Address"}
                </label>
                <input
                  value={form.houseAddress}
                  onChange={(e) =>
                    handleFieldChange("houseAddress", e.target.value)
                  }
                  placeholder="Enter full property address"
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">
                  Agreement Period (Months)
                </label>
                <input
                  type="number"
                  min="1"
                  value={form.periodMonths}
                  onChange={(e) => handlePeriodMonthsChange(e.target.value)}
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600">End Date</label>
                <DatePicker
                  selected={form.customEndDate}
                  onChange={(date) => handleFieldChange("customEndDate", date)}
                  dateFormat="dd/MM/yyyy"
                  wrapperClassName="w-full"
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">
                  Refundable Advance / Security Deposit
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.advanceAmount}
                  onChange={(e) =>
                    handleFieldChange("advanceAmount", e.target.value)
                  }
                  placeholder="Enter amount"
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">
                  Monthly Rent Amount
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.rentAmount}
                  onChange={(e) =>
                    handleFieldChange("rentAmount", e.target.value)
                  }
                  placeholder="Enter rent amount"
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">
                  Rent Due Day of Month
                </label>
                <input
                  value={form.rentDate}
                  onChange={(e) =>
                    handleFieldChange("rentDate", e.target.value)
                  }
                  placeholder="e.g. 5th"
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              {!isPG && (
                <>
                  <div>
                    <label className="text-sm text-gray-600">
                      Monthly Maintenance
                    </label>
                    <input
                      value={form.monthlyMaintenance}
                      onChange={(e) =>
                        handleFieldChange("monthlyMaintenance", e.target.value)
                      }
                      placeholder="Rs. 1000 / Included in rent"
                      className="w-full border rounded-lg p-3 mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">
                      Water / Motor Charges
                    </label>
                    <select
                      value={form.waterCharges}
                      onChange={(e) =>
                        handleFieldChange("waterCharges", e.target.value)
                      }
                      className="w-full border rounded-lg p-3 mt-1 bg-white"
                    >
                      <option value="Paid by Tenant">Paid by Tenant</option>
                      <option value="Included">Included</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">
                      Minor Repairs Limit (Rs.)
                    </label>
                    <select
                      value={form.minorRepairsLimit}
                      onChange={(e) =>
                        handleFieldChange("minorRepairsLimit", e.target.value)
                      }
                      className="w-full border rounded-lg p-3 mt-1 bg-white"
                    >
                      <option value="500">500</option>
                      <option value="1000">1000</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">
                      Termination Grace Days (Non-Payment)
                    </label>
                    <select
                      value={form.resTerminationDays}
                      onChange={(e) =>
                        handleFieldChange("resTerminationDays", e.target.value)
                      }
                      className="w-full border rounded-lg p-3 mt-1 bg-white"
                    >
                      <option value="15">15 days</option>
                      <option value="30">30 days</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">
                      Painting / Cleaning Deduction (Rs.)
                    </label>
                    <input
                      value={form.paintingCharges}
                      onChange={(e) =>
                        handleFieldChange("paintingCharges", e.target.value)
                      }
                      placeholder="e.g. 3000"
                      className="w-full border rounded-lg p-3 mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">
                      Secondary ID Proof
                    </label>
                    <input
                      value={form.resSecondaryId}
                      onChange={(e) =>
                        handleFieldChange("resSecondaryId", e.target.value)
                      }
                      placeholder="PAN / Company ID / other proof"
                      className="w-full border rounded-lg p-3 mt-1"
                    />
                  </div>
                </>
              )}

              {isPG && (
                <>
                  <div>
                    <label className="text-sm text-gray-600">
                      Secondary ID Proof
                    </label>
                    <select
                      value={form.secondaryIdType}
                      onChange={(e) =>
                        handleFieldChange("secondaryIdType", e.target.value)
                      }
                      className="w-full border rounded-lg p-3 mt-1 bg-white"
                    >
                      <option value="College ID">College ID</option>
                      <option value="Company ID">Company ID</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-sm text-gray-600 block mb-2">
                      Rent Includes
                    </label>
                    <div className="flex flex-wrap gap-4 rounded-lg border p-3 bg-gray-50">
                      {Object.keys(DEFAULT_RENT_INCLUDES).map((label) => (
                        <label
                          key={label}
                          className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(form.rentIncludes[label])}
                            onChange={() => handleToggleInclude(label)}
                            className="h-4 w-4"
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-sm text-gray-600">
                      Electricity / Extra Charges
                    </label>
                    <input
                      value={form.extraCharges}
                      onChange={(e) =>
                        handleFieldChange("extraCharges", e.target.value)
                      }
                      placeholder="e.g. Rs. 8 per unit for AC rooms"
                      className="w-full border rounded-lg p-3 mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">
                      Notice Period
                    </label>
                    <input
                      value={form.noticePeriod}
                      onChange={(e) =>
                        handleFieldChange("noticePeriod", e.target.value)
                      }
                      placeholder="e.g. 30 days"
                      className="w-full border rounded-lg p-3 mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">
                      Early-Exit Deduction
                    </label>
                    <input
                      value={form.earlyExitDeduction}
                      onChange={(e) =>
                        handleFieldChange("earlyExitDeduction", e.target.value)
                      }
                      placeholder="e.g. one month rent / deposit amount"
                      className="w-full border rounded-lg p-3 mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">
                      Visitor Hours (From)
                    </label>
                    <input
                      value={form.visitorFrom}
                      onChange={(e) =>
                        handleFieldChange("visitorFrom", e.target.value)
                      }
                      placeholder="e.g. 9:00 AM"
                      className="w-full border rounded-lg p-3 mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">
                      Visitor Hours (To)
                    </label>
                    <input
                      value={form.visitorTo}
                      onChange={(e) =>
                        handleFieldChange("visitorTo", e.target.value)
                      }
                      placeholder="e.g. 8:00 PM"
                      className="w-full border rounded-lg p-3 mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">
                      Deposit Refund (Days)
                    </label>
                    <select
                      value={form.refundDays}
                      onChange={(e) =>
                        handleFieldChange("refundDays", e.target.value)
                      }
                      className="w-full border rounded-lg p-3 mt-1 bg-white"
                    >
                      <option value="7">7 days</option>
                      <option value="15">15 days</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">
                      Non-Payment Termination (Days)
                    </label>
                    <select
                      value={form.terminationDays}
                      onChange={(e) =>
                        handleFieldChange("terminationDays", e.target.value)
                      }
                      className="w-full border rounded-lg p-3 mt-1 bg-white"
                    >
                      <option value="7">7 days</option>
                      <option value="15">15 days</option>
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="text-sm text-gray-600">Witness 1</label>
                <input
                  value={form.witness1}
                  onChange={(e) =>
                    handleFieldChange("witness1", e.target.value)
                  }
                  placeholder="Witness 1 name (optional)"
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Witness 2</label>
                <input
                  value={form.witness2}
                  onChange={(e) =>
                    handleFieldChange("witness2", e.target.value)
                  }
                  placeholder="Witness 2 name (optional)"
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </div>
            </div>

            {/* Saved Agreements List */}
            {savedAgreements.length > 0 && (
              <div className="rounded-xl border border-gray-200 p-4 space-y-3">
                <h3 className="text-sm font-semibold text-gray-800">
                  Saved Agreements
                </h3>
                <input
                  ref={replaceInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && replacingId) {
                      handleSignedFileUpload(file, replacingId);
                    }
                  }}
                />
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="border px-3 py-2">Tenant</th>
                        <th className="border px-3 py-2">House / Room</th>
                        <th className="border px-3 py-2">Template</th>
                        <th className="border px-3 py-2">Status</th>
                        <th className="border px-3 py-2">Signed File</th>
                        <th className="border px-3 py-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {savedAgreements.map((agr) => (
                        <tr key={agr._id} className="hover:bg-gray-50">
                          <td className="border px-3 py-2">
                            {agr.tenantName || "-"}
                          </td>
                          <td className="border px-3 py-2">
                            {agr.houseNumber || "-"}
                          </td>
                          <td className="border px-3 py-2">{agr.template}</td>
                          <td className="border px-3 py-2">
                            <span
                              className={`rounded-full px-2 py-0.5 font-semibold ${
                                agr.agreementStatus === "Signed"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {agr.agreementStatus || "Draft"}
                            </span>
                          </td>
                          <td className="border px-3 py-2">
                            {agr.signedDocumentName ? (
                              <div>
                                <p className="font-medium">
                                  {agr.signedDocumentName}
                                </p>
                                <p className="text-[10px] text-gray-500">
                                  {formatDateTime(agr.signedUploadedAt)}
                                </p>
                              </div>
                            ) : (
                              <span className="text-gray-400">None</span>
                            )}
                          </td>
                          <td className="border px-3 py-2">
                            <div className="flex flex-wrap gap-2">
                              {agr.signedDocumentUrl && (
                                <a
                                  href={resolveDocumentUrl(agr.signedDocumentUrl)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-blue-600 hover:underline"
                                >
                                  View / Download
                                </a>
                              )}
                              <button
                                type="button"
                                disabled={uploadingSigned}
                                onClick={() => {
                                  setReplacingId(agr._id);
                                  replaceInputRef.current?.click();
                                }}
                                className="text-emerald-700 hover:underline disabled:opacity-50"
                              >
                                {agr.signedDocumentUrl ? "Replace" : "Upload"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgreementDetails;
