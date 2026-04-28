// src/Login.js (UPDATED for Supabase)
import React, { useState } from 'react';
import { supabase } from './supabase'; // Import our Supabase client

function Login({ setCurrentUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(true); // Toggle between Login/Register

  // Logic for handling user sign up or login
  const handleAuth = async () => {
    try {
      let response;
      if (isRegistering) {
        // Register a new user
        response = await supabase.auth.signUp({ email, password });
      } else {
        // Log in an existing user
        response = await supabase.auth.signInWithPassword({ email, password });
      }

      const { data, error } = response;

      if (error) {
        alert('Authentication Error: ${error.message}');
      } else if (data.user) {
        // Successful login/signup
        alert(isRegistering ? 'Registration successful! Check your email to confirm.' : 'Login successful!');
        setCurrentUser(data.user);
      }
    } catch (error) {
      alert('An unexpected error occurred: ${error.message}');
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', maxWidth: '300px', margin: '50px auto' }}>
      <h2>{isRegistering ? 'Register' : 'Login'} to Vote</h2>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ margin: '10px 0', padding: '8px', width: '100%', boxSizing: 'border-box' }}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ margin: '10px 0', padding: '8px', width: '100%', boxSizing: 'border-box' }}
      />
      <button onClick={handleAuth} style={{ padding: '10px 15px', backgroundColor: isRegistering ? 'green' : 'blue', color: 'white', border: 'none', cursor: 'pointer', marginBottom: '10px' }}>
        {isRegistering ? 'Sign Up' : 'Login'}
      </button>
      <p style={{ marginTop: '15px', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setIsRegistering(!isRegistering)}>
        {isRegistering ? 'Already have an account? Log in' : 'Need an account? Register'}
      </p>
      {isRegistering && <small style={{ color: 'red' }}>*New accounts require email confirmation to log in.</small>}
    </div>
  );
}

export default Login;