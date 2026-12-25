import { useEffect, useState } from "react";
import { listHospitals } from "../services/hospitalService";
import { listDiseases } from "../services/diseaseService";
import { getPublicSettings } from "../services/superAdminService";
import { pickList } from "../services/apiClient";

/** Live values for the public home page (no login). A part that fails to load stays empty. */
export const usePublicStats = () => {
  const [data, setData] = useState({ loading: true, hospitals: [], diseases: [], bookingFee: null });

  useEffect(() => {
    let cancelled = false;
    Promise.all([listHospitals(), listDiseases(), getPublicSettings()]).then(([hospitals, diseases, settings]) => {
      if (cancelled) return;
      setData({
        loading: false,
        hospitals: hospitals.success ? pickList(hospitals, "hospitals") : [],
        diseases: diseases.success ? pickList(diseases, "diseases") : [],
        bookingFee: settings.success ? settings.data?.bookingFee ?? null : null,
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return data;
};
