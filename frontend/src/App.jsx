import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import EmotionPage from './pages/EmotionPage'
import EnglishHub from './pages/EnglishHub'
import NotesList from './pages/NotesList'
import NotesViewer from './pages/NotesViewer'
import ThemeToggle from './components/ThemeToggle'

export default function App() {
  return (
    <BrowserRouter>
      <ThemeToggle />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/emotion" element={<EmotionPage />} />
        <Route path="/english" element={<EnglishHub />} />
        <Route path="/notes" element={<NotesList />} />
        <Route path="/notes/view/:id" element={<NotesViewer />} />
      </Routes>
    </BrowserRouter>
  )
}
