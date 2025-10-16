import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchForumMessages,
  addForumMessage,
  deleteForumMessage,
  blockForumUser
} from "../store/slices/forumSlice";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { toast } from "react-toastify";

const Forum = () => {
  const dispatch = useDispatch();
  const { messages = [], loading } = useSelector((state) => state.forum || {});
  const { user } = useSelector((state) => state.auth || {});
  const [message, setMessage] = useState("");

  useEffect(() => {
    dispatch(fetchForumMessages());
  }, [dispatch]);

  const sortedMessages = useMemo(() => {
    // Si tu n'as pas de date ISO, on garde l'ordre courant; sinon, trie par createdAt desc
    return [...(messages || [])]; 
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user) return toast.error("Veuillez vous connecter pour publier.");
    if (!message.trim()) return;
    if (user?.status === "blocked") {
      return toast.error("Votre compte est bloqué, vous ne pouvez pas publier.");
    }
    const payload = {
      name: user.name,
      avatar: user.avatar || "",
      authorId: user.id,
      time: new Date().toLocaleString(), // ou createdAt si tu le gères
      message,
      likes: 0
    };
    dispatch(addForumMessage(payload))
      .unwrap()
      .then(() => {
        toast.success("Message publié");
        setMessage("");
      })
      .catch((err) => toast.error(err?.message || "Erreur lors de la publication"));
  };

  const handleDelete = (id) => {
    if (!window.confirm("Supprimer ce message ?")) return;
    dispatch(deleteForumMessage(id))
      .unwrap()
      .then(() => toast.success("Message supprimé"))
      .catch((err) => toast.error(err?.message || "Erreur de suppression"));
  };

  const handleBlockUser = (authorId) => {
    if (!window.confirm("Bloquer cet utilisateur du forum ?")) return;
    dispatch(blockForumUser(authorId))
      .unwrap()
      .then(() => toast.success("Utilisateur bloqué"))
      .catch((err) => toast.error(err?.message || "Erreur de blocage"));
  };

  return (
    <div className="min-h-screen bg-gray-bg font-sans flex flex-col">
      <Header />
      <main className="flex-1 max-w-3xl mx-auto px-2 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Discussions</h1>

        {user && (
          <form onSubmit={handleSubmit} className="flex gap-3 mb-8">
            <input
              type="text"
              placeholder={user?.status === "blocked" ? "Compte bloqué" : "Écrire un message..."}
              value={message}
              disabled={user?.status === "blocked"}
              onChange={e => setMessage(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg disabled:bg-gray-100"
            />
            <button
              type="submit"
              disabled={user?.status === "blocked" || !message.trim()}
              className="bg-blue-hero text-white px-6 py-2 rounded-lg disabled:opacity-60"
            >
              Publier
            </button>
          </form>
        )}

        <div className="space-y-6">
          {loading && <div>Chargement...</div>}

          {!loading && sortedMessages.length === 0 && (
            <div className="text-gray-500">Aucun message pour le moment.</div>
          )}

          {!loading && sortedMessages.map(msg => (
            <div key={msg.id} className="bg-white rounded-xl shadow p-4 flex gap-4 items-start relative group">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                {msg.name?.charAt(0) || "U"}
              </div>
              <div className="flex-1">
                <div className="font-bold">{msg.name}</div>
                <div className="text-gray-600 break-words">{msg.message}</div>
                <div className="text-xs text-gray-400 mt-1">{msg.time}</div>
              </div>

              {(user?.isAdmin || msg.authorId === user?.id) && (
                <div className="flex flex-col gap-2 items-end ml-2">
                  <button
                    onClick={() => handleDelete(msg.id)}
                    className="text-xs text-red-500 px-2 py-1 hover:underline rounded"
                  >
                    Supprimer
                  </button>
                  {user?.isAdmin && (
                    <button
                      onClick={() => handleBlockUser(msg.authorId)}
                      className="text-xs text-yellow-600 px-2 py-1 hover:underline rounded"
                    >
                      Bloquer auteur
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Forum;
