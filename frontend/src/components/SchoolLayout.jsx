import { NavLink } from 'react-router'

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/pupils', label: 'Pupils' },
  { to: '/teachers', label: 'Teachers' },
  { to: '/subjects', label: 'Subjects' },
  { to: '/classrooms', label: 'Classrooms' },
  { to: '/assessments', label: 'Assessments' },
  { to: '/report-entries', label: 'Report entries' },
]

function SchoolLayout({ children }) {
  return (
    <div className="min-h-screen bg-canvas text-ink md:flex">
      <aside className="border-b-4 border-ink bg-navy text-white md:min-h-screen md:w-72 md:border-r-4 md:border-b-0">
        <div className="flex items-center gap-3 border-b-4 border-sun px-4 py-4">
          <img
            src="/jericho-logo.png"
            alt="Jericho School"
            className="h-16 w-16 border-4 border-sun bg-transparent object-contain shadow-[4px_4px_0_0_#ffc300]"
          />
          <div>
            <p className="text-lg font-black uppercase leading-tight">Jericho School</p>
            <p className="text-xs font-bold uppercase text-sun">Management System</p>
          </div>
        </div>
        <nav className="flex flex-col gap-3 p-4">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                `border-4 px-3 py-2 text-left font-black uppercase no-underline shadow-[4px_4px_0_0_#000] ${
                  isActive ? 'border-ink bg-sun text-ink' : 'border-white bg-white text-navy'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  )
}

export default SchoolLayout
