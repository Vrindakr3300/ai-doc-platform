import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register as registerRequest } from "../api/client";
import Loader from "../components/Loader";

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await registerRequest(form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to register");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto card mt-10">
      <h1 className="text-2xl font-semibold mb-4">Create an account</h1>
      {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-medium mb-1">Name</label>
          <input
            className="w-full border border-slate-200 rounded-lg p-2"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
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
          {loading ? <Loader /> : "Register"}
        </button>
        <p className="text-sm text-center">
          Already registered?{" "}
          <Link className="text-indigo-600" to="/login">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Register;



