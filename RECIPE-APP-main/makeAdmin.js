require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');

(async () => {
  await connectDB();
  const user = await User.findOneAndUpdate({ username: process.argv[2] || '' }, { role: 'admin' });
  console.log(user ? 'Done. Log out and log in again.' : 'User not found.');
  await mongoose.disconnect();
})();
