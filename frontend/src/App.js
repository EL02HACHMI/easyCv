import React from 'react';
import { useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import CookieBanner from './components/CookieBanner';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Templates from './pages/Templates';
import Builder from './pages/Builder';
import Plan from './pages/Plan';
import Dashboard from './pages/Dashboard';
import { Toaster } from './components/ui/toaster';

function App() {
  useEffect(() => {
    document.title = 'easyCV — Créateur de CV en ligne avec IA';
  }, []);

  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/register" element={<Register />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/builder/:id" element={<Builder />} />
            <Route path="/plan/byCurriculum/:id" element={<Plan />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
          <CookieBanner />
          <Toaster />
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
