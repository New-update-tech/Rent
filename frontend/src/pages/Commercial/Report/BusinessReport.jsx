import { useEffect, useState } from "react";
import PageHeader from "../../../components/common/PageHeader";
import SummaryCards from "../../../components/commercial/Report/SummaryCards";
import { getCommercialDashboard } from "../../../services/commercialReportService";
import RecentPaymentTable from "../../../../src/components/commercial/Report/RecentPaymentTable";
import OccupancyChart from "../../../components/commercial/Report/OccupancyChart";
import RentTrendChart from "../../../components/commercial/Report/RentTrendChart";
import exportBusinessReportPDF from "../../../utils/exportBusinessReportPDF";
import RevenueChart from "./RevenueChart";
import exportBusinessReportExcel from "../../../utils/exportBusinessReportExcel";
import toast from "react-hot-toast";
import useApi from "../../../hook/useApi.js";

const BusinessReport = () => {
  const [dashboard, setDashboard] = useState(null);
  const api = useApi();

  const fetchDashboard = async () => {
    try {
      const { data } = await getCommercialDashboard(api);

      if (data.success) {
        setDashboard(data.data);
      }
    } catch (error) {
      console.log(error);
      toast.error("Unable to load dashboard");
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (!dashboard) return null;

  return (
    <div className="p-6">
      <PageHeader
        title="Business Report"
        subtitle="Commercial Property Analytics Dashboard"
        breadcrumbItems={[
          { label: "Commercial", path: "/commercial/dashboard" },
          { label: "Business Report" },
        ]}
      />

      <div className="flex justify-end mb-6 gap-2">
        <button
          onClick={() => exportBusinessReportPDF(dashboard)}
          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg"
        >
          📄 Export PDF
        </button>
        <button
          onClick={() => exportBusinessReportExcel(dashboard)}
          className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg"
        >
          📊 Export Excel
        </button>
      </div>

      <SummaryCards dashboard={dashboard} />

      <RevenueChart revenue={dashboard.revenueChart || []} />
      <OccupancyChart
        occupied={dashboard.occupiedProperties}
        vacant={dashboard.vacantProperties}
      />
      <RentTrendChart trend={dashboard.rentTrend || []} />

      <RecentPaymentTable payments={dashboard.recentPayments} />
    </div>
  );
};

export default BusinessReport;
