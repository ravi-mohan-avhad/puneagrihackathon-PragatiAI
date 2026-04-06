import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

import Header from './components/Header';
import HomePage from './pages/HomePage';
import CropCalendarPage from './pages/CropCalendarPage';
import SOSEmergencyPage from './pages/SOSEmergencyPage';
import SustainablePracticesPage from './pages/SustainablePracticesPage';
import WeatherPage from './pages/WeatherPage';
import GovernmentSchemesPage from './pages/GovernmentSchemesPage';
import MandiDataPage from './pages/MandiDataPage';
import DebtCounselingPage from './pages/DebtCounselingPage';
import CropDamagePage from './pages/CropDamagePage';
import CropDamageReliefPage from './pages/CropDamageReliefPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { CropCalendarProvider } from './context/CropCalendarContext';
import { agriculturalTheme } from './theme/theme';

import './App.css';

function App() {
  return (
    <ThemeProvider theme={agriculturalTheme}>
      <CssBaseline />
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <CropCalendarProvider>
          <Router>
            <div className="App">
              <Header />
              <main>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/crop-calendar" element={<CropCalendarPage />} />
                  <Route path="/crop-damage" element={<CropDamagePage />} />
                  <Route path="/crop-damage-relief" element={<CropDamageReliefPage />} />
                  <Route path="/sos-emergency" element={<SOSEmergencyPage />} />
                  <Route path="/sos-emergency/:emergencyId" element={<SOSEmergencyPage />} />
                  <Route path="/sustainable-practices" element={<SustainablePracticesPage />} />
                  <Route path="/weather" element={<WeatherPage />} />
                  <Route path="/government-schemes" element={<GovernmentSchemesPage />} />
                  <Route path="/mandi-data" element={<MandiDataPage />} />
                  <Route path="/debt-counseling" element={<DebtCounselingPage />} />
                </Routes>
              </main>
            </div>
          </Router>
        </CropCalendarProvider>
      </LocalizationProvider>
    </ThemeProvider>
  );
}

export default App;
