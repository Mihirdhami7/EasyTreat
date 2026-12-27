import { Link } from "react-router-dom";
import Logo from "../ui/Logo";
import { AUDIENCES, CONTACT_PATH, NAV } from "../../constants/siteContent";

const LINK = "hover:text-white hover:underline underline-offset-4";
const COLUMNS = [
  { title: "Who it is for", links: AUDIENCES.map((a) => ({ to: `/features#${a.id}`, label: a.label })) },
  { title: "Explore", links: [...NAV, { to: "/#about", label: "About us" }, { to: "/#help", label: "Questions" }, { to: CONTACT_PATH, label: "Contact us" }] },
  { title: "Account", links: [{ to: "/login", label: "Log in" }, { to: "/register", label: "Sign up" }, { to: "/forgot-password", label: "Reset password" }] },
];

export default function Footer() {
  return (
    <footer className="bg-[#0d1117] text-slate-300">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 sm:pt-12 pb-6">
        <div className="grid grid-cols-2 md:grid-cols-[1.8fr_1fr_1fr_1fr] gap-8 sm:gap-10">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-block rounded-xl bg-white dark:bg-white px-3 py-2"><Logo onLight /></Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed">Healthcare made simple for hospitals and patients.</p>
          </div>
          {COLUMNS.map((c, i) => (
            <nav key={c.title} aria-label={c.title} className={i === 1 ? "row-span-2 md:row-span-1" : ""}>
              <h2 className="font-bold text-white">{c.title}</h2>
              <ul className="mt-4 space-y-2 text-sm">{c.links.map((l) => <li key={l.label}><Link to={l.to} className={LINK}>{l.label}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="mt-8 pt-5 border-t border-white/15 flex flex-wrap justify-between gap-3 text-xs">
          <p>© {new Date().getFullYear()} EasyTreat. All rights reserved.</p>
          <p>Demo version</p>
        </div>
      </div>
    </footer>
  );
}
