import { useDispatch } from "react-redux";
import { voteStartup } from "../../store/slices/startupSlice";

const StartupCard = ({ startup }) => {
  const dispatch = useDispatch();
  const handleVote = () => dispatch(voteStartup({ startupId: startup.id }));

  return (
    <div className="bg-white rounded-xl shadow-card p-6 hover:shadow-lg flex flex-col gap-2">
      <div className="flex gap-4 items-center mb-2">
        <img src={startup.logo || "/default-logo.png"} alt={startup.name} className="w-10 h-10 object-contain rounded-lg" />
        <div>
          <div className="font-bold text-base">{startup.name}</div>
          <div className="text-xs text-gray-600">{startup.sector} · {startup.city}</div>
        </div>
      </div>
      <div className="text-gray-600 text-sm">{startup.description}</div>
      <button
        onClick={handleVote}
        className="mt-4 w-fit px-3 py-1 rounded bg-red-50 text-red-500 font-semibold flex items-center gap-1 hover:bg-red-100 transition self-end"
      >
        ❤️ {startup.votes || 0}
      </button>
    </div>
  );
};

export default StartupCard;
