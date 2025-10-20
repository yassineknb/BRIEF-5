import { useDispatch, useSelector } from "react-redux";
import { toggleLikeStartup } from "../../store/slices/startupSlice";
import { toast } from "react-toastify";

const StartupCard = ({ startup }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth || {});

  const isLiked = Array.isArray(startup.likes) && startup.likes.includes(user?.id);

  const handleToggleLike = () => {
    if (!user) {
      toast.error("Connectez-vous pour aimer une startup");
      return;
    }
    dispatch(toggleLikeStartup({ id: startup.id, userId: user.id }))
      .unwrap()
      .catch(() => toast.error("Erreur like !"));
  };

  return (
    <div className="bg-white rounded-xl shadow-card p-6 hover:shadow-lg flex flex-col gap-4">
      {/* Image en haut, pleine largeur */}
      <div className="w-full h-40 flex items-center justify-center bg-gray-50 rounded-lg overflow-hidden">
        <img 
          src={startup.image || startup.logo || "/default-logo.png"} 
          alt={startup.name} 
          className="w-full h-full object-contain p-4"
        />
      </div>

      {/* Infos startup */}
      <div>
        <div className="font-bold text-lg text-gray-900 mb-1">{startup.name}</div>
        <div className="text-sm text-gray-600">{startup.sector} · {startup.city}</div>
      </div>

      {/* Description */}
      <div className="text-gray-600 text-sm flex-1 line-clamp-3">{startup.description}</div>

      {/* Bouton like */}
      <button
        onClick={handleToggleLike}
        className={`mt-2 w-fit px-4 py-2 rounded-lg font-semibold flex items-center gap-2 
        ${isLiked ? "bg-red-100 text-red-500" : "bg-gray-100 text-gray-400"}
        hover:bg-red-200 transition self-end`}
      >
        <span className={`text-xl ${isLiked ? "text-red-500" : "text-gray-400"} transition`}>
          ❤️
        </span>
        <span className="text-sm">{Array.isArray(startup.likes) ? startup.likes.length : 0}</span>
      </button>
    </div>
  );
};

export default StartupCard;
