// frontend/src/pages/Register.tsx (FINAL PURE CSS VERSION)

import React, { useState } from 'react';
import type { IPlayerRegion } from '../interfaces/PlayerInterfaces';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

// Define the shape of the form state
interface IFormState {
  dlsUsername: string;
  email: string;
  password: string;
  whatsappNumber: string;
  region: IPlayerRegion;
}

// Define regions for the dropdown
const regions: IPlayerRegion[] = ['AFRICA', 'EUROPE', 'ASIA', 'AMERICAS'];

// The entry fee details
const ENTRY_FEE = {
  currency: 'RWF', 
  amount: 500,
  display: '500 RWF'
};

const Register: React.FC = () => {
  const [formData, setFormData] = useState<IFormState>({
    dlsUsername: '',
    email: '',
    password: '',
    whatsappNumber: '',
    region: 'AFRICA',
  });
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' | '' }>({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);
  const { loginWithCredentials } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setIsLoading(true);

    const registrationData = {
      ...formData,
      feeCurrency: ENTRY_FEE.currency,
      feeAmount: ENTRY_FEE.amount,
    };

    try {
      // NOTE: Using the correct backend URL
      const response = await fetch('http://localhost:5000/api/players/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registrationData),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ text: data.message || 'Registration successful! Logging you in...', type: 'success' });
        // Auto-login the user after registration (using email & password they just provided)
        try {
          await loginWithCredentials({ email: formData.email, password: formData.password });
          navigate('/dashboard');
        } catch (loginErr) {
          // If auto-login fails, prompt user to login manually
          console.error('Auto-login failed:', loginErr);
          setMessage({ text: 'Registered successfully. Please login to continue.', type: 'success' });
        }
      } else {
        setMessage({ text: data.message || 'Registration failed due to server error.', type: 'error' });
      }

    } catch (err) {
      console.error(err);
      // This is the error seen due to the CORS/network failure
      setMessage({ text: 'A network error occurred. Please try again.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const getMessageClasses = () => {
    if (message.type === 'success') return 'message-success';
    if (message.type === 'error') return 'message-error';
    return '';
  };

  return (
    <div id="register-container">
      <div id="registration-card">
        <h1>DLS 25 Global Champions</h1>
        <p>Join the Kigali Tour: Limited Spots!</p>

        {message.text && (
          <div className={getMessageClasses()}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-content">
          
          {/* DLS Username */}
          <div>
            <label htmlFor="dlsUsername" className="input-label">DLS Username</label>
            <input
              type="text"
              name="dlsUsername"
              id="dlsUsername"
              value={formData.dlsUsername}
              onChange={handleChange}
              required
              className="input-field"
            />
          </div>

          {/* Region Dropdown */}
          <div>
            <label htmlFor="region" className="input-label">Select Region</label>
            <select
              name="region"
              id="region"
              value={formData.region}
              onChange={handleChange}
              required
              className="select-field"
            >
              {regions.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <p style={{fontSize: '0.75rem', color: '#aeb8c3', marginTop: '4px', textAlign: 'left', marginBottom: '0'}}>Competition fairness relies on accurate regional grouping.</p>
          </div>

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
              minLength={8}
              className="input-field"
            />
          </div>

          {/* WhatsApp Number */}
          <div>
            <label htmlFor="whatsappNumber" className="input-label">WhatsApp Number (+250...)</label>
            <input
              type="text"
              name="whatsappNumber"
              id="whatsappNumber"
              value={formData.whatsappNumber}
              onChange={handleChange}
              required
              className="input-field"
              placeholder="e.g., +25078xxxxxxx"
            />
          </div>
          
          {/* Fee Notice */}
          <div className="fee-notice">
            <p style={{fontWeight: 'bold', color: '#ffc107'}}>Entry Fee: {ENTRY_FEE.display}</p>
            <p style={{fontSize: '0.75rem'}}>By submitting, you agree to pay the fee to complete registration.</p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="submit-button"
          >
            {isLoading ? 'Processing...' : 'Register & Proceed to Payment'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;