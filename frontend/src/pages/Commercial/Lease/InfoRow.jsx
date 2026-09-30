const InfoRow = ({ label, value }) => {
  return (
    <div className="flex justify-between py-2 border-b">
      <span className="text-gray-500">{label}</span>

      <span className="font-semibold">{value || "-"}</span>
    </div>
  );
};

export default InfoRow;
