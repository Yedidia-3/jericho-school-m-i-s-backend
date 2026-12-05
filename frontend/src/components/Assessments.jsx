import { useEffect, useState } from 'react'
import { api, errorMessage } from '../api'
import Notice from './Notice'
import SchoolButton from './SchoolButton'
import SchoolLayout from './SchoolLayout'

const statuses = ['PLANNED', 'SAT', 'GRADED', 'ABSENT']
const nextStatus = {
  PLANNED: ['SAT', 'ABSENT'],
  SAT: ['GRADED', 'ABSENT'],
  GRADED: [],
  ABSENT: [],
}

function todayInput() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

const emptyForm = {
  assessmentDate: todayInput(),
  term: '',
  maxMarks: 100,
  pupilId: '',
  teacherId: '',
}

function Assessments() {
  const [rows, setRows] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [status, setStatus] = useState('PLANNED')
  const [start, setStart] = useState('2026-10-01')
  const [end, setEnd] = useState('2026-10-31')
  const [stats, setStats] = useState([])
  const [pupils, setPupils] = useState([])
  const [teachers, setTeachers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [cancelTeacherId, setCancelTeacherId] = useState('')
  const [cancelDate, setCancelDate] = useState('2026-10-20')
  const [message, setMessage] = useState('')
  const [tone, setTone] = useState('ok')

  useEffect(() => {
    loadPage(0)
    loadStats()
    api.get('/api/pupils/all').then((response) => setPupils(response.data)).catch(() => {})
    api.get('/api/teachers/all').then((response) => setTeachers(response.data)).catch(() => {})
  }, [])

  function show(text, nextTone) {
    setMessage(text)
    setTone(nextTone)
  }

  async function loadStats() {
    try {
      const response = await api.get('/api/assessments/stats/by-status')
      setStats(response.data)
    } catch (error) {
      show(errorMessage(error, 'Could not load assessment counts'), 'bad')
    }
  }

  async function loadPage(nextPage) {
    try {
      const response = await api.get('/api/assessments/page', {
        params: { page: nextPage, size: 5, sort: 'assessmentDate,desc' },
      })
      setRows(response.data.content)
      setPage(response.data.number)
      setTotalPages(response.data.totalPages)
      setTotalElements(response.data.totalElements)
    } catch (error) {
      show(errorMessage(error, 'Could not load assessments'), 'bad')
    }
  }

  async function byStatus(event) {
    event.preventDefault()
    try {
      const response = await api.get('/api/assessments/by-status', { params: { status } })
      setRows(response.data)
      setTotalPages(0)
      setTotalElements(response.data.length)
      show(`${response.data.length} ${status} assessments`, 'ok')
    } catch (error) {
      show(errorMessage(error, 'Could not filter by status'), 'bad')
    }
  }

  async function between(event) {
    event.preventDefault()
    try {
      const response = await api.get('/api/assessments/between', { params: { start, end } })
      setRows(response.data)
      setTotalPages(0)
      setTotalElements(response.data.length)
      show(`${response.data.length} assessments in that range`, 'ok')
    } catch (error) {
      show(errorMessage(error, 'Could not filter by date'), 'bad')
    }
  }

  function edit(assessment) {
    setEditingId(assessment.id)
    setForm({
      assessmentDate: assessment.assessmentDate,
      term: assessment.term ?? '',
      maxMarks: assessment.maxMarks,
      pupilId: assessment.pupil?.id ?? '',
      teacherId: assessment.teacher?.id ?? '',
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
  }

  function body() {
    return {
      assessmentDate: form.assessmentDate,
      term: form.term,
      maxMarks: Number(form.maxMarks),
      pupil: { id: form.pupilId },
      teacher: { id: form.teacherId },
    }
  }

  async function save(event) {
    event.preventDefault()
    try {
      const response = editingId
        ? await api.put(`/api/assessments/update/${editingId}`, body())
        : await api.post('/api/assessments/save', body())
      show(response.data, 'ok')
      cancelEdit()
      loadPage(0)
      loadStats()
    } catch (error) {
      show(errorMessage(error, 'Assessment was not saved'), 'bad')
    }
  }

  async function remove(id) {
    try {
      const response = await api.delete(`/api/assessments/delete/${id}`)
      show(response.data, 'ok')
      loadPage(0)
      loadStats()
    } catch (error) {
      show(errorMessage(error, 'Assessment was not deleted'), 'bad')
    }
  }

  async function changeStatus(id, next) {
    try {
      const response = await api.patch(`/api/assessments/${id}/status`, null, { params: { status: next } })
      show(response.data, 'ok')
      loadPage(page)
      loadStats()
    } catch (error) {
      show(errorMessage(error, 'Status was not changed'), 'bad')
    }
  }

  async function cancelDay(event) {
    event.preventDefault()
    try {
      const response = await api.patch('/api/assessments/cancel-day', null, {
        params: { teacherId: cancelTeacherId, date: cancelDate },
      })
      show(response.data, 'ok')
      loadPage(0)
      loadStats()
    } catch (error) {
      show(errorMessage(error, 'The day was not cancelled'), 'bad')
    }
  }

  const inputClass = 'mt-1 w-full border-4 border-navy bg-white px-3 py-2 font-bold text-ink outline-none'
  const labelClass = 'block text-sm font-black uppercase text-navy'

  return (
    <SchoolLayout>
      <h1 className="mb-6 text-4xl font-black uppercase text-ink">Assessments</h1>
      <Notice message={message} tone={tone} />
      <div className="mb-6 flex flex-wrap gap-3">
        {stats.map((row) => (
          <span key={row[0]} className="border-4 border-ink bg-sun px-3 py-2 font-black uppercase shadow-[4px_4px_0_0_#002765]">
            {row[0]} {row[1]}
          </span>
        ))}
      </div>
      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <form onSubmit={byStatus} className="border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
          <label className={labelClass}>Status
            <select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value)}>
              {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <div className="mt-4"><SchoolButton type="submit" buttonLabel="By status" /></div>
        </form>
        <form onSubmit={between} className="border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
          <label className={labelClass}>Start<input className={inputClass} type="date" value={start} onChange={(event) => setStart(event.target.value)} /></label>
          <label className={`${labelClass} mt-3`}>End<input className={inputClass} type="date" value={end} onChange={(event) => setEnd(event.target.value)} /></label>
          <div className="mt-4"><SchoolButton type="submit" buttonLabel="Between dates" /></div>
        </form>
        <form onSubmit={cancelDay} className="border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
          <h2 className="mb-3 text-xl font-black uppercase">Teacher is absent</h2>
          <label className={labelClass}>Teacher
            <select className={inputClass} value={cancelTeacherId} onChange={(event) => setCancelTeacherId(event.target.value)} required>
              <option value="">Choose</option>
              {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.firstName} {teacher.lastName}</option>)}
            </select>
          </label>
          <label className={`${labelClass} mt-3`}>Date<input className={inputClass} type="date" value={cancelDate} onChange={(event) => setCancelDate(event.target.value)} /></label>
          <div className="mt-4"><SchoolButton type="submit" buttonLabel="Cancel day" /></div>
        </form>
      </div>
      <form onSubmit={save} className="mb-6 border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
        <h2 className="mb-4 text-2xl font-black uppercase">{editingId ? 'Update assessment' : 'New assessment'}</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <label className={labelClass}>Date<input className={inputClass} type="date" value={form.assessmentDate} onChange={(event) => setForm({ ...form, assessmentDate: event.target.value })} required /></label>
          <label className={labelClass}>Term<input className={inputClass} value={form.term} onChange={(event) => setForm({ ...form, term: event.target.value })} required /></label>
          <label className={labelClass}>Max marks<input className={inputClass} type="number" value={form.maxMarks} onChange={(event) => setForm({ ...form, maxMarks: event.target.value })} required /></label>
          <label className={labelClass}>Pupil
            <select className={inputClass} value={form.pupilId} onChange={(event) => setForm({ ...form, pupilId: event.target.value })} required>
              <option value="">Choose</option>
              {pupils.map((pupil) => <option key={pupil.id} value={pupil.id}>{pupil.firstName} {pupil.lastName}</option>)}
            </select>
          </label>
          <label className={labelClass}>Teacher
            <select className={inputClass} value={form.teacherId} onChange={(event) => setForm({ ...form, teacherId: event.target.value })} required>
              <option value="">Choose</option>
              {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.firstName} {teacher.lastName}</option>)}
            </select>
          </label>
        </div>
        <p className="mt-3 font-bold text-navy">A new assessment is saved as PLANNED. Status changes only with the buttons on each row.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <SchoolButton type="submit" buttonLabel={editingId ? 'Update' : 'Save'} />
          {editingId && <SchoolButton buttonLabel="Cancel" buttonAction={cancelEdit} />}
        </div>
      </form>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SchoolButton buttonLabel="Newest page" buttonAction={() => loadPage(0)} />
        <span className="font-black">{totalElements} assessments{totalPages > 0 ? ` · page ${page + 1} of ${totalPages}` : ''}</span>
        {totalPages > 0 && (
          <>
            <SchoolButton buttonLabel="Previous" buttonAction={() => page > 0 && loadPage(page - 1)} />
            <SchoolButton buttonLabel="Next" buttonAction={() => page + 1 < totalPages && loadPage(page + 1)} />
          </>
        )}
      </div>
      <div className="overflow-x-auto border-4 border-navy bg-white shadow-[6px_6px_0_0_#1e3e6d]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-ink text-white">
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Date</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Pupil</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Teacher</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Term</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Status</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((assessment) => (
              <tr key={assessment.id}>
                <td className="border-4 border-navy px-3 py-3 font-bold">{assessment.assessmentDate}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{assessment.pupil?.firstName} {assessment.pupil?.lastName}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{assessment.teacher?.firstName} {assessment.teacher?.lastName}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{assessment.term} / {assessment.maxMarks}</td>
                <td className="border-4 border-navy px-3 py-3 font-black">{assessment.status}</td>
                <td className="border-4 border-navy px-3 py-3">
                  <div className="flex flex-wrap gap-2">
                    {(nextStatus[assessment.status] ?? []).map((next) => (
                      <SchoolButton key={next} buttonLabel={next} buttonAction={() => changeStatus(assessment.id, next)} />
                    ))}
                    <SchoolButton buttonLabel="Update" buttonAction={() => edit(assessment)} />
                    <SchoolButton buttonLabel="Delete" buttonAction={() => remove(assessment.id)} />
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td className="border-4 border-navy px-3 py-3 font-bold" colSpan="6">No assessments found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </SchoolLayout>
  )
}

export default Assessments
