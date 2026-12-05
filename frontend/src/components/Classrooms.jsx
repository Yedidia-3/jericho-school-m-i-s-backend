import { useEffect, useState } from 'react'
import { api, errorMessage } from '../api'
import Notice from './Notice'
import SchoolButton from './SchoolButton'
import SchoolLayout from './SchoolLayout'

const emptyForm = { roomNumber: '', name: '' }

function Classrooms() {
  const [classrooms, setClassrooms] = useState([])
  const [freeIds, setFreeIds] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')
  const [tone, setTone] = useState('ok')

  useEffect(() => {
    load()
  }, [])

  function show(text, nextTone) {
    setMessage(text)
    setTone(nextTone)
  }

  async function load() {
    try {
      const [all, free] = await Promise.all([
        api.get('/api/classrooms/all'),
        api.get('/api/classrooms/free'),
      ])
      setClassrooms(all.data)
      setFreeIds(free.data.map((classroom) => classroom.id))
    } catch (error) {
      show(errorMessage(error, 'Could not load classrooms'), 'bad')
    }
  }

  function edit(classroom) {
    setEditingId(classroom.id)
    setForm({ roomNumber: classroom.roomNumber, name: classroom.name ?? '' })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
  }

  function body() {
    return { roomNumber: Number(form.roomNumber), name: form.name }
  }

  async function save(event) {
    event.preventDefault()
    try {
      const response = editingId
        ? await api.put(`/api/classrooms/update/${editingId}`, body())
        : await api.post('/api/classrooms/save', body())
      show(response.data, 'ok')
      cancelEdit()
      load()
    } catch (error) {
      show(errorMessage(error, 'Classroom was not saved'), 'bad')
    }
  }

  async function remove(id) {
    try {
      const response = await api.delete(`/api/classrooms/delete/${id}`)
      show(response.data, 'ok')
      if (editingId === id) {
        cancelEdit()
      }
      load()
    } catch (error) {
      show(errorMessage(error, 'Classroom was not deleted'), 'bad')
    }
  }

  const inputClass = 'mt-1 w-full border-4 border-navy bg-white px-3 py-2 font-bold text-ink outline-none'

  return (
    <SchoolLayout>
      <h1 className="mb-6 text-4xl font-black uppercase text-ink">Classrooms</h1>
      <Notice message={message} tone={tone} />
      <form onSubmit={save} className="mb-6 grid gap-3 border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d] md:grid-cols-3">
        <label className="block text-sm font-black uppercase text-navy">
          Room number
          <input className={inputClass} type="number" value={form.roomNumber} onChange={(event) => setForm({ ...form, roomNumber: event.target.value })} required />
        </label>
        <label className="block text-sm font-black uppercase text-navy">
          Name
          <input className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        </label>
        <div className="flex items-end gap-3">
          <SchoolButton type="submit" buttonLabel={editingId ? 'Update' : 'Save'} />
          {editingId && <SchoolButton buttonLabel="Cancel" buttonAction={cancelEdit} />}
        </div>
      </form>
      <div className="overflow-x-auto border-4 border-navy bg-white shadow-[6px_6px_0_0_#1e3e6d]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-ink text-white">
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Room</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Name</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Teacher</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Action</th>
            </tr>
          </thead>
          <tbody>
            {classrooms.map((classroom) => {
              const free = freeIds.includes(classroom.id)
              return (
                <tr key={classroom.id}>
                  <td className="border-4 border-navy px-3 py-3 font-bold">{classroom.roomNumber}</td>
                  <td className="border-4 border-navy px-3 py-3 font-bold">{classroom.name}</td>
                  <td className={`border-4 border-navy px-3 py-3 font-black uppercase ${free ? 'bg-sun' : ''}`}>
                    {free ? 'Free' : 'Taken'}
                  </td>
                  <td className="border-4 border-navy px-3 py-3">
                    <div className="flex flex-wrap gap-2">
                      <SchoolButton buttonLabel="Update" buttonAction={() => edit(classroom)} />
                      <SchoolButton buttonLabel="Delete" buttonAction={() => remove(classroom.id)} />
                    </div>
                  </td>
                </tr>
              )
            })}
            {classrooms.length === 0 && (
              <tr><td className="border-4 border-navy px-3 py-3 font-bold" colSpan="4">No classrooms found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </SchoolLayout>
  )
}

export default Classrooms
