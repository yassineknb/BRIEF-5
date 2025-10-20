import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchStartups, addStartup } from "../store/slices/startupSlice";
import { fetchEvents } from "../store/slices/eventSlice";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import EventCard from "../components/common/EventCard";
import { toast } from "react-toastify";

const CLOUD_NAME = "dtaou7xhz";
const UPLOAD_PRESET = "brief05";

export default function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items: startups = [], loading: startupsLoading } = useSelector((state) => state.startups || { items: [], loading: false });
  const { items: events = [], loading: eventsLoading } = useSelector((state) => state.events || { items: [], loading: false });
  const { user } = useSelector((state) => state.auth || {});

  // États UI
  const [showStartupModal, setShowStartupModal] = useState(false);
  const [guestPrompt, setGuestPrompt] = useState(false);
  const [sectorFilter, setSectorFilter] = useState("");
  const [uploading, setUploading] = useState(false);
  const [newStartup, setNewStartup] = useState({
    name: "",
    description: "",
    sector: "",
    city: "",
    website: "",
    image: ""
  });

  // Chargement initial
  useEffect(() => {
    dispatch(fetchStartups()).unwrap().catch(() => {});
    dispatch(fetchEvents()).unwrap().catch(() => {});
  }, [dispatch]);

  // Helper: exige authentification (popup si invité)
  const requireAuth = (fn) => {
    if (!user) { setGuestPrompt(true); return; }
    if (typeof fn === "function") fn();
  };

  // Upload Cloudinary
  async function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.secure_url) {
        setNewStartup((prev) => ({ ...prev, image: data.secure_url }));
        toast.success("Image ajoutée !");
      } else {
        toast.error("Erreur Cloudinary");
      }
    } catch {
      toast.error("Erreur upload Cloudinary");
    } finally {
      setUploading(false);
    }
  }

  // Handlers d'actions
  const handleSectorClick = (sector) =>
    requireAuth(() => navigate(`/startups?sector=${encodeURIComponent(sector)}`));

  const onPublishClick = () =>
    requireAuth(() => setShowStartupModal(true));

  const goAllStartups = () =>
    requireAuth(() => navigate("/startups"));

  const goAllEvents = () =>
    requireAuth(() => navigate("/events"));

  const handleStartupSubmit = (e) => {
    e.preventDefault();
    requireAuth(async () => {
      try {
        await dispatch(addStartup({
          ...newStartup,
          userId: user?.id,
          createdAt: new Date().toISOString(),
          likes: []
        })).unwrap();
        toast.success("Startup publiée");
        setNewStartup({ name: "", description: "", sector: "", city: "", website: "", image: "" });
        setShowStartupModal(false);
      } catch (err) {
        toast.error(err?.message || "Erreur publication");
      }
    });
  };

  // Données dérivées
  const startupOfMonth = useMemo(() => {
    if (!startups?.length) return null;
    return startups.reduce((max, s) => {
      const sLikes = Array.isArray(s.likes) ? s.likes.length : 0;
      const maxLikes = Array.isArray(max.likes) ? max.likes.length : 0;
      return sLikes > maxLikes ? s : max;
    }, startups[0]);
  }, [startups]);

  const upcomingEvents = useMemo(() => (events || []).slice(0, 3), [events]);

  const filteredStartups = useMemo(() => {
    const arr = startups || [];
    const filtered = sectorFilter ? arr.filter(s => s.sector === sectorFilter) : arr;
    return filtered.slice(0, 4);
  }, [startups, sectorFilter]);

  return (
    <div className="min-h-screen font-sans bg-gradient-to-br from-[#f3f6fb] via-[#fde68a] to-[#fee189] flex flex-col">
      <Header />

      {/* HERO */}
      <section className="flex-1 px-4 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              Écosystème d'Innovation
              <br />
              <span className="text-blue-hero">Marocain</span>
            </h1>
            <p className="text-xl text-gray-700 mb-8">
              Découvrez les startups qui révolutionnent le Maroc
            </p>
            <button
              onClick={onPublishClick}
              className="bg-blue-hero text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-600 transition shadow-lg"
            >
              Publier ma startup
            </button>
          </div>

          {/* Secteurs en tendance */}
          <div className="mb-20">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Secteurs en tendance</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
              <div
                className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl p-6 text-center text-white shadow-card hover:shadow-lg transition cursor-pointer"
                onClick={() => handleSectorClick("FinTech")}
              >
                <div className="text-4xl mb-3">💳</div>
                <div className="font-bold text-lg">FinTech</div>
                <div className="text-sm opacity-90">Services financiers innovants</div>
              </div>

              <div
                className="bg-gradient-to-br from-green-400 to-green-600 rounded-2xl p-6 text-center text-white shadow-card hover:shadow-lg transition cursor-pointer"
                onClick={() => handleSectorClick("HealthTech")}
              >
                <div className="text-4xl mb-3">🏥</div>
                <div className="font-bold text-lg">HealthTech</div>
                <div className="text-sm opacity-90">Santé et bien-être</div>
              </div>

              <div
                className="bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl p-6 text-center text-white shadow-card hover:shadow-lg transition cursor-pointer"
                onClick={() => handleSectorClick("E-commerce")}
              >
                <div className="text-4xl mb-3">🛒</div>
                <div className="font-bold text-lg">E-commerce</div>
                <div className="text-sm opacity-90">Commerce en ligne</div>
              </div>

              <div
                className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-6 text-center text-white shadow-card hover:shadow-lg transition cursor-pointer"
                onClick={() => handleSectorClick("AgriTech")}
              >
                <div className="text-4xl mb-3">🌱</div>
                <div className="font-bold text-lg">AgriTech</div>
                <div className="text-sm opacity-90">Agriculture intelligente</div>
              </div>

              <div
                className="bg-gradient-to-br from-red-400 to-pink-600 rounded-2xl p-6 text-center text-white shadow-card hover:shadow-lg transition cursor-pointer"
                onClick={() => handleSectorClick("EdTech")}
              >
                <div className="text-4xl mb-3">📚</div>
                <div className="font-bold text-lg">EdTech</div>
                <div className="text-sm opacity-90">Éducation numérique</div>
              </div>
            </div>
          </div>

          {/* Startup du mois */}
          {startupOfMonth && (
            <div className="bg-white rounded-3xl shadow-card p-8 mb-20">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">🏆 Startup du mois</h2>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-shrink-0">
                  <img
                    src={startupOfMonth.image || startupOfMonth.logo || "/default-logo.png"}
                    alt={startupOfMonth.name}
                    className="w-32 h-32 object-contain rounded-2xl border-4 border-gray-100"
                  />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{startupOfMonth.name}</h3>
                  <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-4">
                    <span className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold">
                      {startupOfMonth.sector}
                    </span>
                    <span className="bg-gray-100 text-gray-700 px-4 py-2 rounded-full text-sm">
                      📍 {startupOfMonth.city}
                    </span>
                    <span className="bg-red-100 text-red-700 px-4 py-2 rounded-full text-sm">
                      ❤️ {startupOfMonth.likes?.length || 0} likes
                    </span>
                  </div>
                  <p className="text-gray-600 mb-6">{startupOfMonth.description}</p>
                </div>
                <div className="flex-shrink-0">
                  <button
                    onClick={goAllStartups}
                    className="bg-blue-hero text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-600 transition shadow-lg"
                  >
                    Découvrir
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Événements à venir - UTILISE EventCard */}
          <div className="mb-20">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">📅 Événements à venir</h2>
              <button
                onClick={goAllEvents}
                className="text-blue-hero hover:text-blue-600 font-semibold"
              >
                Voir tous les événements →
              </button>
            </div>

            {eventsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-64 bg-white/50 rounded-2xl animate-pulse"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {upcomingEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </div>

          {/* Dernières startups */}
          <div className="bg-white rounded-3xl shadow-card p-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">🚀 Dernières Startups</h2>
              <button
                onClick={goAllStartups}
                className="text-blue-hero hover:text-blue-600 font-semibold"
              >
                Voir toutes les startups →
              </button>
            </div>

            {/* Filtre local */}
            <div className="mb-8">
              <select
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-3 bg-white text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tous les secteurs</option>
                <option value="Technology">Technology</option>
                <option value="FinTech">FinTech</option>
                <option value="E-commerce">E-commerce</option>
                <option value="HealthTech">HealthTech</option>
                <option value="AgriTech">AgriTech</option>
                <option value="EdTech">EdTech</option>
              </select>
            </div>

            {startupsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-48 bg-gray-200 rounded-xl animate-pulse"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {filteredStartups.map((startup) => (
                  <div key={startup.id} className="bg-gray-50 rounded-2xl p-6 hover:shadow-md transition border">
                    <div className="flex items-center gap-4 mb-4">
                      <img
                        src={startup.image || startup.logo || "/default-logo.png"}
                        alt={startup.name}
                        className="w-12 h-12 object-contain rounded-lg border"
                      />
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-900">{startup.name}</h3>
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-semibold">
                          {startup.sector}
                        </span>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{startup.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 text-sm">📍 {startup.city}</span>
                      <span className="text-red-500 font-semibold">❤️ {startup.likes?.length || 0}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Modal publier startup */}
      {showStartupModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Publier ma startup</h3>
            <form onSubmit={handleStartupSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Nom de la startup"
                value={newStartup.name}
                onChange={(e) => setNewStartup({...newStartup, name: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <textarea
                placeholder="Description"
                value={newStartup.description}
                onChange={(e) => setNewStartup({...newStartup, description: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 h-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <select
                value={newStartup.sector}
                onChange={(e) => setNewStartup({...newStartup, sector: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Choisir un secteur</option>
                <option value="Technology">Technology</option>
                <option value="FinTech">FinTech</option>
                <option value="E-commerce">E-commerce</option>
                <option value="HealthTech">HealthTech</option>
                <option value="AgriTech">AgriTech</option>
                <option value="EdTech">EdTech</option>
              </select>
              <input
                type="text"
                placeholder="Ville"
                value={newStartup.city}
                onChange={(e) => setNewStartup({...newStartup, city: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="url"
                placeholder="Site web (optionnel)"
                value={newStartup.website}
                onChange={(e) => setNewStartup({...newStartup, website: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              
              {/* Upload Cloudinary */}
              <label className="font-medium text-sm">Logo ou image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {uploading && <div className="text-xs text-blue-600">Upload en cours...</div>}
              {newStartup.image && (
                <img
                  src={newStartup.image}
                  alt="aperçu"
                  className="w-20 h-20 object-cover rounded mt-2"
                />
              )}

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowStartupModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-hero text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition"
                >
                  Publier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Popup invité */}
      {guestPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="text-xl font-bold mb-2">Inscription requise</h3>
            <p className="text-gray-600 mb-5">Veuillez créer un compte ou vous connecter pour continuer.</p>
            <div className="flex gap-3">
              <button
                onClick={() => navigate("/register")}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
              >
                S'inscrire
              </button>
              <button
                onClick={() => navigate("/login")}
                className="flex-1 border py-2 rounded-lg hover:bg-gray-50"
              >
                Se connecter
              </button>
            </div>
            <button
              onClick={() => setGuestPrompt(false)}
              className="mt-4 w-full text-sm text-gray-500 hover:text-gray-700"
            >
              Plus tard
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
