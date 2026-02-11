const mongoose = require("mongoose");

const PrivateMessageSchema = new mongoose.Schema({
  from_user: {
    type: String,
    required: [true, "from_user is required"],
    trim: true,
    lowercase: true
  },
  to_user: {
    type: String,
    required: [true, "to_user is required"],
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

PrivateMessageSchema.statics.findConversation = function (userA, userB, limit = 50) {
  const a = userA.toLowerCase().trim();
  const b = userB.toLowerCase().trim();

  return this.find({
    $or: [
      { from_user: a, to_user: b },
      { from_user: b, to_user: a }
    ]
  })
    .sort({ date_sent: -1 })
    .limit(limit);
};

const PrivateMessage = mongoose.model("PrivateMessage", PrivateMessageSchema);
module.exports = PrivateMessage;
