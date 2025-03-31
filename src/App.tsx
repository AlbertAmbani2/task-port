// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
  import { ThemeProvider } from 'styled-components';
import LandingPage from './pages/LandingPage';
import { theme } from './styles/theme';
import { GlobalStyles } from './styles/GlobalStyles';
import { AuthProvider } from './context/AuthContext';



function App() {
  return (
    <ThemeProvider theme={theme}>
      <AuthProvider>
        <GlobalStyles />  
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/signup" element={<div>Sign Up Page (Coming Soon)</div>} />
            <Route path="/login" element={<div>Log In Page (Coming Soon)</div>} />
          </Routes>
        </Router>
      </AuthProvider> 
    </ThemeProvider>
  );
}

export default App;