const express = require("express");
const GroupMessage = require("../models/GroupMessage");
const PrivateMessage = require("../models/PrivateMessage");

const app = express();

//Predefined Rooms (your list)
const ROOMS = ["Arts", "Games", "Hiking", "Sports", "Social"];

//Get Rooms
//GET http://localhost:3000/rooms
app.get("/rooms", async (req, res) => {
  try {
    res.status(200).send(JSON.stringify({ status: true, rooms: ROOMS }));
  } catch (err) {
    res.status(500).send(JSON.stringify({ status: false, message: err.message }));
  }
});

//Get recent group messages by room
//GET http://localhost:3000/messages/group?room=covid19
app.get("/messages/group", async (req, res) => {
  try {
    if (!req.query.room) {
      return res.status(400).send(JSON.stringify({ status: false, message: "room query parameter is required" }));
    }

    const room = req.query.room.toLowerCase().trim();
    const messages = await GroupMessage.findRecentByRoom(room, 50);

    // return oldest first for UI
    res.status(200).send(messages.reverse());
  } catch (err) {
    res.status(500).send(JSON.stringify({ status: false, message: err.message }));
  }
});

//Get private conversation
//GET http://localhost:3000/messages/private?userA=pritamworld&userB=moxdroid
app.get("/messages/private", async (req, res) => {
  try {
    const { userA, userB } = req.query;

    if (!userA || !userB) {
      return res.status(400).send(JSON.stringify({ status: false, message: "userA and userB are required" }));
    }

    const messages = await PrivateMessage.findConversation(userA, userB, 50);
    res.status(200).send(messages.reverse());
  } catch (err) {
    res.status(500).send(JSON.stringify({ status: false, message: err.message }));
  }
});

module.exports = app;
