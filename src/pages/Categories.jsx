import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCategories,
  addCategory,
  updateCategory,
  deleteCategory
} from "../store/slices/categoriesSlice";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { toast } from "react-toastify";

export default function Categories() {
  const dispatch = useDispatch();
  const { categories = [], loading } = useSelector(state => state.categories || { categories: [], loading: false });

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [editingCategory, setEditingCategory] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  useEffect(() => {
    dispatch(fetchCategories())
      .unwrap()
      .catch(e => toast.error(e?.message || "Erreur chargement catégories"));
  }, [dispatch]);

  const sortedCategories = useMemo(() => {
    return [...categories].sort((a, b) => a.name.localeCompare(b.name));
  }, [categories]);

  function handleAddClick() {
    setEditingCategory(null);
    setForm({ name: "", description: "" });
    setShowForm(true);
  }

  function handleEdit(category) {
    setEditingCategory(category);
    setForm({ name: category.name || "", description: category.description || "" });
    setShowForm(true);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleDelete(categoryId) {
    if (!window.confirm("Supprimer cette catégorie ?")) return;
    try {
      setActionLoadingId(categoryId);
      await dispatch(deleteCategory(categoryId)).unwrap();
      toast.success("Catégorie supprimée");
    } catch (e) {
      toast.error(e?.message || "Erreur suppression");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Le nom est requis");
    try {
      if (editingCategory) {
        setActionLoadingId(editingCategory.id);
        await dispatch(updateCategory({ id: editingCategory.id, ...form })).unwrap();
        toast.success("Catégorie mise à jour");
      } else {
        setActionLoadingId("create");
        await dispatch(addCategory(form)).unwrap();
        toast.success("Catégorie créée");
      }
      setShowForm(false);
      setForm({ name: "", description: "" });
      setEditingCategory(null);
    } catch (e) {
      toast.error(e?.message || "Erreur d’enregistrement");
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-gray-bg font-sans flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-2 md:px-4">
        <div className="py-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Catégories / Secteurs</h1>

          <div className="mb-6">
            <button
              className="bg-blue-hero text-white px-4 py-2 rounded-lg font-medium"
              onClick={handleAddClick}
              disabled={loading}
            >
              + Ajouter une catégorie
            </button>

            {showForm && (
              <form
                onSubmit={handleSubmit}
                className="bg-white p-4 rounded shadow flex flex-col gap-2 max-w-md mt-4"
              >
                <input
                  name="name"
                  placeholder="Nom"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="p-2 border rounded"
                />
                <textarea
                  name="description"
                  placeholder="Description"
                  value={form.description}
                  onChange={handleChange}
                  className="p-2 border rounded"
                  rows={3}
                />
                <div className="flex gap-2 mt-2">
                  <button
                    type="submit"
                    className="bg-green-500 text-white px-3 py-1 rounded"
                    disabled={actionLoadingId !== null}
                  >
                    {editingCategory ? "Modifier" : "Créer"}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowForm(false); setEditingCategory(null); }}
                    className="bg-gray-300 px-3 py-1 rounded"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Liste des catégories */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loading ? (
              <div>Chargement…</div>
            ) : sortedCategories && sortedCategories.length > 0 ? (
              sortedCategories.map(cat => {
                const disabled = actionLoadingId === cat.id;
                return (
                  <div key={cat.id} className="bg-white rounded p-3 shadow flex flex-col gap-1 relative group">
                    <div className="font-bold text-lg">{cat.name}</div>
                    <div className="text-sm text-gray-600">{cat.description}</div>
                    <div className="absolute top-2 right-2 flex gap-2 opacity-90 group-hover:opacity-100">
                      <button
                        className="bg-yellow-400 px-2 py-1 rounded text-xs"
                        onClick={() => handleEdit(cat)}
                        disabled={disabled}
                      >
                        Modifier
                      </button>
                      <button
                        className="bg-red-400 px-2 py-1 rounded text-xs"
                        onClick={() => handleDelete(cat.id)}
                        disabled={disabled}
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-gray-600">Aucune catégorie</div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
