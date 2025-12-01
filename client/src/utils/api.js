// Is function ko hum har API call ke liye istemal kareinge

// Yeh function automatically 'Authorization' header add kar dega
const fetchWithAuth = async (url, options = {}) => {
  // 1. Local storage se token nikalein
  const token = localStorage.getItem('token');

  // 2. Default headers set karein
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  // 3. Agar token hai, toh usko 'Authorization' header mein add karein
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  // 4. Request ke options ko merge karein
  const finalOptions = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers, // Agar specific headers hain, woh bhi add karein
    },
  };

  // 5. Fetch call karein
  const response = await fetch(url, finalOptions);
  
  // 6. Agar token invalid hai (e.g., 401 error), toh user ko logout kar dein
  if (response.status === 401) {
    // Auth data clear karein
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('currentUserId');
    // User ko login page par bhej dein aur page refresh karein
    window.location.href = '/login'; 
    // Error throw karein taake component ko pata chale request fail ho gayi
    throw new Error('User not authenticated');
  }

  return response;
};

export default fetchWithAuth;