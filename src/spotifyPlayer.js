// src/SpotifyPlayer.js
import React from 'react';
import SpotifyPlayer from 'react-spotify-web-playback';

const SpotifyWebPlayer = ({ token, trackUri, onSongEnd }) => {
  if (!token || !trackUri) return null;

  return (
    <div style={{ marginTop: '20px', borderRadius: '10px', overflow: 'hidden' }}>
      <SpotifyPlayer
        token={token}
        uris={[trackUri]}
        autoPlay={true}
        play={true}
        callback={(state) => {
          // Trigger the next song when current one finishes
          if (state.type === 'track_end' || (state.progressMs === 0 && !state.isPlaying && state.status === 'READY' && state.previousTracks.length > 0)) {
            onSongEnd();
          }
        }}
        styles={{
          activeColor: '#1db954',
          bgColor: '#181818',
          color: '#fff',
          loaderColor: '#1db954',
          sliderColor: '#1db954',
          trackArtistColor: '#ccc',
          trackNameColor: '#fff',
          height: '80px',
        }}
      />
    </div>
  );
};

export default SpotifyWebPlayer;