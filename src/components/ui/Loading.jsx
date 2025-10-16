const Loading = ({ size = 'md', text = 'Chargement...' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  }

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className={`loading-spinner ${sizes[size]} mb-4`}></div>
      <p className="text-gray-600">{text}</p>
    </div>
  )
}

export default Loading
