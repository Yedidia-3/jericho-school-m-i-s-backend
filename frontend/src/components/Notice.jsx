function Notice({ message, tone }) {
  if (!message) {
    return null
  }
  const toneClass = tone === 'ok' ? 'bg-laurel text-white' : 'bg-burgundy text-white'
  return (
    <p className={`mb-4 border-4 border-ink px-4 py-3 font-black ${toneClass}`}>{message}</p>
  )
}

export default Notice
