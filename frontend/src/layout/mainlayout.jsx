import { useLocation } from "react-router-dom";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import ScrollManager from "../components/ScrollManager";
import Routers from "../routes/Routers";
import { SidebarProvider } from "../context/SidebarContext";

// Logged-in areas use a full-height app layout (sidebar + scrolling content), so the
// public marketing footer is only shown on public pages (home, login, register, ...).
const APP_AREAS = ["/patient", "/doctor", "/admin", "/supplier", "/superadmin"];

const Layout = () => {
  const { pathname } = useLocation();
  const inAppArea = APP_AREAS.some((area) => pathname === area || pathname.startsWith(`${area}/`));

  return (
    <SidebarProvider>
      {!inAppArea && <ScrollManager />}
      <Header wide={inAppArea} />
      <main>
        <Routers />
      </main>
      {!inAppArea && <Footer />}
    </SidebarProvider>
  );
};

export default Layout;
