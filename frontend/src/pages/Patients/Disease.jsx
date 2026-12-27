import { useEffect, useMemo, useState } from 'react';
import { listDiseases } from "../../services/diseaseService";
import { pickList } from "../../services/apiClient";
import Slidebar from "../../components/Sidebar";
import { diseaseImage } from "../../constants/images";

// Static health tips (general guidance, not patient data)
const HEALTH_TIPS = [
  { icon: "💧", tip: "Drink at least 8 glasses of water daily." },
  { icon: "🚶", tip: "Take a 30-minute walk for heart health." },
  { icon: "😴", tip: "Get 7–9 hours of sleep for recovery." },
  { icon: "🥦", tip: "Eat vegetables and fruits every meal." },
  { icon: "🧘", tip: "5 minutes of deep breathing reduces stress." },
];

const Disease = () => {
  const [activeTab, setActiveTab] = useState("disease");
  const [selectedDepartment, setSelectedDepartment] = useState("all");

  // Disease catalogue from the backend (GET /api/diseases/), grouped by department.
  const [catalogue, setCatalogue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await listDiseases();
      if (cancelled) return;
      if (result.success) setCatalogue(pickList(result, "diseases"));
      else setError(result.message);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const diseases = useMemo(
    () =>
      catalogue.reduce((groups, d) => {
        (groups[d.department] = groups[d.department] || []).push(d);
        return groups;
      }, {}),
    [catalogue]
  );

  const getDisplayedDiseases = () =>
    selectedDepartment === "all" ? catalogue : diseases[selectedDepartment] || [];

  return (
    <div className="flex h-dvh pt-16 overflow-hidden bg-gray-50 dark:bg-gray-900">
      <Slidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div className="page-body">
        <h2 className="page-title mb-4 flex items-center">
          Common Diseases & Conditions
        </h2>

        {/* Daily health tips (moved here from the patient dashboard) */}
        <div className="card mb-4">
          <h3 className="section-title mb-3">Daily Health Tips</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2">
            {HEALTH_TIPS.map(({ icon, tip }) => (
              <div key={tip} className="bg-gradient-to-br from-blue-50 to-green-50 rounded-xl px-3 py-2 flex items-center gap-3">
                <div className="text-xl shrink-0">{icon}</div>
                <p className="text-xs text-gray-600 leading-snug">{tip}</p>
              </div>
            ))}
          </div>
        </div>

         {/* Department Tabs */}
        <div className="no-scrollbar flex gap-2 sm:gap-3 mb-3 overflow-x-auto py-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          <button
            onClick={() => setSelectedDepartment("all")}
            className={`shrink-0 whitespace-nowrap btn-size border transition-all duration-300 ${
              selectedDepartment === "all"
                ? "bg-blue-500 text-white border-blue-600 shadow-md"
                : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
            }`}
          >
            All Departments
          </button>
          {Object.keys(diseases).map((department) => (
            <button
              key={department}
              onClick={() => setSelectedDepartment(department)}
              className={`shrink-0 whitespace-nowrap btn-size border transition-all duration-300 ${
                selectedDepartment === department
                  ? "bg-blue-500 text-white border-blue-600 shadow-md"
                  : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {department.charAt(0).toUpperCase() + department.slice(1)}
            </button>
          ))}
        </div>

        {loading && <p className="text-gray-500 py-6 text-center">Loading diseases…</p>}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
            <p className="text-red-700">{error}</p>
          </div>
        )}
        {!loading && !error && catalogue.length === 0 && (
          <p className="text-gray-500 py-6 text-center">No disease information available yet.</p>
        )}

        {/* Disease Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-ui">
          {getDisplayedDiseases().map((disease) => (
            <div key={disease.id} className="bg-white rounded-xl shadow-sm hover:shadow-md overflow-hidden transition-shadow border border-blue-100 hover:border-green-200">
              {/* Disease Image */}
              <div className="h-32 sm:h-36 bg-gradient-to-r from-blue-100 to-green-100">
                {diseaseImage(disease) ? (
                  <img
                    src={diseaseImage(disease)}
                    loading="lazy"
                    alt={disease.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-blue-700">
                    {disease.name}
                  </div>
                )}
              </div>

              {/* Disease Content */}
              <div className="p-4">
                <h3 className="text-base font-bold mb-1 text-blue-700">{disease.name}</h3>
                <p className="text-sm text-gray-600 mb-3">{disease.description}</p>

                {/* Symptoms */}
                <h4 className="text-xs font-semibold mb-1.5 text-green-700">Common Symptoms</h4>
                <ul className="flex flex-wrap gap-1.5">
                  {(disease.symptoms || []).map((symptom) => (
                    <li key={symptom} className="px-2 py-0.5 rounded-full text-xs text-gray-700 bg-blue-50">{symptom}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Disease;
