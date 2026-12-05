import { useEffect, useState } from 'react'
import { api, errorMessage } from '../api'
import Notice from './Notice'
import SchoolButton from './SchoolButton'
import SchoolLayout from './SchoolLayout'

function Subjects() {
  const [subjects, setSubjects] = useState([])
  const [unusedIds, setUnusedIds] = useState([])
  const [name, setName] = useState('')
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
      const [all, unused] = await Promise.all([
        api.get('/api/subjects/all'),
        api.get('/api/subjects/unused'),
      ])
      setSubjects(all.data)
      setUnusedIds(unused.data.map((subject) => subject.id))
    } catch (error) {
      show(errorMessage(error, 'Could not load subjects'), 'bad')
    }
  }

  function edit(subject) {
    setEditingId(subject.id)
    setName(subject.name ?? '')
  }

  function cancelEdit() {
    setEditingId(null)
    setName('')
  }

  async function save(event) {
    event.preventDefault()
    try {
      const response = editingId
        ? await api.put(`/api/subjects/update/${editingId}`, { name })
        : await api.post('/api/subjects/save', { name })
      show(response.data, 'ok')
      cancelEdit()
      load()
    } catch (error) {
      show(errorMessage(error, 'Subject was not saved'), 'bad')
    }
  }

  async function remove(id) {
    try {
      const response = await api.delete(`/api/subjects/delete/${id}`)
      show(response.data, 'ok')
      if (editingId === id) {
        cancelEdit()
      }
      load()
    } catch (error) {
      show(errorMessage(error, 'Subject was not deleted'), 'bad')
    }
  }

  return (
    <SchoolLayout>
      <h1 className="mb-6 text-4xl font-black uppercase text-ink">Subjects</h1>
      <Notice message={message} tone={tone} />
      <form onSubmit={save} className="mb-6 flex flex-wrap items-end gap-3 border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
        <label className="block text-sm font-black uppercase text-navy">
          Name
          <input
            className="mt-1 w-64 border-4 border-navy bg-white px-3 py-2 font-bold text-ink outline-none"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>
        <SchoolButton type="submit" buttonLabel={editingId ? 'Update' : 'Save'} />
        {editingId && <SchoolButton buttonLabel="Cancel" buttonAction={cancelEdit} />}
      </form>
      <div className="overflow-x-auto border-4 border-navy bg-white shadow-[6px_6px_0_0_#1e3e6d]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-ink text-white">
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Name</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Held</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Action</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((subject) => {
              const unused = unusedIds.includes(subject.id)
              return (
                <tr key={subject.id}>
                  <td className="border-4 border-navy px-3 py-3 font-bold">{subject.name}</td>
                  <td className={`border-4 border-navy px-3 py-3 font-black uppercase ${unused ? 'bg-sun' : 'bg-laurel text-white'}`}>
                    {unused ? 'Nobody holds this' : 'Held'}
                  </td>
                  <td className="border-4 border-navy px-3 py-3">
                    <div className="flex flex-wrap gap-2">
                      <SchoolButton buttonLabel="Update" buttonAction={() => edit(subject)} />
                      <SchoolButton buttonLabel="Delete" buttonAction={() => remove(subject.id)} />
                    </div>
                  </td>
                </tr>
              )
            })}
            {subjects.length === 0 && (
              <tr><td className="border-4 border-navy px-3 py-3 font-bold" colSpan="3">No subjects found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </SchoolLayout>
  )
}

export default Subjects
