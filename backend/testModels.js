const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Farm = require('./models/Farm');
const Product = require('./models/Product');

// Load env vars
dotenv.config();

// Connect to database
mongoose.connect(process.env.MONGO_URI);

const testModels = async () => {
  try {
    // Test User creation
    console.log('Testing User model...');
    const user = await User.create({
      name: 'Test Farmer',
      email: 'testfarmer@example.com',
      password: 'password123',
      role: 'farmer',
      phone: '+385 91 234 5678',
    });
    console.log('✅ User created:', user.name);

    // Test Farm creation
    console.log('\nTesting Farm model...');
    const farm = await Farm.create({
      name: 'Test OPG',
      description: 'A test family farm',
      owner: user._id,
      location: {
        address: 'Test Street 123',
        city: 'Zagreb',
        county: 'Grad Zagreb',
        postalCode: '10000',
      },
      contact: {
        phone: '+385 91 234 5678',
        email: 'testfarm@example.com',
      },
    });
    console.log('✅ Farm created:', farm.name);

    // Test Product creation
    console.log('\nTesting Product model...');
    const product = await Product.create({
      name: 'Fresh Tomatoes',
      description: 'Organic tomatoes from our farm',
      price: 3.5,
      category: 'vegetables',
      unit: 'kg',
      stock: 100,
      farm: farm._id,
    });
    console.log('✅ Product created:', product.name);

    console.log('\n🎉 All models tested successfully!');
    
    // Clean up test data
    console.log('\nCleaning up test data...');
    await User.deleteMany({ email: 'testfarmer@example.com' });
    await Farm.deleteMany({ name: 'Test OPG' });
    await Product.deleteMany({ name: 'Fresh Tomatoes' });
    console.log('✅ Test data cleaned up');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing models:', error);
    process.exit(1);
  }
};

testModels();