const express = require("express");
const User = require("../models/User");

const app = express();

//Signup (Create User)
//POST http://localhost:3000/signup
//Body (JSON): { username, firstname, lastname, password }
app.post("/signup", async (req, res) => {
  try {
    // normalize username
    const username = (req.body.username || "").toLowerCase().trim();
    req.body.username = username;

    const existing = await User.findByUsername(username);
    if (existing) {
      return res.status(400).send(JSON.stringify({ status: false, message: "Username already exists" }));
    }

    const user = new User(req.body);
    await user.save();

    res.status(201).send(JSON.stringify({ status: true, message: "Signup successful", user: { username: user.username, fullname: user.fullname } }));
  } catch (err) {
    res.status(500).send(JSON.stringify({ status: false, message: err.message }));
  }
});

//Login
//POST http://localhost:3000/login
//Body (JSON): { username, password }
app.post("/login", async (req, res) => {
  try {
    const username = (req.body.username || "").toLowerCase().trim();
    const password = (req.body.password || "").trim();

    const user = await User.findByUsername(username);
    if (!user) {
      return res.status(401).send(JSON.stringify({ status: false, message: "Invalid username or password" }));
    }

    // Simple match (lab style). If your prof expects hashing later we can add bcrypt.
    if (user.password !== password) {
      return res.status(401).send(JSON.stringify({ status: false, message: "Invalid username or password" }));
    }

    res.status(200).send(JSON.stringify({
      status: true,
      message: "Login successful",
      user: { username: user.username, fullname: user.fullname }
    }));
  } catch (err) {
    res.status(500).send(JSON.stringify({ status: false, message: err.message }));
  }
});

module.exports = app;
