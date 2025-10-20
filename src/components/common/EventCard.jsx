import { useDispatch, useSelector } from 'react-redux'
import { addParticipant, removeParticipant } from '../../store/slices/eventSlice'
import { toast } from 'react-toastify'

const EventCard = ({ event }) => {
  const dispatch = useDispatch()
  const { user, isAuthenticated } = useSelector((state) => state.auth || {})
  
  if (!event) return null;

  const isParticipant = user && event.participants && event.participants.includes(user.id)
  
  const handleJoinEvent = async () => {
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour participer à un événement')
      return
    }

    try {
      if (isParticipant) {
        await dispatch(removeParticipant({ eventId: event.id, userId: user.id })).unwrap()
        toast.success('Vous avez quitté l\'événement')
      } else {
        await dispatch(addParticipant({ 
          eventId: event.id, 
          userId: user.id
        })).unwrap()
        toast.success('Inscription confirmée !')
      }
    } catch (error) {
      toast.error('Erreur lors de l\'inscription')
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-card p-6 hover:shadow-lg flex flex-col gap-4">
      {/* Image en haut, pleine largeur */}
      <div className="w-full h-40 flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg overflow-hidden">
        <img
          src={event.image || "/api/placeholder/400/200"}
          alt={event.title || 'Événement'}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Type d'événement */}
      <div className="flex items-center justify-between">
        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">
          {event.type || 'Événement'}
        </span>
        <span className="text-xs text-gray-500">
          👥 {event.participants ? event.participants.length : 0} participant{event.participants?.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Titre et date */}
      <div>
        <h3 className="font-bold text-lg text-gray-900 mb-2">{event.title || 'Titre de l\'événement'}</h3>
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
          <span className="flex items-center gap-1">
            📅 {event.date || 'Date à définir'}
          </span>
          <span className="flex items-center gap-1">
            📍 {event.city || event.location || 'Lieu'}
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-gray-600 text-sm flex-1 line-clamp-2">{event.description || 'Description de l\'événement'}</p>

      {/* Bouton inscription/quitter */}
      <button
        onClick={handleJoinEvent}
        className={`w-full py-3 rounded-lg font-semibold transition-colors ${
          isParticipant
            ? 'bg-red-50 text-red-600 hover:bg-red-100'
            : 'bg-blue-hero text-white hover:bg-blue-600'
        }`}
      >
        {isParticipant ? '❌ Quitter l\'événement' : '✅ S\'inscrire'}
      </button>
    </div>
  );
};

export default EventCard;
