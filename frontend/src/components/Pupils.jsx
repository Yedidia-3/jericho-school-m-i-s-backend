import { useEffect, useState } from 'react'
import { api, errorMessage } from '../api'
import Notice from './Notice'
import SchoolButton from './SchoolButton'
import SchoolLayout from './SchoolLayout'

const emptyForm = {
  firstName: '',
  lastName: '',
  admissionNumber: '',
  guardianPhone: '',
  gradeLevel: '',
}

function Pupils() {
  const [pupils, setPupils] = useState([])
  const [lastName, setLastName] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')
  const [tone, setTone] = useState('ok')

  useEffect(() => {
    loadAll()
  }, [])

  function show(text, nextTone) {
    setMessage(text)
    setTone(nextTone)
  }

  async function loadAll() {
    try {
      const response = await api.get('/api/pupils/all')
      setPupils(response.data)
    } catch (error) {
      show(errorMessage(error, 'Could not load pupils'), 'bad')
    }
  }

  async function search(event) {
    event.preventDefault()
    if (lastName.trim() === '') {
      loadAll()
      return
    }
    try {
      const response = await api.get('/api/pupils/by-last-name', { params: { lastName } })
      setPupils(response.data)
      show(`${response.data.length} pupils found`, 'ok')
    } catch (error) {
      show(errorMessage(error, 'Could not search pupils'), 'bad')
    }
  }

  function onField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function edit(pupil) {
    setEditingId(pupil.id)
    setForm({
      firstName: pupil.firstName ?? '',
      lastName: pupil.lastName ?? '',
      admissionNumber: pupil.admissionNumber ?? '',
      guardianPhone: pupil.guardianPhone ?? '',
      gradeLevel: pupil.gradeLevel ?? '',
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function save(event) {
    event.preventDefault()
    try {
      const response = editingId
        ? await api.put(`/api/pupils/update/${editingId}`, form)
        : await api.post('/api/pupils/save', form)
      show(response.data, 'ok')
      cancelEdit()
      loadAll()
    } catch (error) {
      show(errorMessage(error, 'Pupil was not saved'), 'bad')
    }
  }

  async function remove(id) {
    try {
      const response = await api.delete(`/api/pupils/delete/${id}`)
      show(response.data, 'ok')
      if (editingId === id) {
        cancelEdit()
      }
      loadAll()
    } catch (error) {
      show(errorMessage(error, 'Pupil was not deleted'), 'bad')
    }
  }

  const fieldClass = 'mb-3 block text-sm font-black uppercase text-navy'
  const inputClass = 'mt-1 w-full border-4 border-navy bg-white px-3 py-2 font-bold text-ink outline-none'

  return (
    <SchoolLayout>
      <h1 className="mb-6 text-4xl font-black uppercase text-ink">Pupils</h1>
      <Notice message={message} tone={tone} />
      <form onSubmit={search} className="mb-6 flex flex-wrap items-end gap-3 border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
        <label className="block text-sm font-black uppercase text-navy">
          Last name
          <input
            className={inputClass}
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            placeholder="umutoni"
          />
        </label>
        <SchoolButton type="submit" buttonLabel="Search" />
        <SchoolButton buttonLabel="Show all" buttonAction={loadAll} />
      </form>
      <form onSubmit={save} className="mb-6 border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
        <h2 className="mb-4 text-2xl font-black uppercase">{editingId ? 'Update pupil' : 'New pupil'}</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <label className={fieldClass}>First name<input className={inputClass} name="firstName" value={form.firstName} onChange={onField} required /></label>
          <label className={fieldClass}>Last name<input className={inputClass} name="lastName" value={form.lastName} onChange={onField} required /></label>
          <label className={fieldClass}>Admission number<input className={inputClass} name="admissionNumber" value={form.admissionNumber} onChange={onField} required /></label>
          <label className={fieldClass}>Guardian phone<input className={inputClass} name="guardianPhone" value={form.guardianPhone} onChange={onField} /></label>
          <label className={fieldClass}>Grade level<input className={inputClass} name="gradeLevel" value={form.gradeLevel} onChange={onField} /></label>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <SchoolButton type="submit" buttonLabel={editingId ? 'Update' : 'Save'} />
          {editingId && <SchoolButton buttonLabel="Cancel" buttonAction={cancelEdit} />}
        </div>
      </form>
      <div className="overflow-x-auto border-4 border-navy bg-white shadow-[6px_6px_0_0_#1e3e6d]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-ink text-white">
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Name</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Admission</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Grade</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Guardian</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Action</th>
            </tr>
          </thead>
          <tbody>
            {pupils.map((pupil) => (
              <tr key={pupil.id}>
                <td className="border-4 border-navy px-3 py-3 font-bold">{pupil.firstName} {pupil.lastName}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{pupil.admissionNumber}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{pupil.gradeLevel}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{pupil.guardianPhone}</td>
                <td className="border-4 border-navy px-3 py-3">
                  <div className="flex flex-wrap gap-2">
                    <SchoolButton buttonLabel="Update" buttonAction={() => edit(pupil)} />
                    <SchoolButton buttonLabel="Delete" buttonAction={() => remove(pupil.id)} />
                  </div>
                </td>
              </tr>
            ))}
            {pupils.length === 0 && (
              <tr>
                <td className="border-4 border-navy px-3 py-3 font-bold" colSpan="5">No pupils found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </SchoolLayout>
  )
}

export default Pupils
