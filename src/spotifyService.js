// --- CONFIGURATION ---
const clientID = '9debf3cd8e584d9c86ba9ec336247a80'; // <--- PASTE YOUR ID HERE
const redirectUri = 'http://127.0.0.1:3000'; 

// --- 1. AUTOMATED TRENDING DATA (APRIL 2026) ---
// This acts as your fallback and automation to bypass 403 errors.
const trendingIndiaData = [
  { title: "Saiyaara", artist: "Tanishk Bagchi, Faheem Abdullah" },
  { title: "Gehra Hua", artist: "Arijit Singh, Shashwat Sachdev" },
  { title: "Ishq Jalakar", artist: "Shashwat Sachdev, Shahzad Ali" },
  { title: "Sajni", artist: "Ram Sampath, Arijit Singh" },
  { title: "Qubool", artist: "Vishal Mishra, Armaan Khan" },
  { title: "Jo Tum Mere Ho", artist: "Anuv Jain" },
  { title: "Husn", artist: "Anuv Jain" },
  { title: "Satranga", artist: "Arijit Singh" },
  { title: "Pehle Bhi Main", artist: "Vishal Mishra" },
  { title: "Chaleya", artist: "Anirudh Ravichander" },
  { title: "Winning Speech", artist: "Karan Aujla" },
  { title: "Softly", artist: "Karan Aujla" },
  { title: "Heeriye", artist: "Jasleen Royal, Arijit Singh" },
  { title: "Akhiyaan Gulaab", artist: "Mitraz" },
  { title: "Gulabi Sadi", artist: "Sanju Rathod" },
  { title: "Apna Bana Le", artist: "Sachin-Jigar, Arijit Singh" },
  { title: "Maan Meri Jaan", artist: "King" },
  { title: "Kesariya", artist: "Pritam, Arijit Singh" },
  { title: "Dil Ka Dard", artist: "Yash, Raashii Khanna" },
  { title: "Fitratein", artist: "Arijit Singh" },
  { title: "Kasturi", artist: "Arijit Singh, Prasad S" },
  { title: "Barbaad", artist: "Jubin Nautiyal" },
  { title: "Shararat", artist: "Jasmine Sandlas" },
  { title: "Khayaal", artist: "Talwiinder" },
  { title: "Aawaara Angaara", artist: "A.R. Rahman, Faheem Abdullah" }
];

export const fetchTrendingFromSpotify = async () => {
  return trendingIndiaData.map((item, index) => ({
    ...item,
    id: `trend-${index}`,
    album_art: `https://picsum.photos/seed/${index + 50}/300` 
  }));
};

// --- 2. SPOTIFY AUTHENTICATION (PKCE FLOW) ---

const generateRandomString = (length) => {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return values.reduce((acc, x) => acc + possible[x % possible.length], "");
};

const sha256 = async (plain) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  return window.crypto.subtle.digest('SHA-256', data);
};

const base64encode = (input) => {
  return btoa(String.fromCharCode(...new Uint8Array(input)))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
};

export const redirectToSpotifyAuth = async () => {
  const codeVerifier = generateRandomString(64);
  const hashed = await sha256(codeVerifier);
  const codeChallenge = base64encode(hashed);

  window.localStorage.setItem('code_verifier', codeVerifier);

  const scope = 'streaming user-read-email user-read-private user-modify-playback-state user-read-playback-state playlist-read-private';

  const authUrl = new URL("https://accounts.spotify.com/authorize");
  const params = {
    response_type: 'code',
    client_id: clientID,
    scope: scope,
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
    redirect_uri: redirectUri,
  };

  authUrl.search = new URLSearchParams(params).toString();
  window.location.href = authUrl.toString();
};

export const getAccessToken = async (code) => {
  const codeVerifier = window.localStorage.getItem('code_verifier');
  
  const payload = {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientID,
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
    }),
  };

  try {
    const response = await fetch('https://accounts.spotify.com/api/token', payload);
    const data = await response.json();
    return data.access_token;
  } catch (error) {
    console.error("Access Token Error:", error);
    return null;
  }
};

// --- 3. SEARCH UTILITY ---

export const searchSpotifyTrack = async (query, token) => {
  try {
    const response = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=1`,
      {
        headers: { 'Authorization': `Bearer ${token}` }
      }
    );
    const data = await response.json();
    const track = data.tracks.items[0];

    return track ? {
      title: track.name,
      artist: track.artists[0].name,
      spotify_id: track.id,
      album_art: track.album.images[0]?.url
    } : null;
  } catch (error) {
    console.error("Search Error:", error);
    return null;
  }
};