import mongoose, { Schema, model } from 'mongoose';

export interface ISubscription {
  name: string;
  price: number;
  currency: 'USD' | 'EUR' | 'GBP';
  category: 'sports' | 'news' | 'entertainment' | 'tech' | 'finance';
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  renewalDate?: Date;
  status?: 'active' | 'expired' | 'cancelled';
  user: mongoose.Types.ObjectId;
}

const SubscriptionSchema = new Schema<ISubscription>({
  name: {
    type: String,
    required: [true, "Subscription name is required"],
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  price: {
    type: Number,
    required: [true, "Price is required"],
    min: [0, "Price must be greater than 0"]
  },
  currency: {
    type: String,
    enum: ['USD', 'EUR', 'GBP'],
    default: 'USD'
  },
  category: {
    type: String,
    enum: ['sports', 'news', 'entertainment', 'tech', 'finance'],
    required: true
  },
  frequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'yearly'],
    required: true
  },
  startDate: {
    type: Date,
    required: true,
    default: Date.now,
    validate: {
      validator: function(value: Date) {
        return value <= new Date();
      },
      message: 'Start date must be in the past or present'
    }
  },
  renewalDate: {
    type: Date,
    validate: {
      validator: function(this: ISubscription, value: Date) {
        if (!value) return true;
        return value > this.startDate;
      },
      message: 'Renewal date must be after start date'
    }
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled'],
    default: 'active'
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref:'User',
    required:true,
    index:true,
  }
}, {
  timestamps: true
});

SubscriptionSchema.pre('save', function(next) {
  // Auto-calculate renewal date if not provided
  if (!this.renewalDate) {
    const renewalPeriods = {
      daily: 1,
      weekly: 7,
      monthly: 30,
      yearly: 365
    };

    this.renewalDate = new Date(this.startDate);
    this.renewalDate.setDate(this.renewalDate.getDate() + renewalPeriods[this.frequency]);
  }

  // Update status based on renewal date
  if (this.renewalDate && this.renewalDate < new Date()) {
    this.status = 'expired';
  } else if (!this.status) {
    this.status = 'active';
  }

  // Existing validation for renewal date
  if (this.renewalDate && this.startDate && this.renewalDate <= this.startDate) {
    const error = new Error('Renewal date must be after start date');
    return next(error);
  }

  next();
});

export const SubscriptionModel = model<ISubscription>('Subscription', SubscriptionSchema);