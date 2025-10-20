import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchStartups,
  addStartup,
  updateStartup,
  deleteStartup,
  validateStartup,
} from "../store/slices/startupSlice";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import StartupCard from "../components/common/StartupCard";
import { toast } from "react-toastify";
import { useSearchParams } from "react-router-dom";

const CLOUD_NAME = "dtaou7xhz";
const UPLOAD_PRESET = "brief05";

const SECTORS = ["Technology", "FinTech", "E-commerce", "HealthTech", "AgriTech", "EdTech", "Autre"];

export default function Startups() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth || {});
  const startups = useSelector((s) => s.startups?.items || []);
  const loading = useSelector((s) => s.startups?.loading);

  const [searchParams, setSearchParams] = useSearchParams();
  const sectorParam = searchParams.get("sector") || "";

  const [showForm, setShowForm] = useState(false);
  const [editingStartup, setEditingStartup] = useState(null);
  const [form, setForm] = useState({
    name: "",
    sector: "",
    city: "",
    description: "",
    website: "",
    image: "",
  });
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Chargement initial
  useEffect(() => {
    dispatch(fetchStartups())
      .unwrap()
      .catch((e) => toast.error(e?.message || "Erreur chargement startups"));
  }, [dispatch]);

  // Non-admin: une seule startup
  const myStartup = useMemo(
    () => (user && !user?.isAdmin ? startups.find((s) => s.userId === user.id) : null),
    [user, startups]
  );

  // Filtrage par secteur
  const visibleStartups = useMemo(() => {
    if (!sectorParam) return startups;
    return startups.filter((s) => s.sector === sectorParam);
  }, [startups, sectorParam]);

  // Helpers
  const onField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  const openForm = (startup = null) => {
    setEditingStartup(startup);
    setForm(
      startup
        ? {
            name: startup.name || "",
            sector: startup.sector || "",
            city: startup.city || "",
            description: startup.description || "",
            website: startup.website || "",
            image: startup.image || "",
          }
        : { name: "", sector: "", city: "", description: "", website: "", image: "" }
    );
    setShowForm(true);
  };

  // Upload Cloudinary
  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", UPLOAD_PRESET);

    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (data.secure_url) {
        setForm((p) => ({ ...p, image: data.secure_url }));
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

  // Actions admin
  const handleValidate = async (id) => {
    try {
      setActionLoadingId(id);
      await dispatch(validateStartup(id)).unwrap();
      toast.success("Startup validée");
    } catch (e) {
      toast.error(e?.message || "Erreur validation");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette startup ?")) return;
    try {
      setActionLoadingId(id);
      await dispatch(deleteStartup(id)).unwrap();
      toast.success("Startup supprimée");
    } catch (e) {
      toast.error(e?.message || "Erreur suppression");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Créer / Mettre à jour
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingStartup) {
        setActionLoadingId(editingStartup.id);
        await dispatch(updateStartup({ id: editingStartup.id, ...form })).unwrap();
        toast.success("Startup mise à jour");
      } else {
        const payload = user && !user.isAdmin ? { ...form, userId: user.id } : form;
        setActionLoadingId("create");
        await dispatch(addStartup(payload)).unwrap();
        toast.success("Startup créée");
      }
      setShowForm(false);
      setForm({ name: "", sector: "", city: "", description: "", website: "", image: "" });
      setEditingStartup(null);
    } catch (e) {
      toast.error(e?.message || "Erreur d'enregistrement");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Filtre secteur <-> URL
  const handleSectorSelect = (e) => {
    const val = e.target.value;
    if (val) setSearchParams({ sector: val }, { replace: false });
    else setSearchParams({}, { replace: false });
  };
  const clearSectorFilter = () => setSearchParams({}, { replace: false });

  const canCreate = !(myStartup && !user?.isAdmin);
  const buttonLabel = myStartup && !user?.isAdmin ? "Vous avez déjà créé une startup" : "+ Ajouter une startup";

  return (
    <div className="min-h-screen bg-gray-bg font-sans flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl mx-auto px-2 md:px-4">
        <div className="py-10">
          {/* Titre + Filtres */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">Startups</h1>
              {sectorParam && (
                <div className="text-sm text-gray-600">
                  Filtre:{" "}
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold">{sectorParam}</span>
                  <button onClick={clearSectorFilter} className="ml-2 underline hover:text-blue-700">
                    Effacer
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <label className="text-sm text-gray-600">Secteur</label>
              <select
                value={sectorParam}
                onChange={handleSectorSelect}
                className="border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tous</option>
                {SECTORS.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>

              <button
                className="bg-blue-hero text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-600 transition disabled:opacity-60"
                disabled={!canCreate || loading}
                onClick={() => openForm(null)}
              >
                {buttonLabel}
              </button>
            </div>
          </div>

          {/* Formulaire */}
          {showForm && (
            <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow flex flex-col gap-2 w-full max-w-xl mb-6">
              <input
                name="name"
                placeholder="Nom"
                value={form.name}
                onChange={onField("name")}
                required
                className="p-2 border rounded"
              />

              <select
                name="sector"
                value={form.sector}
                onChange={onField("sector")}
                required
                className="p-2 border rounded"
              >
                <option value="">Choisir un secteur</option>
                {SECTORS.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>

              <input
                name="city"
                placeholder="Ville"
                value={form.city}
                onChange={onField("city")}
                required
                className="p-2 border rounded"
              />

              <input
                name="website"
                placeholder="Site web"
                value={form.website}
                onChange={onField("website")}
                className="p-2 border rounded"
              />

              <label className="font-medium text-sm mt-2">Logo ou image</label>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="p-2 border rounded" />
              {uploading && <div className="text-xs text-blue-600 mt-2">Upload...</div>}
              {form.image && <img src={form.image} alt="aperçu" className="w-20 h-20 object-cover rounded mt-2" />}

              <textarea
                name="description"
                placeholder="Description"
                value={form.description}
                onChange={onField("description")}
                required
                className="p-2 border rounded"
                rows={4}
              />

              <div className="flex gap-2 mt-2">
                <button
                  type="submit"
                  className="bg-green-500 text-white px-3 py-1 rounded disabled:opacity-60"
                  disabled={actionLoadingId !== null}
                >
                  {editingStartup ? "Mettre à jour" : "Créer"}
                </button>
                <button
                  type="button"
                  className="bg-gray-300 px-3 py-1 rounded"
                  onClick={() => {
                    setShowForm(false);
                    setEditingStartup(null);
                  }}
                >
                  Annuler
                </button>
              </div>
            </form>
          )}

          {/* Grille startups */}
          {loading && <div className="text-gray-500">Chargement…</div>}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-2">
            {!loading && visibleStartups.length === 0 && (
              <div className="text-gray-600">
                {sectorParam ? `Aucune startup dans ${sectorParam}.` : "Aucune startup."}
              </div>
            )}

            {!loading &&
              visibleStartups.map((startup) => {
                const disabled = actionLoadingId === startup.id;
                const canEditDelete = user?.isAdmin || startup.userId === user?.id;
                const canValidate = user?.isAdmin && startup.status !== "validated";

                return (
                  <div key={startup.id} className="relative group">
                    <StartupCard startup={startup} />

                    {canEditDelete && (
                      <div className="absolute top-2 right-2 flex gap-2 opacity-90 group-hover:opacity-100">
                        <button
                          className="bg-yellow-400 px-2 py-1 rounded text-xs disabled:opacity-60"
                          onClick={() => openForm(startup)}
                          disabled={disabled}
                        >
                          Modifier
                        </button>
                        <button
                          className="bg-red-400 px-2 py-1 rounded text-xs disabled:opacity-60"
                          onClick={() => handleDelete(startup.id)}
                          disabled={disabled}
                        >
                          Supprimer
                        </button>
                      </div>
                    )}

                    {canValidate && (
                      <button
                        className="absolute bottom-2 right-2 bg-green-600 text-white px-2 py-1 rounded text-xs disabled:opacity-60"
                        onClick={() => handleValidate(startup.id)}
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
