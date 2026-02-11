const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    unique: true,
    required: [true, "Username is required"],
    minlength: [3, "Username should be at least 3 characters"],
    maxlength: [30, "Username should be at most 30 characters"],
    trim: true,
    lowercase: true
  },
  firstname: {
    type: String,
    required: [true, "First Name is required"],
    minlength: [2, "First Name should be at least 2 characters"],
    maxlength: [100, "First Name should be at most 100 characters"],
    trim: true,
    lowercase: true
  },
  lastname: {
    type: String,
    required: [true, "Last Name is required"],
    minlength: [2, "Last Name should be at least 2 characters"],
    maxlength: [100, "Last Name should be at most 100 characters"],
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    minlength: [4, "Password should be at least 4 characters"],
    maxlength: [200, "Password should be at most 200 characters"],
    trim: true
  },
  createdon: {
    type: Date,
    default: Date.now
  }
});

// Virtual Field
UserSchema.virtual("fullname")
  .get(function () {
    return this.firstname + " " + this.lastname;
  });

// Instance Method
UserSchema.methods.getFullname = function () {
  return this.firstname + " " + this.lastname;
};

// Static Method
UserSchema.statics.findByUsername = function (username) {
  return this.findOne({ username: username.toLowerCase().trim() });
};

const User = mongoose.model("User", UserSchema);
module.exports = User;
