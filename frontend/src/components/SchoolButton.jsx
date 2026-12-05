function SchoolButton({ buttonLabel, buttonAction, type = 'button' }) {
  return (
    <button
      type={type}
      onClick={buttonAction}
      className="border-4 border-ink bg-burgundy px-4 py-2 font-black uppercase text-white shadow-[4px_4px_0_0_#002765] active:translate-x-1 active:translate-y-1 active:shadow-none"
    >
      {buttonLabel}
    </button>
  )
}

export default SchoolButton
