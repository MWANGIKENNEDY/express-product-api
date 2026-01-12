import mongoose, { Schema, model } from 'mongoose';

export interface IProduct {
  name: string;
  description: string;
  price: number;
  created: Date;
  user: mongoose.Types.ObjectId;
}

const ProductSchema = new Schema<IProduct>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  created: {
    type: Date,
    default: Date.now
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  }
}, {
  timestamps: true,
  versionKey: false
});

// Create text index for search functionality
ProductSchema.index({ 
  name: 'text', 
  description: 'text' 
}, {
  weights: {
    name: 10,        // Name has higher weight in search
    description: 5   // Description has lower weight
  }
});

// Create compound indexes for common queries
ProductSchema.index({ user: 1, createdAt: -1 }); // User's products sorted by date
ProductSchema.index({ price: 1 }); // Price filtering
ProductSchema.index({ createdAt: -1 }); // Date sorting

export const ProductModel = model<IProduct>('Product', ProductSchema);