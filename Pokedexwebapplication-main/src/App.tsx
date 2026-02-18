import React, { useState } from 'react';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { Pokedex } from './components/Pokedex';
import { PokemonCMS } from './components/PokemonCMS';
import { Recommendations } from './components/Recommendations';
import { authService } from './services/authService';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authView, setAuthView] = useState<'login' | 'register'>('login');
  const [view, setView] = useState<'pokedex' | 'cms' | 'recommendations'>('pokedex');

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setView('pokedex');
    setAuthView('login');
  };

  return (
    <div className="font-sans antialiased text-slate-900">
      {isAuthenticated ? (
        view === 'cms' ? (
          <PokemonCMS onBack={() => setView('pokedex')} />
        ) : view === 'recommendations' ? (
          <Recommendations onBack={() => setView('pokedex')} />
        ) : (
          <Pokedex 
            onLogout={handleLogout} 
            onOpenCMS={() => setView('cms')}
            onOpenRecommendations={() => setView('recommendations')}
          />
        )
      ) : authView === 'register' ? (
        <Register
          onSwitchToLogin={() => setAuthView('login')}
        />
      ) : (
        <Login
          onLogin={handleLogin}
          onSwitchToRegister={() => setAuthView('register')}
        />
      )}
    </div>
  );
}
