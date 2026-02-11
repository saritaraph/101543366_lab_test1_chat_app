import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { postJSON } from "../lib/api";

export default function Signup() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    username: "",
    firstname: "",
    lastname: "",
    password: "",
  });
  const [msg, setMsg] = useState("");

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");

    const payload = {
      ...form,
      username: form.username.trim().toLowerCase(),
    };

    const { ok, data } = await postJSON("/signup", payload);
    if (!ok) return setMsg(data?.message || "Signup failed");

    setMsg("Signup successful! Redirecting to login...");
    setTimeout(() => nav("/login"), 600);
  }

  return (
    <div className="container py-5" style={{ maxWidth: 520 }}>
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <h3 className="mb-1">Signup</h3>
          <p className="text-muted mb-4">Create your account</p>

          {msg ? <div className="alert alert-info py-2">{msg}</div> : null}

          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input
                className="form-control"
                name="username"
                value={form.username}
                onChange={onChange}
                placeholder="e.g. sarah123"
                required
              />
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">First name</label>
                <input
                  className="form-control"
                  name="firstname"
                  value={form.firstname}
                  onChange={onChange}
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Last name</label>
                <input
                  className="form-control"
                  name="lastname"
                  value={form.lastname}
                  onChange={onChange}
                  required
                />
              </div>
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

            <button className="btn btn-primary w-100">Create Account</button>
          </form>

          <div className="mt-3 text-muted">
            Already have an account?{" "}
            <Link to="/login" className="text-decoration-none">
              Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
