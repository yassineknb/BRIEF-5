import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchEvents,
  addEvent,
  updateEvent,
  deleteEvent,
  validateEvent
} from "../store/slices/eventSlice";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import EventCard from "../components/common/EventCard";
import { toast } from "react-toastify";

const CLOUD_NAME = "dtaou7xhz";
const UPLOAD_PRESET = "brief05";

export default function Events() {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth || {});
  const { items: events = [], loading } = useSelector((state) => state.events || { items: [], loading: false });
  const startups = useSelector((state) => state.startups.items || []);

  const myStartup = useMemo(() => {
    return user ? startups.find(s => s.userId === user.id) : null;
  }, [user, startups]);

  // Formulaire ajout / edit
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [form, setForm] = useState({
    title: "",
    type: "",
    date: "",
    city: "",
    image: "",
    description: ""
  });
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    dispatch(fetchEvents())
      .unwrap()
      .catch(e => toast.error(e?.message || "Erreur chargement événements"));
  }, [dispatch]);

  function handleAddClick() {
    setEditingEvent(null);
    setForm({ title: "", type: "", date: "", city: "", image: "", description: "" });
    setShowForm(true);
  }

  function handleEdit(event) {
    setEditingEvent(event);
    setForm({
      title: event.title || "",
      type: event.type || "",
      date: event.date || "",
      city: event.city || "",
      image: event.image || "",
      description: event.description || ""
    });
    setShowForm(true);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Cloudinary : Upload image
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
        setForm((prev) => ({ ...prev, image: data.secure_url }));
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

  async function handleValidate(eventId) {
    try {
      setActionLoadingId(eventId);
      await dispatch(validateEvent(eventId)).unwrap();
      toast.success("Événement validé");
    } catch (e) {
      toast.error(e?.message || "Erreur validation");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleDelete(eventId) {
    if (!window.confirm("Voulez-vous vraiment supprimer cet événement ?")) return;
    try {
      setActionLoadingId(eventId);
      await dispatch(deleteEvent(eventId)).unwrap();
      toast.success("Événement supprimé");
    } catch (e) {
      toast.error(e?.message || "Erreur suppression");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingEvent) {
        setActionLoadingId(editingEvent.id);
        await dispatch(updateEvent({ id: editingEvent.id, ...form })).unwrap();
        toast.success("Événement mis à jour");
      } else {
        if (!myStartup && !user?.isAdmin) {
          return toast.error("Créez d'abord votre startup pour publier un événement.");
        }
        const payload = {
          ...form,
          ...(user && !user.isAdmin ? { startupId: myStartup.id } : {})
        };
        setActionLoadingId("create");
        await dispatch(addEvent(payload)).unwrap();
        toast.success("Événement créé");
      }
      setShowForm(false);
      setForm({ title: "", type: "", date: "", city: "", image: "", description: "" });
      setEditingEvent(null);
    } catch (e) {
      toast.error(e?.message || "Erreur d'enregistrement");
    } finally {
      setActionLoadingId(null);
    }
  }

  const canCreate = !!user && (user.isAdmin || !!myStartup);
  const buttonLabel = !myStartup && !user?.isAdmin ? "Créez d'abord votre startup" : "+ Ajouter un événement";

  return (
    <div className="min-h-screen bg-gray-bg font-sans flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl mx-auto px-2 md:px-4">
        <div className="py-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Événements</h1>
          <div className="flex items-center gap-5 mb-6">
            <button
              className="bg-blue-hero text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-600 transition disabled:opacity-60"
              disabled={!canCreate || loading}
              onClick={handleAddClick}
            >
              {buttonLabel}
            </button>

            {showForm && (
              <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow flex flex-col gap-2 w-full max-w-xl">
                <input name="title" placeholder="Titre" value={form.title} onChange={handleChange} required className="p-2 border rounded" />

                {/* Sélecteur de type */}
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  required
                  className="p-2 border rounded"
                >
                  <option value="">Choisir le type d'événement</option>
                  <option value="Conférence">Conférence</option>
                  <option value="Meetup">Meetup</option>
                  <option value="Webinaire">Webinaire</option>
                  <option value="Atelier">Atelier</option>
                  <option value="Hackathon">Hackathon</option>
                  <option value="Salon">Salon</option>
                  <option value="Autre">Autre</option>
                </select>

                <input
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                  className="p-2 border rounded"
                />

                <input name="city" placeholder="Ville" value={form.city} onChange={handleChange} required className="p-2 border rounded" />

                {/* Upload image Cloudinary */}
                <label className="font-medium text-sm mt-2">Image (facultatif)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="p-2 border rounded"
                />
                {uploading && <div className="text-xs text-blue-600 mt-2">Upload...</div>}
                {form.image && (
                  <img
                    src={form.image}
                    alt="aperçu"
                    className="w-24 h-24 object-cover rounded mt-2"
                  />
                )}

                <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} required className="p-2 border rounded" rows={4} />
                <div className="flex gap-2 mt-2">
                  <button
                    type="submit"
                    className="bg-green-500 text-white px-3 py-1 rounded disabled:opacity-60"
                    disabled={actionLoadingId !== null}
                  >
                    {editingEvent ? "Mettre à jour" : "Créer"}
                  </button>
                  <button type="button" className="bg-gray-300 px-3 py-1 rounded" onClick={() => setShowForm(false)}>
                    Annuler
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
            {loading && <div className="text-gray-500">Chargement…</div>}
            {!loading && events && events.length === 0 && (
              <div className="text-gray-600">Aucun événement.</div>
            )}
            {!loading && events && events.map((event) => {
              const disabled = actionLoadingId === event.id;
              const isOwner = !!myStartup && event.startupId === myStartup.id;
              const canEditDelete = user?.isAdmin || isOwner;
              const canValidate = user?.isAdmin && event.status !== "validated";

              return (
                <div key={event.id} className="relative group">
                  <EventCard event={event} />

                  {canEditDelete && (
                    <div className="absolute top-2 right-2 flex gap-2 opacity-90 group-hover:opacity-100 z-10">
                      <button
                        className="bg-yellow-400 px-2 py-1 rounded text-xs disabled:opacity-60"
                        onClick={() => handleEdit(event)}
                        disabled={disabled}
                      >
                        Modifier
                      </button>
                      <button
                        className="bg-red-400 px-2 py-1 rounded text-xs disabled:opacity-60"
                        onClick={() => handleDelete(event.id)}
                        disabled={disabled}
                      >
                        Supprimer
                      </button>
                    </div>
                  )}

                  {canValidate && (
                    <button
                      className="absolute bottom-2 right-2 bg-green-600 text-white px-2 py-1 rounded text-xs disabled:opacity-60 z-10"
                      onClick={() => handleValidate(event.id)}
                      disabled={disabled}
                    >
                      Valider
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
