import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { showErrorToast, showSuccessToast } from '../../utils/ToastUtils.jsx';
import { ToastContainer } from 'react-toastify';

// CSS styles (aap inko apni CSS file mein bhi daal sakte hain)
const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontFamily: 'Arial, sans-serif',
    textAlign: 'center',
  },
  card: {
    padding: '40px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    backgroundColor: '#ffffff',
    minWidth: '300px',
  },
  title: {
    fontSize: '24px',
    color: '#333',
    marginBottom: '20px',
  },
  message: {
    fontSize: '16px',
    color: '#555',
  },
  error: {
    fontSize: '16px',
    color: 'red',
  },
  button: {
    marginTop: '30px',
    padding: '10px 20px',
    fontSize: '16px',
    color: '#fff',
    backgroundColor: '#007bff',
    border: 'none',
    borderRadius: '5px',
    textDecoration: 'none',
    cursor: 'pointer',
  }
};

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'error'
  const [message, setMessage] = useState('Verifying your email, please wait...');

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      setStatus('error');
      setMessage('Invalid verification link. No token provided.');
      return;
    }

    const verifyToken = async () => {
      try {
        // Backend API ka URL
        const url = `http://localhost:8080/auth/verify-email?token=${token}`;
        const response = await fetch(url, { method: 'GET' });
        const result = await response.json();

        if (result.success) {
          setStatus('success');
          setMessage(result.message);
          showSuccessToast('Email verified! Redirecting to login...');
          // 3 second baad login page par bhej dein
          setTimeout(() => {
            navigate('/login');
          }, 3000);
        } else {
          setStatus('error');
          setMessage(result.message);
          showErrorToast(result.message);
        }
      } catch (err) {
        setStatus('error');
        setMessage('Failed to connect to the server. Please try again.');
        showErrorToast('Verification failed. Server error.');
      }
    };

    verifyToken();
  }, [searchParams, navigate]);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {status === 'verifying' && (
          <>
            <h2 style={styles.title}>Verifying...</h2>
            <p style={styles.message}>{message}</p>
          </>
        )}
        {status === 'success' && (
          <>
            <h2 style={{ ...styles.title, color: 'green' }}>Success!</h2>
            <p style={styles.message}>{message}</p>
          </>
        )}
        {status === 'error' && (
          <>
            <h2 style={{ ...styles.title, color: 'red' }}>Verification Failed</h2>
            <p style={styles.error}>{message}</p>
            <Link to="/login" style={styles.button}>Back to Login</Link>
          </>
        )}
      </div>
      <ToastContainer />
    </div>
  );
};

export default VerifyEmail;