import { useLocation, useNavigate } from "react-router-dom";
import { FiHome, FiUsers, FiUserPlus, FiFileText, FiCalendar, FiUser, FiPackage, FiTruck, FiDollarSign, FiSettings } from "react-icons/fi";
import PropTypes from "prop-types";
import { useAuthStorage } from "../hooks/useAuthStorage";
import { useSidebar } from "../context/SidebarContext";


// Sidebar Navigation Items for Different User Types
const slidebars = {
  admin: [
    { icon: FiHome, label: "Dashboard", value: "home" },
    { icon: FiUserPlus, label: "Reception", value: "reception" },
    { icon: FiUserPlus, label: "Products", value: "product" },
    { icon: FiUsers, label: "Departments", value: "department" }, 
    { icon: FiUsers, label: "GiveMedicine", value: "givemedicine" }, 
    { icon: FiUser, label: "Profile", value: "profile" },
  ],
  doctor: [
    { icon: FiHome, label: "Home", value: "home" },
    { icon: FiCalendar, label: "Appointments", value: "appointments" },
    { icon: FiPackage, label: "Medical Products", value: "medical_products" },
    { icon: FiUser, label: "Profile", value: "profile" },
  ],
  patient: [
    { icon: FiHome, label: "Home", value: "home" },
    { icon: FiCalendar, label: "Appointments", value: "appointments" },
    { icon: FiFileText, label: "Disease", value: "disease" },
    { icon: FiUser, label: "Profile", value: "profile" },
  ],
  supplier: [
    { icon: FiHome, label: "Dashboard", value: "home" },
    { icon: FiPackage, label: "Products", value: "suppproduct" },
    { icon: FiTruck, label: "Orders", value: "orders" },
    { icon: FiUser, label: "Profile", value: "profile" },
  ],
  superadmin: [
    { icon: FiHome, label: "Dashboard", value: "home" },
    { icon: FiFileText, label: "Hospitals", value: "hospitals" },
    { icon: FiTruck, label: "Suppliers", value: "suppliers" },
    { icon: FiDollarSign, label: "Finance", value: "finance" },
    { icon: FiSettings, label: "Settings", value: "settings" },
    { icon: FiUser, label: "Profile", value: "profile" },
  ],
};

// Phones / tablets: a drawer that slides in under the header. Large screens: a fixed column.
const DRAWER = "fixed top-16 bottom-0 left-0 z-40 w-72 max-w-[85vw] transition-[transform,visibility] duration-200 lg:static lg:z-auto lg:w-64 lg:max-w-none lg:h-full lg:shrink-0 lg:visible lg:translate-x-0 lg:transition-none";

// Generate Navigation Link Based on User Type
const getLinkPath = (userType, value) => {
  // "home" = the role's landing dashboard (e.g. /patient)
  if (value === "home") {
    return `/${userType.toLowerCase()}`;
  }
  // Special case for profile links - remove email param
  if (value === "profile") {
    return `/${userType.toLowerCase()}/profile`;
  }
  return `/${userType.toLowerCase()}/${value}`;
};


function Slidebar({ activeTab = "dashboard", setActiveTab = () => {}, userType: userTypeProp }) {
  const { userType: authUserType, isAuthenticated } = useAuthStorage();
  const navigate = useNavigate();
  const { open, close } = useSidebar();
  const { pathname } = useLocation();

  // Logged-in role is the source of truth; the prop is only a fallback hint.
  const userType = authUserType || userTypeProp || null;
  const currentUserType = userType?.toLowerCase() || "patient";
  const navItems = slidebars[currentUserType] || [];
  
  // If not authenticated or userType not loaded yet, show minimal sidebar
  if (!isAuthenticated || !userType) {
    return (
      <aside className="hidden lg:flex w-64 shrink-0 h-full bg-white shadow-md dark:bg-gray-800 flex-col items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </aside>
    );
  }


  
  const handleNavigation = (path, value) => {
    // Prevent default navigation
    const allowedPaths = {
      doctor: ['home', 'appointments', 'medical_products','profile',],
      patient: ['home', 'appointments', 'disease', 'profile'],
      admin: ['home', 'reception', 'product', 'department', 'givemedicine', 'profile'],
      supplier: ['home', 'suppproduct', 'orders', 'profile'],
      superadmin: ['home', 'hospitals', 'suppliers', 'finance', 'settings', 'profile']
    };

    // Validate currentUserType exists and has allowed paths
    if (allowedPaths[currentUserType] && allowedPaths[currentUserType].includes(value)) {
      close();
      setActiveTab(value);
      navigate(path);
    } else {
      console.error(`Navigation to ${path} not allowed for ${currentUserType}. Allowed paths: ${allowedPaths[currentUserType]?.join(', ')}`);
    }
  };

  


  // Highlight the item matching the current URL; fall back to the page's activeTab.
  const currentPath = pathname.replace(/\/$/, "");
  const urlMatchesItem = navItems.some((n) => getLinkPath(currentUserType, n.value) === currentPath);

  return (
    <>
      {open && <div className="fixed inset-0 top-16 z-30 bg-black/50 lg:hidden" onClick={close} aria-hidden="true" />}
      <aside
        id="app-sidebar"
        className={`${DRAWER} ${open ? "translate-x-0" : "-translate-x-full invisible"} bg-white shadow-md dark:bg-gray-800 flex flex-col`}
      >
        <nav className="py-4 flex-1 overflow-y-auto" aria-label="Dashboard menu">
          {navItems.map((item) => {
            const linkPath = getLinkPath(currentUserType, item.value);
            const isActive = urlMatchesItem ? currentPath === linkPath : activeTab === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-current={isActive ? "page" : undefined}
                className={`w-full flex items-center px-4 py-3 text-left text-gray-700 dark:text-gray-300 ${
                  isActive
                    ? "bg-blue-100 dark:bg-blue-900 border-r-4 border-blue-600"
                    : "hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
                onClick={() => handleNavigation(linkPath, item.value)}
              >
                <item.icon className="w-5 h-5 mr-3 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

// Define Prop Types for Validation
Slidebar.propTypes = {
  activeTab: PropTypes.string,
  setActiveTab: PropTypes.func,
  userType: PropTypes.string,
};

export default Slidebar;
