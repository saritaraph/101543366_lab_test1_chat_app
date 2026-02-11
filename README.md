## Chat Application
This application is a real-time chat app built using React on the frontend and Node.js with Express, Socket.io, and MongoDB on the backend. It allows users to sign up, log in, join chat rooms, send messages in real time, and send private messages to other users while in the chat rooms.


## User Authentication
-Users can sign up with a unique username.
-Users can log in using their credentials.
-After login, the user information is stored in localStorage to keep the session active.
-If a user is not logged in, they cannot access the chat page and are redirected to login.
![Login Page](screenshots/login.png)

## Chat Rooms
-After logging in, users see a list of predefined chat rooms (devops, cloud computing, covid19, sports, nodejs).
-A user can join one room at a time.
-When a user joins or leaves a room:
  -A system message is shown to everyone in that room.
-Messages sent in a room are:
  -Real-time
  -Only visible to users in the same room
  -Saved in MongoDB for message history


## Active Users in Room
-The app keeps track of:
  -Who is currently connected
  -Who is inside each room
-Each room shows a live list of users currently in that group chat, updated when users join or leave.

## Private Messaging
-Users can send private messages to other users by typing their username.
Private messages:
  -Are sent only to the sender and the receiver
  -Are not visible in group chats
  -Are stored in MongoDB
-If the receiving user is online, they receive the message instantly.


## Data Persistence (MongoDB)
-The app uses three MongoDB schemas:
-User – stores user account information
-GroupMessage – stores messages sent in chat rooms
-PrivateMessage – stores private messages between two users
-All messages are saved so they can be retrieved later.