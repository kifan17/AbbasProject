import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from './supabase';
import { 
  redirectToSpotifyAuth, 
  getAccessToken, 
  fetchTrendingFromSpotify, 
  searchSpotifyTrack 
} from './spotifyService';
import SpotifyWebPlayer from './spotifyPlayer';
import AddSong from './AddSong';

function SongList({ currentUser }) {
  const [songs, setSongs] = useState([]);
  const [trendingSongs, setTrendingSongs] = useState([]);
  const [spotifyToken, setSpotifyToken] = useState("");
  const [hasStarted, setHasStarted] = useState(false);

  const ADMIN_EMAIL = 'itsaman7080@gmail.com'; 
  const isAdmin = currentUser?.email === ADMIN_EMAIL;

  // 1. Fetch Queue from Supabase
  const fetchQueue = async () => {
    const { data, error } = await supabase.from('songs').select('*');
    if (error) console.error("Supabase Fetch Error:", error);
    if (data) setSongs(data);
  };

  useEffect(() => {
    const initializeApp = async () => {
      // 2. Handle Spotify Auth Redirect
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      let token = window.localStorage.getItem("spotify_token");

      if (code && !token) {
        const newToken = await getAccessToken(code);
        if (newToken) {
          token = newToken;
          window.localStorage.setItem("spotify_token", token);
          window.history.pushState({}, null, "/"); 
        }
      }
      
      if (token) setSpotifyToken(token);

      // 3. Load Trending & Initial Queue
      const trending = await fetchTrendingFromSpotify();
      setTrendingSongs(trending);
      await fetchQueue(); 
    };

    initializeApp();

    // 4. Real-time Subscription
    const sub = supabase
      .channel('queue-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'songs' }, fetchQueue)
      .subscribe();

    return () => supabase.removeChannel(sub);
  }, []);

  // Sort by votes
  const sortedQueue = useMemo(() => [...songs].sort((a, b) => b.votes - a.votes), [songs]);

  const addTrending = async (song) => {
    const token = window.localStorage.getItem("spotify_token");
    if (!token) return alert("Please connect Spotify first!");
    
    const track = await searchSpotifyTrack(`${song.title} ${song.artist}`, token);
    if (track) {
      const { error } = await supabase.from('songs').insert([{ 
        title: track.title, 
        artist: track.artist, 
        spotify_id: track.spotify_id, 
        votes: 1 
      }]);
      if (error) alert(error.message);
    }
  };

  const handleVote = async (song) => {
    await supabase.from('songs').update({ votes: song.votes + 1 }).eq('id', song.id);
  };

  const handleSongEnd = async (songId) => {
    await supabase.from('songs').delete().eq('id', songId);
  };

  return (
    <div className="song-list" style={{ padding: '20px', color: 'white' }}>
      
      {/* --- NOW PLAYING --- */}
      {sortedQueue.length > 0 ? (
        <div className="now-playing-card" style={{ background: '#181818', padding: '20px', borderRadius: '15px', marginBottom: '30px' }}>
          <small style={{ color: '#1db954' }}>NOW PLAYING</small>
          <h2>{sortedQueue[0].title}</h2>
          <p style={{ opacity: 0.6 }}>{sortedQueue[0].artist}</p>
          
          <div style={{ marginTop: '20px' }}>
            {isAdmin ? (
              !spotifyToken ? (
                <button onClick={() => redirectToSpotifyAuth()} className="auth-btn" style={{ width: '100%', padding: '12px', background: '#1db954', border: 'none', borderRadius: '25px', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>
                  🔐 Connect Spotify
                </button>
              ) : !hasStarted ? (
                <button onClick={() => setHasStarted(true)} className="auth-btn" style={{ width: '100%', padding: '12px', background: '#1db954', border: 'none', borderRadius: '25px', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>
                  ▶️ Start Player
                </button>
              ) : (
                <SpotifyWebPlayer token={spotifyToken} trackUri={`spotify:track:${sortedQueue[0].spotify_id}`} onSongEnd={() => handleSongEnd(sortedQueue[0].id)} />
              )
            ) : (
              <div style={{ padding: '10px', border: '1px solid #333', textAlign: 'center' }}>🎧 Live on SoundSpace</div>
            )}
          </div>
        </div>
      ) : (
        <div className="now-playing-card" style={{ textAlign: 'center', padding: '20px', background: '#181818', borderRadius: '15px' }}>
          <h3>Queue is Empty</h3>
        </div>
      )}

      {/* --- TRENDING LIST --- */}
      <section style={{ marginBottom: '30px' }}>
        <h3 style={{ color: '#1db954' }}>🇮🇳 India Top 25</h3>
        <div style={{ display: 'flex', overflowX: 'auto', gap: '15px', padding: '10px 0' }}>
          {trendingSongs.map((song, i) => (
            <div key={i} className="trending-item" onClick={() => addTrending(song)} style={{ minWidth: '130px', textAlign: 'center', cursor: 'pointer' }}>
              <img src={song.album_art} alt="art" style={{ width: '120px', borderRadius: '10px' }} />
              <div style={{ fontSize: '0.8rem', marginTop: '5px', fontWeight: 'bold' }}>{song.title}</div>
              <div style={{ fontSize: '0.7rem', opacity: 0.5 }}>+ Add</div>
            </div>
          ))}
        </div>
      </section>

      {/* --- UP NEXT --- */}
      <div className="queue-section">
        <h3>🚀 Up Next</h3>
        {sortedQueue.length > 0 ? (
          sortedQueue.map((song, index) => (
            <div key={song.id} className="song-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0', borderBottom: '1px solid #222' }}>
              <div>
                <div style={{ fontWeight: index === 0 ? 'bold' : 'normal', color: index === 0 ? '#1db954' : 'white' }}>
                  {song.title} {index === 0 && "(Playing)"}
                </div>
                <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>{song.artist}</div>
              </div>
              <button onClick={() => handleVote(song)} style={{ background: 'transparent', border: '1px solid #1db954', color: '#1db954', padding: '5px 12px', borderRadius: '15px', cursor: 'pointer' }}>
                Vote ({song.votes})
              </button>
            </div>
          ))
        ) : (
          <p style={{ opacity: 0.4, textAlign: 'center' }}>No songs in queue.</p>
        )}
      </div>

      <AddSong />
    </div>
  );
}

export default SongList;