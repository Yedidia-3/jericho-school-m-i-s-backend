import { useEffect, useState } from 'react'
import { api, errorMessage } from '../api'
import Notice from './Notice'
import SchoolButton from './SchoolButton'
import SchoolLayout from './SchoolLayout'

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  classroomId: '',
  subjectIds: [],
}

function Teachers() {
  const [teachers, setTeachers] = useState([])
  const [classrooms, setClassrooms] = useState([])
  const [subjects, setSubjects] = useState([])
  const [subjectName, setSubjectName] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [addTeacherId, setAddTeacherId] = useState('')
  const [addSubjectId, setAddSubjectId] = useState('')
  const [moveTeacherId, setMoveTeacherId] = useState('')
  const [roomNumber, setRoomNumber] = useState('')
  const [pupilTeacherId, setPupilTeacherId] = useState('')
  const [pupils, setPupils] = useState([])
  const [message, setMessage] = useState('')
  const [tone, setTone] = useState('ok')

  useEffect(() => {
    loadTeachers()
    api.get('/api/classrooms/all').then((response) => setClassrooms(response.data)).catch(() => {})
    api.get('/api/subjects/all').then((response) => setSubjects(response.data)).catch(() => {})
  }, [])

  function show(text, nextTone) {
    setMessage(text)
    setTone(nextTone)
  }

  async function loadTeachers() {
    try {
      const response = await api.get('/api/teachers/all')
      setTeachers(response.data)
    } catch (error) {
      show(errorMessage(error, 'Could not load teachers'), 'bad')
    }
  }

  async function search(event) {
    event.preventDefault()
    if (subjectName.trim() === '') {
      loadTeachers()
      return
    }
    try {
      const response = await api.get('/api/teachers/by-subject', { params: { name: subjectName } })
      setTeachers(response.data)
      show(`${response.data.length} teachers found`, 'ok')
    } catch (error) {
      show(errorMessage(error, 'Could not search teachers'), 'bad')
    }
  }

  function edit(teacher) {
    setEditingId(teacher.id)
    setForm({
      firstName: teacher.firstName ?? '',
      lastName: teacher.lastName ?? '',
      email: teacher.email ?? '',
      classroomId: teacher.classroom?.id ?? '',
      subjectIds: (teacher.subjects ?? []).map((subject) => subject.id),
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
  }

  function body() {
    return {
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      classroom: form.classroomId ? { id: form.classroomId } : null,
      subjects: form.subjectIds.map((id) => ({ id })),
    }
  }

  async function save(event) {
    event.preventDefault()
    try {
      const response = editingId
        ? await api.put(`/api/teachers/update/${editingId}`, body())
        : await api.post('/api/teachers/save', body())
      show(response.data, 'ok')
      cancelEdit()
      loadTeachers()
    } catch (error) {
      show(errorMessage(error, 'Teacher was not saved'), 'bad')
    }
  }

  async function remove(id) {
    try {
      const response = await api.delete(`/api/teachers/delete/${id}`)
      show(response.data, 'ok')
      if (editingId === id) {
        cancelEdit()
      }
      loadTeachers()
    } catch (error) {
      show(errorMessage(error, 'Teacher was not deleted'), 'bad')
    }
  }

  async function addSubject(event) {
    event.preventDefault()
    try {
      const response = await api.put(`/api/teachers/${addTeacherId}/subjects/${addSubjectId}`)
      show(response.data, 'ok')
      loadTeachers()
    } catch (error) {
      show(errorMessage(error, 'Subject was not added'), 'bad')
    }
  }

  async function changeClassroom(event) {
    event.preventDefault()
    try {
      const response = await api.patch(`/api/teachers/${moveTeacherId}/classroom`, null, {
        params: { roomNumber },
      })
      show(response.data, 'ok')
      loadTeachers()
    } catch (error) {
      show(errorMessage(error, 'Classroom was not changed'), 'bad')
    }
  }

  async function loadPupils(event) {
    event.preventDefault()
    try {
      const response = await api.get(`/api/pupils/of-teacher/${pupilTeacherId}`)
      setPupils(response.data)
      show(`${response.data.length} pupils`, 'ok')
    } catch (error) {
      setPupils([])
      show(errorMessage(error, 'Could not load pupils of that teacher'), 'bad')
    }
  }

  const inputClass = 'mt-1 w-full border-4 border-navy bg-white px-3 py-2 font-bold text-ink outline-none'
  const labelClass = 'block text-sm font-black uppercase text-navy'

  return (
    <SchoolLayout>
      <h1 className="mb-6 text-4xl font-black uppercase text-ink">Teachers</h1>
      <Notice message={message} tone={tone} />
      <form onSubmit={search} className="mb-6 flex flex-wrap items-end gap-3 border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
        <label className={labelClass}>
          Subject name
          <input className={inputClass} value={subjectName} onChange={(event) => setSubjectName(event.target.value)} placeholder="math" />
        </label>
        <SchoolButton type="submit" buttonLabel="Search" />
        <SchoolButton buttonLabel="Show all" buttonAction={loadTeachers} />
      </form>
      <form onSubmit={save} className="mb-6 border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
        <h2 className="mb-4 text-2xl font-black uppercase">{editingId ? 'Update teacher' : 'New teacher'}</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <label className={labelClass}>First name<input className={inputClass} value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} required /></label>
          <label className={labelClass}>Last name<input className={inputClass} value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} required /></label>
          <label className={labelClass}>Email<input className={inputClass} type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
          <label className={labelClass}>
            Classroom
            <select className={inputClass} value={form.classroomId} onChange={(event) => setForm({ ...form, classroomId: event.target.value })}>
              <option value="">None</option>
              {classrooms.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>{classroom.roomNumber} — {classroom.name}</option>
              ))}
            </select>
          </label>
          <label className={`${labelClass} md:col-span-2`}>
            Subjects
            <select
              multiple
              className={`${inputClass} h-28`}
              value={form.subjectIds}
              onChange={(event) => setForm({
                ...form,
                subjectIds: Array.from(event.target.selectedOptions).map((option) => option.value),
              })}
            >
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>{subject.name}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <SchoolButton type="submit" buttonLabel={editingId ? 'Update' : 'Save'} />
          {editingId && <SchoolButton buttonLabel="Cancel" buttonAction={cancelEdit} />}
        </div>
      </form>
      <div className="mb-6 overflow-x-auto border-4 border-navy bg-white shadow-[6px_6px_0_0_#1e3e6d]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-ink text-white">
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Name</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Email</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Classroom</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Subjects</th>
              <th className="border-4 border-navy px-3 py-2 font-black uppercase">Action</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map((teacher) => (
              <tr key={teacher.id}>
                <td className="border-4 border-navy px-3 py-3 font-bold">{teacher.firstName} {teacher.lastName}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{teacher.email}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{teacher.classroom ? `${teacher.classroom.roomNumber} ${teacher.classroom.name}` : '—'}</td>
                <td className="border-4 border-navy px-3 py-3 font-bold">{(teacher.subjects ?? []).map((subject) => subject.name).join(', ') || '—'}</td>
                <td className="border-4 border-navy px-3 py-3">
                  <div className="flex flex-wrap gap-2">
                    <SchoolButton buttonLabel="Update" buttonAction={() => edit(teacher)} />
                    <SchoolButton buttonLabel="Delete" buttonAction={() => remove(teacher.id)} />
                  </div>
                </td>
              </tr>
            ))}
            {teachers.length === 0 && (
              <tr><td className="border-4 border-navy px-3 py-3 font-bold" colSpan="5">No teachers found</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <form onSubmit={addSubject} className="border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
          <h2 className="mb-3 text-xl font-black uppercase">Add a subject</h2>
          <label className={labelClass}>Teacher
            <select className={inputClass} value={addTeacherId} onChange={(event) => setAddTeacherId(event.target.value)} required>
              <option value="">Choose</option>
              {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.firstName} {teacher.lastName}</option>)}
            </select>
          </label>
          <label className={`${labelClass} mt-3`}>Subject
            <select className={inputClass} value={addSubjectId} onChange={(event) => setAddSubjectId(event.target.value)} required>
              <option value="">Choose</option>
              {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
            </select>
          </label>
          <div className="mt-4"><SchoolButton type="submit" buttonLabel="Add subject" /></div>
        </form>
        <form onSubmit={changeClassroom} className="border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
          <h2 className="mb-3 text-xl font-black uppercase">Move classroom</h2>
          <label className={labelClass}>Teacher
            <select className={inputClass} value={moveTeacherId} onChange={(event) => setMoveTeacherId(event.target.value)} required>
              <option value="">Choose</option>
              {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.firstName} {teacher.lastName}</option>)}
            </select>
          </label>
          <label className={`${labelClass} mt-3`}>Room number
            <input className={inputClass} type="number" value={roomNumber} onChange={(event) => setRoomNumber(event.target.value)} required />
          </label>
          <div className="mt-4"><SchoolButton type="submit" buttonLabel="Move" /></div>
        </form>
        <form onSubmit={loadPupils} className="border-4 border-navy bg-white p-5 shadow-[6px_6px_0_0_#1e3e6d]">
          <h2 className="mb-3 text-xl font-black uppercase">Pupils of a teacher</h2>
          <label className={labelClass}>Teacher
            <select className={inputClass} value={pupilTeacherId} onChange={(event) => setPupilTeacherId(event.target.value)} required>
              <option value="">Choose</option>
              {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.firstName} {teacher.lastName}</option>)}
            </select>
          </label>
          <div className="mt-4"><SchoolButton type="submit" buttonLabel="Show pupils" /></div>
          <ul className="mt-4 list-none p-0 font-bold">
            {pupils.map((pupil) => <li key={pupil.id}>{pupil.firstName} {pupil.lastName}</li>)}
          </ul>
        </form>
      </div>
    </SchoolLayout>
  )
}

export default Teachers
