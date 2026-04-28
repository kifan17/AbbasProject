// src/AddSong.js
import React, { useState } from 'react';
import { supabase } from './supabase';
import { searchSpotifyTrack } from './spotifyService';

function AddSong() {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title) return alert("Please enter at least a song title!");

    setIsSearching(true);
    const token = window.localStorage.getItem("spotify_token");
    
    if (!token) {
      alert("Admin must connect Spotify Premium first!");
      setIsSearching(false);
      return;
    }

    // 1. Search Spotify for the track details
    const searchQuery = `${title} ${artist}`;
    const track = await searchSpotifyTrack(searchQuery, token);

    if (!track) {
      alert("Could not find that song. Check the spelling!");
      setIsSearching(false);
      return;
    }

    // 2. Insert into Supabase
    const { error } = await supabase
      .from('songs')
      .insert([{ 
        title: track.title, 
        artist: track.artist, 
        spotify_id: track.spotify_id, 
        votes: 1 
      }]);

    setIsSearching(false);

    if (error) {
      alert(error.message);
    } else {
      setTitle('');
      setArtist('');
      alert(`Successfully added: ${track.title}`);
    }
  };

  return (
    <div className="add-song-container" style={{ marginTop: '30px' }}>
      <form onSubmit={handleSubmit} className="auth-form" style={{ background: '#181818', padding: '20px', borderRadius: '15px' }}>
        <h4 style={{ color: '#1db954', margin: '0 0 15px 0' }}>🔍 Search & Add</h4>
        <input 
          type="text" 
          placeholder="Song Title (e.g. Heat Waves)" 
          value={title} 
          onChange={e => setTitle(e.target.value)} 
          required
        />
        <input 
          type="text" 
          placeholder="Artist (Optional)" 
          value={artist} 
          onChange={e => setArtist(e.target.value)} 
        />
        <button 
          type="submit" 
          className="login-submit-btn" 
          disabled={isSearching}
          style={{ opacity: isSearching ? 0.6 : 1 }}
        >
          {isSearching ? "Searching..." : "✨ Add to Queue"}
        </button>
      </form>
    </div>
  );
}

export default AddSong;