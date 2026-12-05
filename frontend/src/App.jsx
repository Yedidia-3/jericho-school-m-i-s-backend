import { Route, Routes } from 'react-router'
import Dashboard from './components/Dashboard'
import Pupils from './components/Pupils'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/pupils" element={<Pupils />} />
    </Routes>
  )
}

export default App
