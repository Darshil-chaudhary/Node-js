require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const path = require('path');
const connectDB = require('./config/db');
const { loadUser } = require('./middleware/auth');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(loadUser);

app.use('/', require('./routes/authRoutes'));
app.use('/', require('./routes/recipeRoutes'));

app.use((req, res) => res.status(404).send('Page not found. <a href="/recipes">Back to recipes</a>'));
app.use((err, req, res, next) => {
  if (err.name === 'CastError') return res.status(404).send('Recipe not found.');
  if (err.name === 'ValidationError') return res.status(400).send('Please fill in all required fields. Use the Back button.');
  console.error(err);
  res.status(500).send('Server error.');
});

const PORT = process.env.PORT || 3000;
connectDB().then(() => app.listen(PORT, () => console.log(`http://localhost:${PORT}`)));
