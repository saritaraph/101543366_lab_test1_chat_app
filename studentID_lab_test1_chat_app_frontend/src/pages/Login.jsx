import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { postJSON } from "../lib/api";

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [msg, setMsg] = useState("");

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");

    const payload = {
      username: form.username.trim().toLowerCase(),
      password: form.password,
    };

    const { ok, data } = await postJSON("/login", payload);
    if (!ok) return setMsg(data?.message || "Login failed");

    localStorage.setItem("chat_user", JSON.stringify(data.user));
    nav("/chat");
  }

  return (
    <div className="container py-5" style={{ maxWidth: 520 }}>
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <h3 className="mb-1">Login</h3>
          <p className="text-muted mb-4">Welcome back</p>

          {msg ? <div className="alert alert-danger py-2">{msg}</div> : null}

          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input
                className="form-control"
                name="username"
                value={form.username}
                onChange={onChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                className="form-control"
                type="password"
                name="password"
                value={form.password}
                onChange={onChange}
                required
              />
            </div>

            <button className="btn btn-primary w-100">Login</button>
          </form>

          <div className="mt-3 text-muted">
            New user?{" "}
            <Link to="/signup" className="text-decoration-none">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
