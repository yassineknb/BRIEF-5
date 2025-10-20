import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { fetchEvents, removeParticipant, addParticipant } from "../store/slices/eventSlice";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { toast } from "react-toastify";

export default function MyEvents() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth || {});
  const { items: events = [], loading } = useSelector((s) => s.events || { items: [], loading: false });

  useEffect(() => {
    dispatch(fetchEvents())
      .unwrap()
      .catch((e) => console.error(e));
  }, [dispatch]);

  const myEvents = useMemo(() => {
    if (!user) return [];
    return (events || []).filter(ev => (ev.participants || []).includes(user.id));
  }, [events, user]);

  const handleLeave = async (eventId) => {
    if (!user) return navigate("/login");
    if (!window.confirm("Se désinscrire de cet événement ?")) return;
    try {
      await dispatch(removeParticipant({ eventId, userId: user.id })).unwrap();
      toast.success("Désinscription confirmée");
    } catch (e) {
      toast.error(e?.message || "Erreur de désinscription");
    }
  };

  const handleJoin = async (eventId) => {
    if (!user) return navigate("/login");
    try {
      await dispatch(addParticipant({ eventId, userId: user.id })).unwrap();
      toast.success("Inscription confirmée");
    } catch (e) {
      toast.error(e?.message || "Erreur d'inscription");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-bg font-sans flex flex-col">
        <Header />
        <main className="flex-1 max-w-3xl mx-auto px-4 py-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Mes événements</h1>
          <p className="text-gray-600 mb-6">Veuillez vous connecter pour voir vos inscriptions.</p>
          <Link
            to="/login"
            className="inline-block bg-blue-hero text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-600 transition"
          >
            Se connecter
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-bg font-sans flex flex-col">
      <Header />
      <main className="flex-1 max-w-5xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Mes événements</h1>
          <button
            onClick={() => navigate("/events")}
            className="text-blue-hero hover:text-blue-600 font-semibold"
          >
            Parcourir les événements →
          </button>
        </div>

        {loading && <div className="text-gray-500">Chargement…</div>}

        {!loading && myEvents.length === 0 && (
          <div className="bg-white rounded-xl shadow p-6 text-gray-600">
            Vous n'êtes inscrit à aucun événement pour le moment.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {myEvents.map((ev) => {
            const isJoined = (ev.participants || []).includes(user.id);
            return (
              <div key={ev.id} className="bg-white rounded-xl shadow p-5 flex flex-col gap-4">
                {/* Image de l'événement */}
                <div className="w-full h-40 flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg overflow-hidden">
                  <img
                    src={ev.image || "/api/placeholder/400/200"}
                    alt={ev.title || 'Événement'}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-lg font-bold text-gray-900">{ev.title}</div>
                    <div className="text-sm text-gray-500">{ev.type}</div>
                  </div>
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-semibold">
                    {ev.city || ev.location || "—"}
                  </span>
                </div>
                
                <div className="text-sm text-gray-600">📅 {ev.date}</div>
                <p className="text-gray-700 text-sm line-clamp-3">{ev.description}</p>

                <div className="flex gap-2 mt-auto">
                  {isJoined ? (
                    <button
                      onClick={() => handleLeave(ev.id)}
                      className="px-4 py-2 rounded bg-red-500 hover:bg-red-600 text-white text-sm font-medium"
                    >
                      Se désinscrire
                    </button>
                  ) : (
                    <button
                      onClick={() => handleJoin(ev.id)}
                      className="px-4 py-2 rounded bg-blue-hero hover:bg-blue-600 text-white text-sm font-medium"
                    >
                      S'inscrire
                    </button>
                  )}
                  <button
                    onClick={() => navigate("/events")}
                    className="px-4 py-2 rounded border text-sm hover:bg-gray-50"
                  >
                    Détails
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
