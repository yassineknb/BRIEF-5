import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUsers,
  updateUserRole,
  deleteUser,
  validateUser,
  disableUser
} from "../store/slices/authSlice";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { toast } from "react-toastify";

export default function Users() {
  const dispatch = useDispatch();
  const { users = [], loading } = useSelector(state => state.auth || { users: [], loading: false });
  const [actionLoadingId, setActionLoadingId] = useState(null); // pour désactiver les boutons par user

  useEffect(() => {
    dispatch(fetchUsers())
      .unwrap()
      .catch(e => toast.error(e?.message || "Erreur chargement utilisateurs"));
  }, [dispatch]);

  // Tri optionnel: Admins d'abord
  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => {
      const aw = a.isAdmin ? 0 : 1;
      const bw = b.isAdmin ? 0 : 1;
      return aw - bw;
    });
  }, [users]);

  async function handleRoleChange(userId, role) {
    try {
      setActionLoadingId(userId);
      await dispatch(updateUserRole({ id: userId, role })).unwrap();
      toast.success("Rôle mis à jour");
    } catch (e) {
      toast.error(e?.message || "Erreur mise à jour");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleDelete(userId) {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    try {
      setActionLoadingId(userId);
      await dispatch(deleteUser(userId)).unwrap();
      toast.success("Utilisateur supprimé");
    } catch (e) {
      toast.error(e?.message || "Erreur suppression");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleValidate(userId) {
    try {
      setActionLoadingId(userId);
      await dispatch(validateUser(userId)).unwrap();
      toast.success("Utilisateur validé");
    } catch (e) {
      toast.error(e?.message || "Erreur validation");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleDisable(userId) {
    if (!window.confirm("Désactiver cet utilisateur ?")) return;
    try {
      setActionLoadingId(userId);
      await dispatch(disableUser(userId)).unwrap();
      toast.success("Utilisateur désactivé");
    } catch (e) {
      toast.error(e?.message || "Erreur désactivation");
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-gray-bg font-sans flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl mx-auto px-2 md:px-4">
        <div className="py-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Utilisateurs</h1>

          {loading && (
            <div className="text-gray-500 mb-4">Chargement…</div>
          )}

          {!loading && sortedUsers.length === 0 && (
            <div className="text-gray-600">Aucun utilisateur trouvé</div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sortedUsers.map(user => {
              const disabled = actionLoadingId === user.id || loading;
              return (
                <div key={user.id} className="bg-white rounded-xl p-4 shadow border flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={user.avatar || "https://randomuser.me/api/portraits/men/75.jpg"}
                      alt=""
                      className="w-10 h-10 rounded-full border"
                    />
                    <div>
                      <div className="font-bold text-lg">{user.name || user.email}</div>
                      <div className="text-xs text-gray-500">{user.email}</div>
                    </div>
                  </div>

                  <div className="text-sm text-gray-700">
                    Rôle:
                    <select
                      disabled={disabled}
                      value={user.role}
                      onChange={e => handleRoleChange(user.id, e.target.value)}
                      className="ml-2 p-1 border rounded bg-white"
                    >
                      <option value="Visiteur">Visiteur</option>
                      <option value="Startup">Startup</option>
                      <option value="Investisseur">Investisseur</option>
                      <option value="Admin">Admin</option>
                    </select>
                    {user.isAdmin && <span className="ml-2 text-xs text-blue-600">(admin)</span>}
                  </div>

                  <div className="text-xs text-gray-500">
                    Status: <span className="font-medium">{user.status || "active"}</span>
                  </div>

                  <div className="flex gap-2 mt-1">
                    <button
                      disabled={disabled}
                      className="bg-green-500 hover:bg-green-600 disabled:opacity-50 px-2 py-1 rounded text-xs text-white"
                      onClick={() => handleValidate(user.id)}
                    >
                      Valider
                    </button>
                    <button
                      disabled={disabled}
                      className="bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 px-2 py-1 rounded text-xs text-white"
                      onClick={() => handleDisable(user.id)}
                    >
                      Désactiver
                    </button>
                    <button
                      disabled={disabled}
                      className="bg-red-500 hover:bg-red-600 disabled:opacity-50 px-2 py-1 rounded text-xs text-white"
                      onClick={() => handleDelete(user.id)}
                    >
                      Supprimer
                    </button>
                  </div>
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
