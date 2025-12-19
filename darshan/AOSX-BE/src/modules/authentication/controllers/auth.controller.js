import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRE = '7d';

// Register with email/password
export const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and password are required' 
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists with this email' 
      });
    }

    const user = new User({
      email,
      password,
      name,
      signupWithGoogle: false,
    });

    await user.save();

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE }
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        signupWithGoogle: user.signupWithGoogle,
        walletId: user.walletId,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during registration' 
    });
  }
};

// Login with email/password
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and password are required' 
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    // Check user status
    if (user.status === 'deleted') {
      return res.status(403).json({ 
        success: false, 
        message: 'This account has been deleted' 
      });
    }

    if (user.status === 'banned') {
      return res.status(403).json({ 
        success: false, 
        message: 'This account has been banned' 
      });
    }

    if (user.signupWithGoogle) {
      return res.status(400).json({ 
        success: false, 
        message: 'This account uses Google Sign-In. Please login with Google.' 
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE }
    );

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        signupWithGoogle: user.signupWithGoogle,
        profilePicture: user.profilePicture,
        walletId: user.walletId,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login' 
    });
  }
};

// Google authentication
export const googleAuth = async (req, res) => {
  try {
    const { email, name, googleId, profilePicture } = req.body;

    if (!email || !googleId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and Google ID are required' 
      });
    }

    let user = await User.findOne({ email });

    if (user) {
      // Check user status
      if (user.status === 'deleted') {
        return res.status(403).json({ 
          success: false, 
          message: 'This account has been deleted' 
        });
      }

      if (user.status === 'banned') {
        return res.status(403).json({ 
          success: false, 
          message: 'This account has been banned' 
        });
      }

      if (!user.signupWithGoogle) {
        return res.status(400).json({ 
          success: false, 
          message: 'This email is already registered with password. Please login with email/password.' 
        });
      }

      user.name = name || user.name;
      user.profilePicture = profilePicture || user.profilePicture;
      user.lastLogin = new Date();
      await user.save();
    } else {
      user = new User({
        email,
        name,
        googleId,
        profilePicture,
        signupWithGoogle: true,
        isVerified: true,
        lastLogin: new Date(),
      });
      await user.save();
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE }
    );

    res.status(200).json({
      success: true,
      message: 'Authentication successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        signupWithGoogle: user.signupWithGoogle,
        profilePicture: user.profilePicture,
        walletId: user.walletId,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during Google authentication' 
    });
  }
};

// Verify token
export const verifyToken = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided' 
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Check user status
    if (user.status === 'deleted') {
      return res.status(403).json({ 
        success: false, 
        message: 'This account has been deleted' 
      });
    }

    if (user.status === 'banned') {
      return res.status(403).json({ 
        success: false, 
        message: 'This account has been banned' 
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        signupWithGoogle: user.signupWithGoogle,
        profilePicture: user.profilePicture,
        walletId: user.walletId,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired token' 
    });
  }
};

// Connect wallet
export const connectWallet = async (req, res) => {
  try {
    const { walletId } = req.body;
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided' 
      });
    }

    if (!walletId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Wallet ID is required' 
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Check user status
    if (user.status !== 'active') {
      return res.status(403).json({ 
        success: false, 
        message: 'Account is not active' 
      });
    }

    // Check if wallet is already connected to another user
    const existingWallet = await User.findOne({ walletId, _id: { $ne: user._id } });
    if (existingWallet) {
      return res.status(400).json({ 
        success: false, 
        message: 'This wallet is already connected to another account' 
      });
    }

    user.walletId = walletId;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Wallet connected successfully',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        signupWithGoogle: user.signupWithGoogle,
        profilePicture: user.profilePicture,
        walletId: user.walletId,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('Connect wallet error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false, 
        message: 'This wallet is already connected to another account' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Server error while connecting wallet' 
    });
  }
};

// Disconnect wallet
export const disconnectWallet = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided' 
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Check user status
    if (user.status !== 'active') {
      return res.status(403).json({ 
        success: false, 
        message: 'Account is not active' 
      });
    }

    user.walletId = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Wallet disconnected successfully',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        signupWithGoogle: user.signupWithGoogle,
        profilePicture: user.profilePicture,
        walletId: user.walletId,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('Disconnect wallet error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while disconnecting wallet' 
    });
  }
};
// Update user status (admin function)
export const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;

    // Validate status
    if (!['active', 'deleted', 'banned'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be: active, deleted, or banned'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const oldStatus = user.status;
    user.status = status;
    await user.save();

    console.log(`[Admin] User status updated: ${user.email} from "${oldStatus}" to "${status}"`);

    res.json({
      success: true,
      message: `User status updated from "${oldStatus}" to "${status}"`,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        status: user.status,
        updatedAt: new Date()
      }
    });
  } catch (error) {
    console.error('Error updating user status:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status',
      error: error.message
    });
  }
};

// Get user by status (admin function)
export const getUsersByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Validate status
    if (!['active', 'deleted', 'banned'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be: active, deleted, or banned'
      });
    }

    const skip = (page - 1) * limit;
    
    const users = await User.find({ status })
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalUsers = await User.countDocuments({ status });

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalUsers / limit),
          totalUsers,
          hasNext: skip + users.length < totalUsers,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Error getting users by status:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to get users by status',
      error: error.message
    });
  }
};

// Get all users with profiles (admin function)
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 50, search = '', status = 'all' } = req.query;
    const skip = (page - 1) * limit;

    // Build query
    let query = {};
    
    // Status filter
    if (status !== 'all') {
      query.status = status;
    }

    // Search filter
    if (search) {
      query.$or = [
        { email: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { walletId: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const totalUsers = await User.countDocuments(query);

    // Get user statistics
    const stats = await User.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Calculate today's date range (start and end of today in local timezone)
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    console.log(`[Stats] Calculating daily new users from ${startOfToday.toISOString()} to ${endOfToday.toISOString()}`);

    const userStats = {
      total: totalUsers,
      active: stats.find(s => s._id === 'active')?.count || 0,
      banned: stats.find(s => s._id === 'banned')?.count || 0,
      deleted: stats.find(s => s._id === 'deleted')?.count || 0,
      // Count users created today (daily new users)
      newUsers: await User.countDocuments({
        createdAt: { 
          $gte: startOfToday,
          $lt: endOfToday
        }
      })
    };

    res.json({
      success: true,
      data: {
        users,
        stats: userStats,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalUsers / limit),
          totalUsers,
          hasNext: skip + users.length < totalUsers,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Error getting all users:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to get users',
      error: error.message
    });
  }
};

// Update user data (admin function)
export const updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, walletId, status, profilePicture } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Validate status if provided
    if (status && !['active', 'deleted', 'banned'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be: active, deleted, or banned'
      });
    }

    // Check if email is already taken by another user
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email is already taken by another user'
        });
      }
    }

    // Check if wallet is already connected to another user
    if (walletId && walletId !== user.walletId) {
      const existingWallet = await User.findOne({ walletId, _id: { $ne: userId } });
      if (existingWallet) {
        return res.status(400).json({
          success: false,
          message: 'Wallet is already connected to another user'
        });
      }
    }

    // Update user fields
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (walletId !== undefined) user.walletId = walletId;
    if (status !== undefined) user.status = status;
    if (profilePicture !== undefined) user.profilePicture = profilePicture;

    await user.save();

    console.log(`[Admin] User updated: ${user.email}`);

    res.json({
      success: true,
      message: 'User updated successfully',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        walletId: user.walletId,
        status: user.status,
        profilePicture: user.profilePicture,
        updatedAt: new Date()
      }
    });
  } catch (error) {
    console.error('Error updating user:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message
    });
  }
};