import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import AlphabetsPage from './pages/AlphabetsPage';
import PracticePage from './pages/PracticePage';
import WordsPage from './pages/WordsPage';
import SentencesPage from './pages/SentencesPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-[#0a0a0f]">
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/alphabets" element={<AlphabetsPage />} />
          <Route path="/practice/:letter" element={<PracticePage />} />
          <Route path="/words" element={<WordsPage />} />
          <Route path="/sentences" element={<SentencesPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </div>
    </AppProvider>
  );
}
