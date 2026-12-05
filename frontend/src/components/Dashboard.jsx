import { useEffect, useState } from 'react'
import { api, errorMessage } from '../api'
import Notice from './Notice'
import SchoolLayout from './SchoolLayout'

const cards = [
  { key: 'pupils', label: 'Pupils' },
  { key: 'teachers', label: 'Teachers' },
  { key: 'freeClassrooms', label: 'Free classrooms' },
  { key: 'assessmentsToday', label: 'Assessments today' },
  { key: 'planned', label: 'Planned' },
  { key: 'reportEntries', label: 'Report entries' },
]

function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    api.get('/api/dashboard/summary')
      .then((response) => setSummary(response.data))
      .catch((error) => setMessage(errorMessage(error, 'Could not load the dashboard')))
  }, [])

  return (
    <SchoolLayout>
      <h1 className="mb-6 text-4xl font-black uppercase text-ink">Dashboard</h1>
      <Notice message={message} tone="bad" />
      <section className="mb-6 border-4 border-ink bg-ink p-6 text-white shadow-[8px_8px_0_0_#7a001f]">
        <p className="text-sm font-black uppercase text-sun">Jericho School</p>
        <h2 className="mt-2 text-3xl font-black">Competence &amp; Dignity</h2>
        <p className="mt-2 font-bold">Pupils, teachers, classrooms, assessments and report entries.</p>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <article
            key={card.key}
            className="border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]"
          >
            <p className="text-sm font-black uppercase text-navy">{card.label}</p>
            <p className="mt-3 text-5xl font-black text-ink">
              {summary ? summary[card.key] : '—'}
            </p>
          </article>
        ))}
      </section>
    </SchoolLayout>
  )
}

export default Dashboard
