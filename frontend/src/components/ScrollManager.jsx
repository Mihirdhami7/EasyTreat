import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { NAV } from "../constants/siteContent";

const positions = new Map(); // where the reader was on each visited page

/** New page: go to the top (or to the #section). Back/forward: return to where the reader was. Also sets the tab title. */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    const save = () => positions.set(key, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [key]);

  useEffect(() => {
    const page = NAV.find((n) => n.to === pathname && n.to !== "/");
    document.title = page ? `${page.label} | EasyTreat` : "EasyTreat | Healthcare made simple for hospitals and patients";
    const target = hash && document.getElementById(hash.slice(1));
    const saved = type === "POP" ? positions.get(key) : undefined;
    const go = () => {
      if (saved === undefined && target) target.scrollIntoView();
      else window.scrollTo({ top: saved ?? 0, behavior: "instant" });
    };
    go();
    if (!target && !saved) return undefined;
    // live data that is still loading changes the page height: keep the place until the reader takes over
    const follow = new ResizeObserver(go);
    const stop = () => follow.disconnect();
    const events = ["wheel", "touchstart", "keydown", "pointerdown"];
    follow.observe(document.body);
    events.forEach((e) => window.addEventListener(e, stop, { once: true, passive: true }));
    const timer = setTimeout(stop, 8000);
    return () => {
      stop();
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, stop));
    };
  }, [pathname, hash, key, type]);
  return null;
}
