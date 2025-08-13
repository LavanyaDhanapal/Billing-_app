// src/components/CreateCompany.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './CreateCompany.scss';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface CreateCompanyProps {
  setCompanyId: (id: number) => void;
  setToken: (token: string) => void;
}

const CreateCompany: React.FC<CreateCompanyProps> = ({ setCompanyId, setToken }) => {
  const [isLogin, setIsLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [registerData, setRegisterData] = useState({
    name: '',
    adminEmail: '',
    adminPassword: '',
  });

  const [loginData, setLoginData] = useState({
    tenantId: '',
    adminEmail: '',
    adminPassword: '',
  });

  const [errors, setErrors] = useState({
    name: '',
    adminEmail: '',
    adminPassword: '',
    tenantId: '',
    adminEmailLogin: '',
    adminPasswordLogin: '',
  });

  useEffect(() => {
    const savedTenantId = localStorage.getItem('tenantId');
    if (savedTenantId) {
      setLoginData((prev) => ({ ...prev, tenantId: savedTenantId }));
    }
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'register' | 'login'
  ) => {
    const { name, value } = e.target;
    if (type === 'register') {
      setRegisterData((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => ({ ...prev, [name]: '' }));
    } else {
      setLoginData((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateRegister = () => {
    let isValid = true;
    const newErrors = { name: '', adminEmail: '', adminPassword: '' };
    if (!registerData.name.trim()) {
      newErrors.name = 'Company name is required';
      isValid = false;
    }
    if (!registerData.adminEmail.trim()) {
      newErrors.adminEmail = 'Email is required';
      isValid = false;
    } else if (!/^\S+@\S+\.\S+$/.test(registerData.adminEmail)) {
      newErrors.adminEmail = 'Invalid email format';
      isValid = false;
    }
    if (!registerData.adminPassword.trim()) {
      newErrors.adminPassword = 'Password is required';
      isValid = false;
    } else if (registerData.adminPassword.length < 6) {
      newErrors.adminPassword = 'Password must be at least 6 characters';
      isValid = false;
    }
    setErrors((prev) => ({ ...prev, ...newErrors }));
    return isValid;
  };

  const validateLogin = () => {
    let isValid = true;
    const newErrors = { tenantId: '', adminEmail: '', adminPassword: '' };
    if (!loginData.tenantId.trim()) {
      newErrors.tenantId = 'Tenant ID is required';
      isValid = false;
    }
    if (!loginData.adminEmail.trim()) {
      newErrors.adminEmail = 'Email is required';
      isValid = false;
    } else if (!/^\S+@\S+\.\S+$/.test(loginData.adminEmail)) {
      newErrors.adminEmail = 'Invalid email format';
      isValid = false;
    }
    if (!loginData.adminPassword.trim()) {
      newErrors.adminPassword = 'Password is required';
      isValid = false;
    }
    setErrors((prev) => ({ ...prev, ...newErrors }));
    return isValid;
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateRegister()) return;

    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerData),
      });
      const result = await response.json();

      if (response.ok) {
        toast.success(`✅ Company "${result.company.name}" registered! Please login.`);
        localStorage.setItem('tenantId', result.company.tenantId);
        setLoginData({
          tenantId: result.company.tenantId,
          adminEmail: registerData.adminEmail,
          adminPassword: registerData.adminPassword,
        });
        setIsLogin(true);
      } else {
        toast.error(result.error || '❌ Registration failed');
      }
    } catch (err) {
      toast.error('❌ Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLogin()) return;

    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/companies/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData),
      });
      const result = await response.json();

      if (response.ok) {
        toast.success('✅ Login successful');
        localStorage.setItem('token', result.token);
        localStorage.setItem('companyId', result.company.id?.toString() || '');
        localStorage.setItem('tenantId', result.company.tenantId || '');
        setCompanyId(result.company.id);
        setToken(result.token);
        navigate('/user-list');
      } else {
        toast.error(result.error || '❌ Login failed');
      }
    } catch (err) {
      toast.error('❌ Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="company-auth-container">
      <h2>{isLogin ? 'Company Login' : 'Register Company'}</h2>

      <form onSubmit={isLogin ? handleLoginSubmit : handleRegisterSubmit}>
        {!isLogin && (
          <>
            <div className="form-group">
              <label>Company Name *</label>
              <input
                type="text"
                name="name"
                value={registerData.name}
                onChange={(e) => handleChange(e, 'register')}
                className={errors.name ? 'error' : ''}
                autoComplete="organization"
              />
              {errors.name && <small className="error-text">{errors.name}</small>}
            </div>

            <div className="form-group">
              <label>Admin Email *</label>
              <input
                type="email"
                name="adminEmail"
                value={registerData.adminEmail}
                onChange={(e) => handleChange(e, 'register')}
                className={errors.adminEmail ? 'error' : ''}
                autoComplete="email"
              />
              {errors.adminEmail && <small className="error-text">{errors.adminEmail}</small>}
            </div>

            <div className="form-group">
              <label>Admin Password *</label>
              <input
                type="password"
                name="adminPassword"
                value={registerData.adminPassword}
                onChange={(e) => handleChange(e, 'register')}
                className={errors.adminPassword ? 'error' : ''}
                autoComplete="new-password"
              />
              {errors.adminPassword && <small className="error-text">{errors.adminPassword}</small>}
            </div>
          </>
        )}

        {isLogin && (
          <>
            <input type="hidden" name="tenantId" value={loginData.tenantId} />

            <div className="form-group">
              <label>Admin Email *</label>
              <input
                type="email"
                name="adminEmail"
                value={loginData.adminEmail}
                onChange={(e) => handleChange(e, 'login')}
                className={errors.adminEmail ? 'error' : ''}
                autoComplete="email"
              />
              {errors.adminEmail && <small className="error-text">{errors.adminEmail}</small>}
            </div>

            <div className="form-group">
              <label>Admin Password *</label>
              <input
                type="password"
                name="adminPassword"
                value={loginData.adminPassword}
                onChange={(e) => handleChange(e, 'login')}
                className={errors.adminPassword ? 'error' : ''}
                autoComplete="current-password"
              />
              {errors.adminPassword && <small className="error-text">{errors.adminPassword}</small>}
            </div>
          </>
        )}

        <button type="submit" disabled={loading}>
          {loading ? (isLogin ? 'Logging in...' : 'Registering...') : (isLogin ? 'Login' : 'Register')}
        </button>
      </form>

      <p className="toggle-link" onClick={() => setIsLogin(!isLogin)} style={{ cursor: 'pointer' }}>
        {isLogin ? '← New company? Register here' : '→ Already have an account? Login'}
      </p>

      <ToastContainer position="top-right" />
    </div>
  );
};

export default CreateCompany;
