import {
  FiHome,
  FiUsers,
  FiFileText,
  FiKey,
  FiDollarSign,
  FiClipboard,
  FiSettings,
} from "react-icons/fi";

export const sidebarMenus = {
  Residential: [
    {
      title: "Dashboard",
      icon: <FiHome />,
      path: "/dashboard",
    },
    {
      title: "Tenant Details",
      icon: <FiUsers />,
      path: "/tenant-details",
    },
    {
      title: "House Details",
      icon: <FiHome />,
      path: "/home-details",
    },
    {
      title: "Agreement Details",
      icon: <FiFileText />,
      path: "/agreement-details",
    },
    {
      title: "Key Handover",
      icon: <FiKey />,
      path: "/welcomekey-handover",
    },
    {
      title: "Rent Payment",
      icon: <FiDollarSign />,
      path: "/rent-payment",
    },
    {
      title: "Reports",
      icon: <FiClipboard />,
      path: "/reports",
    },
  ],

  Commercial: [
    {
      title: "Dashboard",
      icon: <FiHome />,
      path: "/dashboard",
    },
    {
      title: "Property Details",
      icon: <FiHome />,
      path: "/commercial-property",
    },
    {
      title: "Business Tenant",
      icon: <FiUsers />,
      path: "/commercial/tenant",
    },
    {
      title: "Lease Agreement",
      icon: <FiFileText />,
      path: "/commercial/lease",
    },
    {
      title: "KYC Verification",
      icon: <FiClipboard />,
      path: "/commercial/kyc",
    },
  ],

  Hotel: [
    {
      title: "Dashboard",
      icon: <FiHome />,
      path: "/dashboard",
    },
    {
      title: "Rooms",
      icon: <FiHome />,
      path: "/rooms",
    },
    {
      title: "Guests",
      icon: <FiUsers />,
      path: "/guests",
    },
    {
      title: "Check In",
      icon: <FiKey />,
      path: "/checkin",
    },
    {
      title: "Check Out",
      icon: <FiKey />,
      path: "/checkout",
    },
  ],
};
