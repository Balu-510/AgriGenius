// Run with: npm run data:import   (loads sample data)
//           npm run data:destroy  (wipes collections)
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Post = require('../models/Post');

dotenv.config();
connectDB();

const users = [
  { name: 'Ravi Kumar', email: 'ravi@example.com', password: '123456', role: 'farmer', location: { state: 'Telangana', district: 'Hyderabad' } },
  { name: 'Anita Sharma', email: 'anita@example.com', password: '123456', role: 'buyer', location: { state: 'Maharashtra', district: 'Pune' } },
];

const importData = async () => {
  try {
    await User.deleteMany();
    await Product.deleteMany();
    await Post.deleteMany();

    const createdUsers = await User.create(users);
    const farmer = createdUsers[0];

    await Product.create([
      {
        seller: farmer._id,
        name: 'Organic Basmati Rice',
        category: 'grain',
        description: 'Freshly harvested organic basmati rice, pesticide-free.',
        price: 65,
        unit: 'kg',
        quantityAvailable: 500,
        location: 'Hyderabad, Telangana',
      },
      {
        seller: farmer._id,
        name: 'Fresh Tomatoes',
        category: 'vegetable',
        description: 'Farm-fresh red tomatoes, harvested this week.',
        price: 25,
        unit: 'kg',
        quantityAvailable: 200,
        location: 'Hyderabad, Telangana',
      },
    ]);

    await Post.create([
      {
        user: farmer._id,
        title: 'Best practices for organic pest control?',
        content: 'What natural methods have worked for keeping aphids off tomato plants?',
        tags: ['pest-control', 'organic'],
      },
    ]);

    console.log('Sample data imported successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await User.deleteMany();
    await Product.deleteMany();
    await Post.deleteMany();
    console.log('Data destroyed successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
