import { Route, Routes } from 'react-router'
import Dashboard from './components/Dashboard'
import Pupils from './components/Pupils'
import Teachers from './components/Teachers'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/pupils" element={<Pupils />} />
      <Route path="/teachers" element={<Teachers />} />
    </Routes>
  )
}

export default App
