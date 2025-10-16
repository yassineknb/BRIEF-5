import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../../store/slices/authSlice";
import { useNavigate, Link, useLocation } from "react-router-dom";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import { toast } from "react-toastify";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading } = useSelector((state) => state.auth || {});
  const [form, setForm] = useState({ email: "", password: "" });
  const [localError, setLocalError] = useState("");

  // Si ProtectedRoute a redirigé ici, il a passé la route d'origine dans state.from
  const from = location.state?.from?.pathname || null;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    try {
      const user = await dispatch(
        loginUser({ email: form.email.trim(), password: form.password })
      ).unwrap();

      toast.success("Connexion réussie");

      // Priorité 1: si on venait d'une route protégée, y retourner
      if (from) {
        navigate(from, { replace: true });
        return;
      }

      // Priorité 2: admin -> dashboard, sinon -> accueil
      const isAdmin = user?.isAdmin || user?.role === "Admin";
      navigate(isAdmin ? "/dashboard" : "/", { replace: true });
    } catch (err) {
      const msg = err?.message || "Identifiants invalides";
      setLocalError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#f3f6fb] via-[#fde68a] to-[#fee189]">
      <Header />
      <main className="flex-1 flex items-center justify-center">
        <form className="bg-white p-8 rounded-2xl shadow-card max-w-md w-full mx-4" onSubmit={handleSubmit}>
          <h1 className="text-2xl font-bold text-center mb-6">Connexion</h1>

          <input
            name="email"
            type="email"
            onChange={handleChange}
            value={form.email}
            placeholder="Email"
            className="w-full px-4 py-2 border rounded-lg mb-4"
            required
          />

          <input
            name="password"
            type="password"
            onChange={handleChange}
            value={form.password}
            placeholder="Mot de passe"
            className="w-full px-4 py-2 border rounded-lg mb-2"
            required
          />

          {localError && <div className="text-red-600 text-sm mb-3">{localError}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-hero text-white py-2 rounded-lg font-medium disabled:opacity-60"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>

          <div className="text-sm text-gray-600 mt-4 text-center">
            Pas de compte ? <Link className="text-blue-600" to="/register">Créer un compte</Link>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
};

export default Login;
