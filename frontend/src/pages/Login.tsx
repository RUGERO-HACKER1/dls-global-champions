// frontend/src/pages/Login.tsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Used for redirection after login
import { useAuth } from '../context/AuthContext';

// Define the shape of the login form state
interface ILoginFormState {
  email: string;
  password: string;
}

const Login: React.FC = () => {
  const [formData, setFormData] = useState<ILoginFormState>({
    email: '',
    password: '',
  });
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' | '' }>({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { loginWithCredentials } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setIsLoading(true);

    try {
      // Use centralized auth context to perform login and persist token/user
      await loginWithCredentials(formData);
      setMessage({ text: 'Login successful!', type: 'success' });
      // Redirect to dashboard
      setTimeout(() => navigate('/dashboard'), 600);

    } catch (err) {
      console.error(err);
      const msg = err instanceof Error ? err.message : 'A network error occurred. Please try again.';
      setMessage({ text: msg, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  // Uses the global CSS classes defined in index.css
  const getMessageClasses = () => {
    if (message.type === 'success') return 'message-success';
    if (message.type === 'error') return 'message-error';
    return '';
  };

  return (
    <div id="register-container"> {/* Reusing the layout ID for consistency */}
      <div id="registration-card">
        <h1>Player Login</h1>
        <p>Access your tournament profile and match schedule.</p>

        {message.text && (
          <div className={getMessageClasses()}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-content">
          
          {/* Email */}
          <div>
            <label htmlFor="email" className="input-label">Email Address</label>
            <input
              type="email"
              name="email"
              id="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="input-field"
            />
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="input-label">Password</label>
            <input
              type="password"
              name="password"
              id="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="input-field"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="submit-button"
            style={{marginTop: '20px'}}
          >
            {isLoading ? 'Logging In...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;