import { useEffect, useState } from "react";
import { getProperties } from "../../../services/commercialPropertyService";

const MaintenanceForm = ({
  onSubmit,
  initialData = {},
  buttonText = "Save Expense",
}) => {
  const [properties, setProperties] = useState([]);

  const [formData, setFormData] = useState({
    propertyId: initialData.propertyId || "",
    expenseTitle: initialData.expenseTitle || "",
    category: initialData.category || "General",
    amount: initialData.amount || "",
    expenseDate: initialData.expenseDate?.substring(0, 10) || "",
    remarks: initialData.remarks || "",
  });

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const { data } = await getProperties();

      if (data.success) {
        setProperties(data.properties);
      }
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    setFormData({
      propertyId: initialData.propertyId?._id || initialData.propertyId || "",
      expenseTitle: initialData.expenseTitle || "",
      category: initialData.category || "General",
      amount: initialData.amount || "",
      expenseDate: initialData.expenseDate?.substring(0, 10) || "",
      remarks: initialData.remarks || "",
    });
  }, [initialData]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const submitHandler = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={submitHandler} className="space-y-5">
      <select
        name="propertyId"
        value={formData.propertyId}
        onChange={handleChange}
        className="w-full border rounded-lg p-3"
        required
      >
        <option value="">Select Property</option>

        {properties.map((property) => (
          <option key={property._id} value={property._id}>
            {property.propertyName}
          </option>
        ))}
      </select>

      <input
        type="text"
        name="expenseTitle"
        placeholder="Expense Title"
        value={formData.expenseTitle}
        onChange={handleChange}
        className="w-full border rounded-lg p-3"
        required
      />

      <select
        name="category"
        value={formData.category}
        onChange={handleChange}
        className="w-full border rounded-lg p-3"
      >
        <option>General</option>
        <option>Electrical</option>
        <option>Plumbing</option>
        <option>Painting</option>
        <option>Cleaning</option>
        <option>Security</option>
        <option>Lift</option>
        <option>Water</option>
      </select>

      <input
        type="number"
        name="amount"
        placeholder="Amount"
        value={formData.amount}
        onChange={handleChange}
        className="w-full border rounded-lg p-3"
        required
      />

      <input
        type="date"
        name="expenseDate"
        value={formData.expenseDate}
        onChange={handleChange}
        className="w-full border rounded-lg p-3"
      />

      <textarea
        rows={4}
        name="remarks"
        placeholder="Remarks"
        value={formData.remarks}
        onChange={handleChange}
        className="w-full border rounded-lg p-3"
      />

      <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg">
        {buttonText}
      </button>
    </form>
  );
};

export default MaintenanceForm;
