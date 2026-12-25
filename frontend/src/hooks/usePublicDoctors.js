import { useEffect, useState } from "react";
import { listDoctors } from "../services/userService";

/** Approved doctors of all hospitals (no login), mixed so every hospital shows up early in the list. */
export const usePublicDoctors = (hospitals) => {
  const [doctors, setDoctors] = useState([]);
  useEffect(() => {
    if (!hospitals.length) return undefined;
    let cancelled = false;
    Promise.all(hospitals.map((h) => listDoctors(null, h.name))).then((results) => {
      if (cancelled) return;
      const lists = results.map((r) => (r.success ? r.data?.doctors || [] : []).filter((d) => d.isApproved !== false && d.name));
      const longest = Math.max(0, ...lists.map((l) => l.length));
      setDoctors(Array.from({ length: longest }, (_, i) => lists.map((l) => l[i]).filter(Boolean)).flat()
        .map((d) => ({ id: d._id, name: d.name, department: d.department, hospital: d.hospitalName })));
    });
    return () => { cancelled = true; };
  }, [hospitals]);
  return doctors;
};
