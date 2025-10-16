import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../../store/slices/authSlice";
import { useNavigate } from "react-router-dom";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth || {});
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Les mots de passe ne correspondent pas");
      return;
    }
    try {
      await dispatch(registerUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: "user"
      })).unwrap();
      navigate("/");
    } catch (error) {
      // Optionnel : gestion message d'erreur ici
    }
  };

  return (
    <div className="min-h-screen font-sans bg-gradient-to-br from-[#f3f6fb] via-[#fde68a] to-[#fee189] flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center">
        {/* Logo & titre */}
        <div className="flex flex-col items-center mb-8">
          <div className="rounded-full bg-blue-hero w-14 h-14 flex items-center justify-center mb-4 shadow-lg">
            <svg width="28" height="28" fill="white" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16"/></svg>
          </div>
          <div className="font-bold text-xl text-gray-900">MoroccoTech</div>
          <div className="text-gray-500 text-sm">Innovation Platform</div>
        </div>
        <div className="bg-white rounded-2xl shadow-card w-full max-w-md mx-auto px-10 py-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Créer un compte</h1>
            <p className="text-gray-500 text-sm">Rejoignez l'écosystème d'innovation marocain</p>
          </div>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-1">Nom complet</label>
              <div className="flex items-center px-3 border border-gray-200 rounded-lg focus-within:border-blue-hero">
                <span className="text-gray-400 mr-3">👤</span>
                <input 
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Votre nom complet" 
                  className="flex-1 py-2 focus:outline-none bg-transparent"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Email</label>
              <div className="flex items-center px-3 border border-gray-200 rounded-lg focus-within:border-blue-hero">
                <span className="text-gray-400 mr-3">📧</span>
                <input 
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="votre@email.com" 
                  className="flex-1 py-2 focus:outline-none bg-transparent"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Mot de passe</label>
              <div className="flex items-center px-3 border border-gray-200 rounded-lg focus-within:border-blue-hero">
                <span className="text-gray-400 mr-3">🔑</span>
                <input 
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Choisissez un mot de passe" 
                  className="flex-1 py-2 focus:outline-none bg-transparent"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Confirmer le mot de passe</label>
              <div className="flex items-center px-3 border border-gray-200 rounded-lg focus-within:border-blue-hero">
                <span className="text-gray-400 mr-3">🔑</span>
                <input 
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirmez votre mot de passe" 
                  className="flex-1 py-2 focus:outline-none bg-transparent"
                  required
                />
              </div>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-blue-hero text-white py-2 rounded-lg font-semibold hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {loading ? "Création..." : "Créer mon compte"}
            </button>
          </form>
          <div className="my-8 flex items-center">
            <div className="flex-1 h-px bg-gray-200"></div>
            <span className="px-4 text-gray-400 text-sm">ou</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>
          <button className="w-full flex items-center justify-center gap-2 border border-gray-200 rounded-lg py-2 mb-3 font-semibold hover:bg-gray-100 transition">
            <span className="text-red-500">G</span> S'inscrire avec Google
          </button>
          <button className="w-full flex items-center justify-center gap-2 border border-gray-200 rounded-lg py-2 font-semibold hover:bg-gray-100 transition">
            <span className="text-blue-700">in</span> S'inscrire avec LinkedIn
          </button>
          <div className="text-center mt-6">
            <p className="text-gray-500 text-sm">
              Vous avez déjà un compte ?{" "}
              <button 
                onClick={() => navigate("/login")}
                className="text-blue-hero hover:underline font-semibold"
              >
                Se connecter
              </button>
            </p>
          </div>
        </div>
        <div className="text-xs text-gray-500 mt-6 text-center">
          Empowering Moroccan innovation ecosystem
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Register;
