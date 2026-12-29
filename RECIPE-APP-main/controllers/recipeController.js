const Recipe = require('../models/Recipe');
const User = require('../models/User');
const Comment = require('../models/Comment');

const canManage = (user, ownerId) => user.role === 'admin' || String(ownerId) === user.id;
const fields = ({ title, ingredients, instructions, imageUrl }) => ({ title, ingredients, instructions, imageUrl });

// Returns the recipe only if it exists and the user may change it
async function findManageable(req, res) {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) res.status(404).send('Recipe not found.');
  else if (!canManage(req.user, recipe.author)) res.status(403).send('Access denied.');
  else return recipe;
}

exports.list = async (req, res) => {
  const recipes = await Recipe.find().populate('author', 'username').sort('-createdAt');
  res.render('recipeList', { recipes });
};

exports.mine = async (req, res) => {
  const me = await User.findById(req.user.id).populate({
    path: 'recipes', options: { sort: { createdAt: -1 } }, populate: { path: 'author', select: 'username' }
  });
  res.render('myRecipes', { recipes: me ? me.recipes : [] });
};

exports.newForm = (req, res) => res.render('recipeForm', { recipe: null });

exports.create = async (req, res) => {
  const recipe = await Recipe.create({ ...fields(req.body), author: req.user.id });
  await User.findByIdAndUpdate(req.user.id, { $push: { recipes: recipe._id } });
  res.redirect('/recipes/' + recipe.id);
};

exports.show = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id).populate('author', 'username');
  if (!recipe) return res.status(404).send('Recipe not found.');
  const comments = await Comment.find({ recipe: recipe._id }).populate('user', 'username').sort('createdAt');
  res.render('recipeItem', { recipe, comments, canManage });
};

exports.editForm = async (req, res) => {
  const recipe = await findManageable(req, res);
  if (recipe) res.render('recipeForm', { recipe });
};

exports.update = async (req, res) => {
  const recipe = await findManageable(req, res);
  if (!recipe) return;
  recipe.set(fields(req.body));
  await recipe.save();
  res.redirect('/recipes/' + recipe.id);
};

exports.remove = async (req, res) => {
  const recipe = await findManageable(req, res);
  if (!recipe) return;
  await Comment.deleteMany({ recipe: recipe._id });
  await User.findByIdAndUpdate(recipe.author, { $pull: { recipes: recipe._id } });
  await recipe.deleteOne();
  res.redirect('/recipes');
};

exports.addComment = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) return res.status(404).send('Recipe not found.');
  await Comment.create({ text: req.body.text, user: req.user.id, recipe: recipe._id });
  res.redirect('/recipes/' + recipe.id);
};

exports.removeComment = async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) return res.status(404).send('Comment not found.');
  if (!canManage(req.user, comment.user)) return res.status(403).send('Access denied.');
  await comment.deleteOne();
  res.redirect('/recipes/' + comment.recipe);
};

exports.users = async (req, res) => {
  const users = await User.find().select('-password').sort('username');
  res.render('users', { users });
};
