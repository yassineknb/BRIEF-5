const Card = ({ children, className = '', hover = true }) => {
  return (
    <div className={`bg-white rounded-xl shadow-lg ${hover ? 'hover:shadow-xl' : ''} transition-all duration-300 ${className}`}>
      {children}
    </div>
  )
}

export default Card
