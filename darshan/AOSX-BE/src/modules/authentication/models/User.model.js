import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: function () {
      return !this.signupWithGoogle;
    },
  },
  name: {
    type: String,
    trim: true,
  },
  signupWithGoogle: {
    type: Boolean,
    default: false,
  },
  googleId: {
    type: String,
    sparse: true,
  },
  profilePicture: {
    type: String,
  },
  walletId: {
    type: String,
    unique: true,
    default: null
  },
  // User activity status for moderation
  status: {
    type: String,
    enum: ['active', 'deleted', 'banned'],
    default: 'active'
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  lastLogin: {
    type: Date,
  },
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  // Ensure status field exists for all users
  if (!this.status) {
    this.status = 'active';
  }

  if (!this.isModified('password') || this.signupWithGoogle) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (this.signupWithGoogle) {
    return false;
  }
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
