import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { getJSON } from "../lib/api";

export default function Chat() {
  const nav = useNavigate();
  const user = useMemo(() => JSON.parse(localStorage.getItem("chat_user") || "null"), []);
  const socketRef = useRef(null);

  const [roomUserList, setRoomUserList] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [room, setRoom] = useState("");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typingUser, setTypingUser] = useState("");

  // private message states
  const [toUser, setToUser] = useState("");
  const [privateText, setPrivateText] = useState("");
  const [privateMsgs, setPrivateMsgs] = useState([]);

  const typingTimeout = useRef(null);

  // Load rooms
  useEffect(() => {
    (async () => {
      const { ok, data } = await getJSON("/rooms");
      if (ok) setRooms(data.rooms || []);
    })();
  }, []);

  // Connect socket ONCE
  useEffect(() => {
    const socket = io("http://localhost:3000");
    socketRef.current = socket;

    socket.on("connect", () => console.log("socket connected", socket.id));
    socket.on("connect_error", (err) => console.log("socket error", err.message));

    socket.on("group_message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("system_message", (msg) => {
      setMessages((prev) => [...prev, { ...msg, system: true }]);
    });

    socket.on("typing", (data) => {
      if (data.username && data.username !== user?.username) setTypingUser(data.username);
    });

    socket.on("stop_typing", () => setTypingUser(""));

    // listen for private messages
    socket.on("private_message", (msg) => {
      console.log("private_message:", msg);
      setPrivateMsgs((prev) => [...prev, msg]);
    });

    socket.on("error_message", (data) => {
      console.log("server error_message:", data);
    });

    socket.on("room_users", (data) => {
      if (data.room) setRoomUserList(data.users || []);
    });


    return () => socket.disconnect();
  }, []);

  async function joinRoom(selectedRoom) {
    if (!selectedRoom) return;

    const { ok, data } = await getJSON(`/messages/group?room=${encodeURIComponent(selectedRoom)}`);
    if (ok && Array.isArray(data)) setMessages(data);
    else setMessages([]);

    setRoom(selectedRoom);

    socketRef.current?.emit("join_room", {
      username: user.username,
      room: selectedRoom,
    });
  }

  function leaveRoom() {
    socketRef.current?.emit("leave_room");
    setRoom("");
    setMessages([]);
    setTypingUser("");
    setRoomUserList([]);
  }

  function logout() {
    localStorage.removeItem("chat_user");
    nav("/login");
  }

  function sendMessage() {
    const msg = text.trim();
    if (!room) return;
    if (!msg) return;

    socketRef.current?.emit("send_group_message", { message: msg });
    setText("");
    socketRef.current?.emit("stop_typing");
  }

  // send private message
  function sendPrivateMessage() {
    const u = toUser.trim().toLowerCase();
    const m = privateText.trim();
    if (!u || !m) return;

    socketRef.current?.emit("send_private_message", { to_user: u, message: m });
    setPrivateText("");
  }

  function onTyping(val) {
    setText(val);
    if (!room) return;

    socketRef.current?.emit("typing");

    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socketRef.current?.emit("stop_typing");
      setTypingUser("");
    }, 800);
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 className="mb-0">Chat App</h3>
          <small className="text-muted">Logged in as {user?.username}</small>
        </div>
        <div className="d-flex gap-2">
          {room ? (
            <button className="btn btn-outline-secondary" onClick={leaveRoom}>
              Leave Room
            </button>
          ) : null}
          <button className="btn btn-danger" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      <div className="row g-3">
        {/* Rooms */}
        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-2">Rooms</h5>
              <p className="text-muted mb-3" style={{ fontSize: 14 }}>
                Join one room to start chatting
              </p>

              <div className="d-grid gap-2">
                {rooms.map((r) => (
                  <button
                    key={r}
                    className={`btn ${room === r ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => joinRoom(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Chat */}
        <div className="col-md-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">{room ? `Room: ${room}` : "Pick a room"}</h5>
                <small className="text-muted">
                  {typingUser && room ? `${typingUser} is typing...` : room ? "Connected" : "Not in a room"}
                </small>
              </div>

              {room ? (
                <div className="mt-2 text-muted" style={{ fontSize: 13 }}>
                  <b>In room:</b>{" "}
                  {roomUserList.length ? roomUserList.join(", ") : "Just you (or loading...)"}
                </div>
              ) : null}


              <div className="border rounded p-3 mt-3 bg-light" style={{ height: 300, overflowY: "auto" }}>
                {messages.length === 0 ? (
                  <div className="text-muted">No messages yet.</div>
                ) : (
                  messages.map((m, idx) => {
                    if (m.system) {
                      return (
                        <div key={idx} className="text-muted fst-italic mb-2" style={{ fontSize: 13 }}>
                          {m.message}
                        </div>
                      );
                    }

                    const mine = m.from_user === user?.username;
                    return (
                      <div key={idx} className={`d-flex mb-2 ${mine ? "justify-content-end" : "justify-content-start"}`}>
                        <div
                          className={`p-2 rounded ${mine ? "bg-primary text-white" : "bg-white border"}`}
                          style={{ maxWidth: "75%" }}
                        >
                          <div style={{ fontSize: 12, opacity: 0.8 }}>{mine ? "You" : m.from_user}</div>
                          <div>{m.message}</div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="d-flex gap-2 mt-3">
                <input
                  className="form-control"
                  disabled={!room}
                  value={text}
                  onChange={(e) => onTyping(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder={room ? "Type your message..." : "Join a room first"}
                />
                <button className="btn btn-primary" disabled={!room} onClick={sendMessage}>
                  Send
                </button>
              </div>

              <div className="text-muted mt-2" style={{ fontSize: 12 }}>
              </div>

              {/* Private Messages */}
              <hr className="my-4" />
              <h6 className="mb-2">Private Message</h6>

              <div className="d-flex gap-2">
                <input
                  className="form-control"
                  value={toUser}
                  onChange={(e) => setToUser(e.target.value)}
                  placeholder="username"
                />

                <input
                  className="form-control"
                  value={privateText}
                  onChange={(e) => setPrivateText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      sendPrivateMessage();
                    }
                  }}
                  placeholder="Type private message..."
                />

                <button className="btn btn-outline-dark" onClick={sendPrivateMessage}>
                  Send
                </button>
              </div>

              <div className="mt-3 border rounded p-2 bg-light" style={{ maxHeight: 160, overflowY: "auto" }}>
                {privateMsgs.length === 0 ? (
                  <div className="text-muted" style={{ fontSize: 13 }}>
                    No private messages yet.
                  </div>
                ) : (
                  privateMsgs.map((m, i) => (
                    <div key={i} style={{ fontSize: 13 }} className="mb-1">
                      <b>{m.from_user}</b> ➜ <b>{m.to_user}</b>: {m.message}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
