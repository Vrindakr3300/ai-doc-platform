import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../api/client";
import useProjectStore from "../store/useProjectStore";
import Loader from "../components/Loader";

const Login = () => {
  const navigate = useNavigate();
  const { setToken } = useProjectStore();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await login(form);
      localStorage.setItem("token", data.access_token);
      setToken(data.access_token);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto card mt-10">
      <h1 className="text-2xl font-semibold mb-4">Sign in to your workspace</h1>
      {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            className="w-full border border-slate-200 rounded-lg p-2"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input
            type="password"
            className="w-full border border-slate-200 rounded-lg p-2"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </div>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? <Loader /> : "Login"}
        </button>
        <p className="text-sm text-center">
          Need an account?{" "}
          <Link className="text-indigo-600" to="/register">
            Register instead
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;



