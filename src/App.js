// src/App.js
import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import SongList from './SongList';
import './App.css';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Auth Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setCurrentUser(session?.user ?? null);
      setLoading(false);
    };
    checkSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user ?? null);
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) alert(error.message);
      else alert("Check your email for the verification link/OTP!");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) alert(error.message);
    }
  };

  const handleLogout = () => supabase.auth.signOut();

  if (loading) return <div className="loading">Initializing SoundSpace...</div>;

  return (
    <div className="App">
      <header className="header-main">
        <h1 style={{ color: '#1db954', margin: 0 }}>🛰️ SoundSpace</h1>
        {currentUser && (
          <button onClick={handleLogout} className="auth-btn">Logout</button>
        )}
      </header>

      <main>
        {currentUser ? (
          <SongList currentUser={currentUser} />
        ) : (
          <div className="auth-container">
            <h2>{isSignUp ? "Create Account" : "Welcome Back"}</h2>
            <form onSubmit={handleAuth} className="auth-form">
              <input 
                type="email" 
                placeholder="Email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
              />
              <input 
                type="password" 
                placeholder="Password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
              />
              <button type="submit" className="login-submit-btn">
                {isSignUp ? "Sign Up" : "Login"}
              </button>
            </form>
            <p onClick={() => setIsSignUp(!isSignUp)} className="toggle-auth">
              {isSignUp ? "Already have an account? Login" : "New here? Create an account"}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;