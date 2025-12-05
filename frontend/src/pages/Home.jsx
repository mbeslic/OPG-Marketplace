import { useState, useEffect } from 'react';
import api from '../utils/api';

function Home() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Test API connection
    const testAPI = async () => {
      try {
        const response = await api.get('/');
        setMessage(response.data.message);
      } catch (error) {
        setMessage('Error connecting to API');
        console.error('API Error:', error);
      } finally {
        setLoading(false);
      }
    };

    testAPI();
  }, []);

  return (
    <div>
      <h1>Welcome to OPG Marketplace</h1>
      <p>Connect with Croatian family farms and buy fresh, local products!</p>
      
      <div style={{ marginTop: '2rem', padding: '1rem', background: '#f0f0f0' }}>
        <h3>API Status:</h3>
        {loading ? (
          <p>Testing connection...</p>
        ) : (
          <p>{message}</p>
        )}
      </div>
    </div>
  );
}

export default Home;