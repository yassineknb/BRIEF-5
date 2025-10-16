import { useDispatch, useSelector } from 'react-redux'
import { joinEvent, leaveEvent } from '../../store/slices/eventSlice'

const EventCard = ({ event }) => {
  const dispatch = useDispatch()
  const { user, isAuthenticated } = useSelector((state) => state.auth || {})
  
  if (!event) return null;

  const isParticipant = user && event.participants && event.participants.some(p => p.userId === user.id)
  
  const handleJoinEvent = async () => {
    if (!isAuthenticated) {
      alert('Vous devez être connecté pour participer')
      return
    }

    try {
      if (isParticipant) {
        await dispatch(leaveEvent({ eventId: event.id, userId: user.id })).unwrap()
      } else {
        await dispatch(joinEvent({ 
          eventId: event.id, 
          userId: user.id, 
          userName: user.name 
        })).unwrap()
      }
    } catch (error) {
      console.error('Erreur lors de l\'inscription:', error)
    }
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-card flex flex-col hover:shadow-lg transition">
      <img
        src={event.image || "/api/placeholder/400/200"}
        alt={event.title || 'Événement'}
        className="w-full h-36 object-cover rounded-xl mb-4"
      />
      <div className="flex items-center text-blue-hero text-sm mb-2">
        <span className="mr-2">📅</span>
        {event.date || 'Date à définir'}
      </div>
      <div className="font-semibold mb-1 text-gray-900">{event.title || 'Titre de l\'événement'}</div>
      <div className="text-gray-500 text-sm mb-2">{event.description || 'Description'}</div>
      <div className="text-xs text-gray-400 mb-2">{event.location || 'Lieu'}</div>
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-400">
          {event.participants ? event.participants.length : 0} participant{event.participants?.length > 1 ? 's' : ''}
        </span>
        <button
          onClick={handleJoinEvent}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            isParticipant
              ? 'bg-red-50 text-red-600 hover:bg-red-100'
              : 'bg-blue-hero text-white hover:bg-blue-600'
          }`}
        >
          {isParticipant ? 'Quitter' : 'S\'inscrire'}
        </button>
      </div>
    </div>
  );
};

export default EventCard;
