import { Request, Response, NextFunction } from 'express';
import { UserModel } from '../models/User';

// Get all users (excluding passwords)
export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Exclude password field from the response for security
    const users = await UserModel.find({}).select('-password');
    
    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    next(error);
  }
};

// Get user by ID (excluding password)
export const getUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    // Find user by ID and exclude password field
    const user = await UserModel.findById(id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

// Get current user profile (for authenticated users)
export const getCurrentUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Assuming you have middleware that adds user info to req.user
    const userId = (req as any).user?.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Not authenticated'
      });
    }
    
    const user = await UserModel.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

// Update user profile
export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;
    
    // Validate input
    if (!name && !email) {
      return res.status(400).json({
        success: false,
        error: 'Please provide name or email to update'
      });
    }
    
    // Check if email already exists (if updating email)
    if (email) {
      const existingUser = await UserModel.findOne({ 
        email, 
        _id: { $ne: id } // Exclude current user
      });
      
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'Email already exists'
        });
      }
    }
    
    // Update user
    const updatedUser = await UserModel.findByIdAndUpdate(
      id,
      { ...(name && { name }), ...(email && { email }) },
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    res.json({
      success: true,
      message: 'User updated successfully',
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

// Delete user
export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    const deletedUser = await UserModel.findByIdAndDelete(id);
    
    if (!deletedUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};