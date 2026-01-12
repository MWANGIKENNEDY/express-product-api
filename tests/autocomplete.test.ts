import { Schema } from 'mongoose';

// Test auto-complete here
const TestSchema = new Schema({
  name: {
    type: String,
    // Put your cursor after this comma and press Ctrl+Space (or Cmd+Space)
    // You should see: required, trim, maxlength, minlength, lowercase, uppercase, etc.
  },
  age: {
    type: Number,
    // Put your cursor after this comma and press Ctrl+Space
    // You should see: required, min, max, default, etc.
  }
}, {
  // Put your cursor after this comma and press Ctrl+Space
  // You should see: timestamps, versionKey, collection, strict, etc.
});