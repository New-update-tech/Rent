import { useState } from "react";
import PropertyList from "../components/dashboard/PropertyList";
import StatsCard from "../components/dashboard/StatsCard";
import {
  BellIcon,
  BuildingIcon,
  ChevronDownIcon,
  DotGridIcon,
  HelpIcon,
  HomeIcon,
  MenuIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon,
} from "../components/dashboard/DashboardIcons";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";

const profileAvatar =
  "https://www.figma.com/api/mcp/asset/8fe8bc5f-382f-41a5-815f-94ce1e68c574";
const propertyThree =
  "https://www.figma.com/api/mcp/asset/ed35f65a-a72a-4865-9754-c2527cb68a2e";

const sidebarItems = [
  { label: "Home", icon: <HomeIcon /> },
  { label: "Properties", icon: <BuildingIcon /> },
  { label: "Notifications", icon: <BellIcon /> },
  { label: "Profile", icon: <UserIcon /> },
  { label: "Help & Support", icon: <HelpIcon /> },
  { label: "Settings", icon: <SettingsIcon /> },
];

const stats = [
  {
    label: "Total Properties",
    value: "30",
    caption: "Active listings across your portfolio",
    trend: "+12% this month",
    icon: <BuildingIcon className="h-6 w-6" />,
  },
  {
    label: "Filled Units",
    value: "20",
    caption: "Currently occupied properties",
    trend: "+4 new tenants",
    icon: <HomeIcon className="h-6 w-6" />,
  },
  {
    label: "Vacant Units",
    value: "10",
    caption: "Ready for viewings and onboarding",
    trend: "3 urgent follow-ups",
    icon: <DotGridIcon className="h-6 w-6" />,
  },
];

const properties = [
  {
    id: 1,
    name: "Willow Residency",
    location: "Coimbatore, Tamil Nadu",
    status: "Filled",
    units: 12,
    filled: 10,
    vacant: 2,
    revenue: "Rs. 2,40,000",
    image: "/h1.jpg",
  },
  {
    id: 2,
    name: "Maple Court",
    location: "Peelamedu, Coimbatore",
    status: "Vacant",
    units: 8,
    filled: 5,
    vacant: 3,
    revenue: "Rs. 1,48,000",
    image: "/h2.jpg",
  },
  {
    id: 3,
    name: "Oakstone Villa",
    location: "Saibaba Colony, Coimbatore",
    status: "Filled",
    units: 6,
    filled: 5,
    vacant: 1,
    revenue: "Rs. 1,92,000",
    image: propertyThree,
  },
  {
    id: 4,
    name: "Blue Ridge Homes",
    location: "RS Puram, Coimbatore",
    status: "Maintenance",
    units: 4,
    filled: 3,
    vacant: 1,
    revenue: "Rs. 96,000",
    image: "/h1.jpg",
  },
];

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0f172a] text-white">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <div className="lg:sticky lg:top-0 lg:h-screen">
          <div className={`${sidebarOpen ? "block" : "hidden"} lg:block`}>
            <Sidebar
              items={sidebarItems}
              activeItem="Home"
              profile={{
                avatar: profileAvatar,
                name: "Jhon densburgh",
                email: "jhon@gmail.com",
              }}
            />
          </div>
        </div>

        <main className="flex-1">
          <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
            <div className="space-y-8">
              <Header
                title="Dashboard"
                subtitle="Monitor properties, occupancy, and tenant activity from one place."
                profile={{
                  avatar: profileAvatar,
                  name: "Jhon densburgh",
                  role: "Property Manager",
                }}
                onMenuClick={() => setSidebarOpen((open) => !open)}
                actions={{
                  menuIcon: <MenuIcon />,
                  search: (
                    <div className="hidden items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xl md:flex">
                      <SearchIcon className="h-5 w-5 text-slate-400" />
                      <span className="text-sm font-medium text-slate-300">
                        Coimbatore
                      </span>
                      <ChevronDownIcon className="h-5 w-5 text-slate-400" />
                    </div>
                  ),
                }}
              />

              <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {stats.map((stat) => (
                  <StatsCard key={stat.label} stat={stat} />
                ))}
              </section>

              <PropertyList properties={properties} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
