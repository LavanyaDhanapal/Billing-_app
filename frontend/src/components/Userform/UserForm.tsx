import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser, loginUser } from "../../api/user";
import { LoginResponse } from "../../types/User";
import "./UserForm.scss";

interface Props {
  companyId: number;               // added: required number (App only renders when companyId is present)
  tenantId: string;                // added: tenant id (App ensures it's present)
  onSuccess: (user?: LoginResponse) => void;
}

const UserForm: React.FC<Props> = ({ onSuccess, companyId, tenantId }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
  });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!form.email || !form.password) {
      setError("⚠️ Email and password are required.");
      return false;
    }
    if (!isLogin && (!form.name || !form.role)) {
      setError("⚠️ Please fill all fields.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!validateForm()) return;

    setLoading(true);
    try {
      if (isLogin) {
        // loginUser should return LoginResponse (with token, userId, etc.)
        const result = await loginUser({
          email: form.email,
          password: form.password,
        });

        // Persist token and tenant/company if returned by backend
        if (result?.token) {
          localStorage.setItem("token", result.token);
        }
        // optional: if backend returns tenantId/companyId in login response, persist them
        if ((result as any).tenantId) {
          localStorage.setItem("tenantId", (result as any).tenantId);
        }
        if ((result as any).companyId) {
          localStorage.setItem("companyId", String((result as any).companyId));
        }

        setMessage("✅ Login successful!");
        onSuccess(result);
        navigate("/dashboard");
      } else {
        // register user (your backend registerUser shape may return success/token - check)
        const res = await registerUser({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          companyId,
        });

        if (res?.success === false) {
          // backend returned error shape
          throw new Error(res.message || "Registration failed");
        }

        // optionally if backend returns token on register, save it:
        if (res?.token) {
          localStorage.setItem("token", res.token);
        }

        setMessage("✅ Registration successful!");
        onSuccess(); // no LoginResponse available by default
        navigate("/dashboard");
      }

      setForm({ name: "", email: "", password: "", role: "" });
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      // Show an informative message
      setError(err?.response?.data?.message || err?.message || "❌ Operation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-background">
      <form onSubmit={handleSubmit} className="user-form">
        <h3>{isLogin ? "Login" : "Register"}</h3>

        {message && <div className="alert success">{message}</div>}
        {error && <div className="alert error">{error}</div>}

        {!isLogin && (
          <>
            <div className="form-field">
              <label>Name:</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            <div className="form-field">
              <label>Role:</label>
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                disabled={loading}
              >
                <option value="">Select Role</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
            </div>
          </>
        )}

        <div className="form-field">
          <label>Email:</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            disabled={loading}
          />
        </div>

        <div className="form-field password-field">
          <label>Password:</label>
          <div className="password-input" style={{ display: "flex", alignItems: "center" }}>
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              disabled={loading}
              style={{ flex: 1 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="toggle-password"
              style={{ marginLeft: 8 }}
            >
              {showPassword ? "🙈" : "👁"}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? (isLogin ? "Logging in..." : "Registering...") : isLogin ? "Login" : "Register"}
        </button>

        <p
          className="toggle-link"
          onClick={() => {
            if (!loading) {
              setIsLogin(!isLogin);
              setError(null);
              setMessage(null);
              setForm({ name: "", email: "", password: "", role: "" });
            }
          }}
          style={{ cursor: loading ? "not-allowed" : "pointer", marginTop: 10, color: "blue" }}
        >
          {isLogin ? "New user? Register here" : "Already have an account? Login"}
        </p>
      </form>
    </div>
  );
};

export default UserForm;
