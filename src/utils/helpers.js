export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

export const formatDateTime = (dateString) => {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export const truncateText = (text, maxLength = 100) => {
  if (text.length <= maxLength) return text
  return text.substr(0, maxLength) + '...'
}

export const generateId = () => {
  return Date.now() + Math.random().toString(36).substr(2, 9)
}

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export const getInitials = (name) => {
  return name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .join('')
    .slice(0, 2)
}

export const isUpcoming = (dateString) => {
  return new Date(dateString) > new Date()
}

export const getSectorEmoji = (sector) => {
  const emojis = {
    'FinTech': '💳',
    'E-commerce': '🛒',
    'HealthTech': '🏥',
    'EdTech': '📚',
    'AgriTech': '🌱',
    'CleanTech': '♻️',
    'Gaming': '🎮',
    'IA': '🤖',
    'Blockchain': '⛓️'
  }
  return emojis[sector] || '🚀'
}
