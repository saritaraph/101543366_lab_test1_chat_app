const mongoose = require("mongoose");

const GroupMessageSchema = new mongoose.Schema({
  from_user: {
    type: String,
    required: [true, "from_user is required"],
    trim: true,
    lowercase: true
  },
  room: {
    type: String,
    required: [true, "room is required"],
    trim: true,
    lowercase: true
  },
  message: {
    type: String,
    required: [true, "message is required"],
    minlength: [1, "message cannot be empty"],
    maxlength: [1000, "message should be at most 1000 characters"],
    trim: true
  },
  date_sent: {
    type: Date,
    default: Date.now
  }
});

GroupMessageSchema.statics.findRecentByRoom = function (room, limit = 50) {
  return this.find({ room: room.toLowerCase().trim() })
    .sort({ date_sent: -1 })
    .limit(limit);
};

const GroupMessage = mongoose.model("GroupMessage", GroupMessageSchema);
module.exports = GroupMessage;
