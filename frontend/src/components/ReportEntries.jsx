import { useEffect, useState } from 'react'
import { api, errorMessage } from '../api'
import Notice from './Notice'
import SchoolButton from './SchoolButton'
import SchoolLayout from './SchoolLayout'

function ReportEntries() {
  const [assessments, setAssessments] = useState([])
  const [entries, setEntries] = useState([])
  const [admissionNumber, setAdmissionNumber] = useState('JS-2024-0112')
  const [assessmentId, setAssessmentId] = useState('')
  const [competence, setCompetence] = useState('')
  const [comment, setComment] = useState('')
  const [marks, setMarks] = useState(78)
  const [message, setMessage] = useState('')
  const [tone, setTone] = useState('ok')
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    loadHistory('JS-2024-0112')
    api.get('/api/assessments/by-status', { params: { status: 'GRADED' } })
      .then((response) => setAssessments(response.data))
      .catch((error) => show(errorMessage(error, 'Could not load graded assessments'), 'bad'))
  }, [])

  function show(text, nextTone) {
    setMessage(text)
    setTone(nextTone)
  }

  async function loadHistory(number, announce = true) {
    try {
      const response = await api.get(`/api/report-entries/pupil/${encodeURIComponent(number)}`)
      setEntries(response.data)
      setSearched(true)
      if (announce) {
        const count = response.data.length
        show(`${count} report ${count === 1 ? 'entry' : 'entries'}`, 'ok')
      }
    } catch (error) {
      show(errorMessage(error, 'Could not load report entries'), 'bad')
    }
  }

  function search(event) {
    event.preventDefault()
    loadHistory(admissionNumber)
  }

  async function save(event) {
    event.preventDefault()
    try {
      const response = await api.post('/api/report-entries/save', {
        competence,
        comment,
        marks: Number(marks),
      }, { params: { assessmentId } })
      show(response.data, 'ok')
      setCompetence('')
      setComment('')
      if (admissionNumber.trim() !== '') {
        await loadHistory(admissionNumber, false)
      }
    } catch (error) {
      show(errorMessage(error, 'Report entry was not saved'), 'bad')
    }
  }

  async function remove(id) {
    try {
      const response = await api.delete(`/api/report-entries/delete/${id}`)
      show(response.data, 'ok')
      setEntries(entries.filter((entry) => entry.id !== id))
    } catch (error) {
      show(errorMessage(error, 'Report entry was not deleted'), 'bad')
    }
  }

  const inputClass = 'mt-1 w-full border-4 border-navy bg-white px-3 py-2 font-bold text-ink outline-none'
  const labelClass = 'block text-sm font-black uppercase text-navy'

  return (
    <SchoolLayout>
      <h1 className="mb-6 text-4xl font-black uppercase text-ink">Report entries</h1>
      <Notice message={message} tone={tone} />
      <form onSubmit={save} className="mb-6 border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
        <h2 className="mb-4 text-2xl font-black uppercase">Write a report entry</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <label className={`${labelClass} md:col-span-2`}>Graded assessment
            <select className={inputClass} value={assessmentId} onChange={(event) => setAssessmentId(event.target.value)} required>
              <option value="">Choose</option>
              {assessments.map((assessment) => (
                <option key={assessment.id} value={assessment.id}>
                  {assessment.assessmentDate} · {assessment.pupil?.admissionNumber} · {assessment.pupil?.firstName} {assessment.pupil?.lastName}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>Competence<input className={inputClass} value={competence} onChange={(event) => setCompetence(event.target.value)} required /></label>
          <label className={labelClass}>Marks<input className={inputClass} type="number" value={marks} onChange={(event) => setMarks(event.target.value)} required /></label>
          <label className={`${labelClass} md:col-span-2`}>Comment<textarea className={inputClass} value={comment} onChange={(event) => setComment(event.target.value)} /></label>
        </div>
        <div className="mt-4"><SchoolButton type="submit" buttonLabel="Save" /></div>
      </form>
      <form onSubmit={search} className="mb-6 flex flex-wrap items-end gap-3 border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
        <label className={labelClass}>Admission number
          <input className={inputClass} value={admissionNumber} onChange={(event) => setAdmissionNumber(event.target.value)} required />
        </label>
        <SchoolButton type="submit" buttonLabel="Show history" />
      </form>
      <div className="overflow-x-auto border-4 border-navy bg-white shadow-[6px_6px_0_0_#1e3e6d]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-ink text-white">
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Entered</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Competence</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Marks</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Comment</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Assessment</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Action</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td className="border-4 border-navy px-3 py-3 font-bold">{entry.enteredDate}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{entry.competence}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{entry.marks}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{entry.comment}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{entry.assessment?.assessmentDate} · {entry.assessment?.pupil?.admissionNumber}</td>
                <td className="border-4 border-navy px-3 py-3">
                  <SchoolButton buttonLabel="Delete" buttonAction={() => remove(entry.id)} />
                </td>
              </tr>
            ))}
            {searched && entries.length === 0 && (
              <tr><td className="border-4 border-navy px-3 py-3 font-bold" colSpan="6">No report entries found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </SchoolLayout>
  )
}

export default ReportEntries
