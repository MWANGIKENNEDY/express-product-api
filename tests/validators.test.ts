import { SubscriptionModel } from '../src/models';

// Test the validators
async function testValidators() {
  try {
    // This should FAIL - startDate in the future
    const futureSubscription = new SubscriptionModel({
      name: "Future Plan",
      price: 29.99,
      currency: "USD",
      frequency: "tech",
      startDate: new Date('2025-12-31'), // Future date
    });
    
    await futureSubscription.save();
    console.log('❌ This should have failed!');
  } catch (error) {
    console.log('✅ Future startDate validation works:', error.message);
  }

  try {
    // This should FAIL - renewalDate before startDate
    const invalidRenewal = new SubscriptionModel({
      name: "Invalid Renewal",
      price: 19.99,
      currency: "USD", 
      frequency: "news",
      startDate: new Date('2024-01-01'),
      renewalDate: new Date('2023-12-31'), // Before start date
    });
    
    await invalidRenewal.save();
    console.log('❌ This should have failed!');
  } catch (error) {
    console.log('✅ Renewal date validation works:', error.message);
  }

  try {
    // This should SUCCEED
    const validSubscription = new SubscriptionModel({
      name: "Valid Plan",
      price: 39.99,
      currency: "USD",
      frequency: "tech",
      startDate: new Date('2024-01-01'), // Past date
      renewalDate: new Date('2024-12-31'), // After start date
    });
    
    await validSubscription.save();
    console.log('✅ Valid subscription created successfully');
  } catch (error) {
    console.log('❌ Valid subscription failed:', error.message);
  }
}

// Uncomment to test (make sure MongoDB is connected)
// testValidators();