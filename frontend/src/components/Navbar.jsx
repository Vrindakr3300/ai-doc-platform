import { Link, useNavigate } from "react-router-dom";
import useProjectStore from "../store/useProjectStore";

const Navbar = () => {
  const navigate = useNavigate();
  const { token, setToken, clearProject } = useProjectStore();

  const handleLogout = () => {
    setToken(null);
    clearProject();
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="text-xl font-semibold text-indigo-600">
          AI Authoring
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link to="/" className="hover:text-indigo-600">
            Dashboard
          </Link>
          <Link to="/create" className="hover:text-indigo-600">
            Create Project
          </Link>
          {token ? (
            <button onClick={handleLogout} className="btn-outline text-xs">
              Logout
            </button>
          ) : (
            <Link to="/login" className="btn-primary text-xs">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;



