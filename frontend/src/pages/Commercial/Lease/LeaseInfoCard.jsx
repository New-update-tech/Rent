const LeaseInfoCard = ({ title, children }) => {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-bold mb-5 border-b pb-3">{title}</h2>

      {children}
    </div>
  );
};

export default LeaseInfoCard;
