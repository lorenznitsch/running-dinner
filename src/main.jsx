import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import ScrollToTop from './components/ScrollToTop'
import LandingPage from './pages/LandingPage'
import ToolPage from './pages/ToolPage'
import DatenschutzPage from './pages/DatenschutzPage'
import ImpressumPage from './pages/ImpressumPage'
import MapPage from './pages/MapPage'
import SurveyPage from './pages/SurveyPage'
import AdminPage from './pages/AdminPage'
import FuerGaestePage from './pages/FuerGaestePage'
import NotFoundPage from './pages/NotFoundPage'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/tool" element={<ToolPage />} />
        <Route path="/datenschutz" element={<DatenschutzPage />} />
        <Route path="/impressum" element={<ImpressumPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/survey/:surveyId" element={<SurveyPage />} />
        <Route path="/admin/:surveyId" element={<AdminPage />} />
        <Route path="/fuer-gaeste" element={<FuerGaestePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
