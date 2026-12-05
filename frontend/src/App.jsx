import { Route, Routes } from 'react-router'
import Dashboard from './components/Dashboard'
import Pupils from './components/Pupils'
import Teachers from './components/Teachers'
import Subjects from './components/Subjects'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/pupils" element={<Pupils />} />
      <Route path="/teachers" element={<Teachers />} />
      <Route path="/subjects" element={<Subjects />} />
    </Routes>
  )
}

export default App
