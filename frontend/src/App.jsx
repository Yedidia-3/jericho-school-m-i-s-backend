import { Route, Routes } from 'react-router'
import Dashboard from './components/Dashboard'
import Pupils from './components/Pupils'
import Teachers from './components/Teachers'
import Subjects from './components/Subjects'
import Classrooms from './components/Classrooms'
import Assessments from './components/Assessments'
import ReportEntries from './components/ReportEntries'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/pupils" element={<Pupils />} />
      <Route path="/teachers" element={<Teachers />} />
      <Route path="/subjects" element={<Subjects />} />
      <Route path="/classrooms" element={<Classrooms />} />
      <Route path="/assessments" element={<Assessments />} />
      <Route path="/report-entries" element={<ReportEntries />} />
    </Routes>
  )
}

export default App
