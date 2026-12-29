const router = require('express').Router();
const c = require('../controllers/recipeController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.get('/', (req, res) => res.redirect('/recipes'));
router.use(requireAuth); // everything below needs a valid token

router.get('/recipes', c.list);
router.get('/my-recipes', c.mine);
router.get('/recipes/new', c.newForm);
router.post('/recipes', c.create);
router.get('/recipes/:id', c.show);
router.get('/recipes/:id/edit', c.editForm);
router.post('/recipes/:id', c.update);
router.post('/recipes/:id/delete', c.remove);
router.post('/recipes/:id/comments', c.addComment);
router.post('/comments/:id/delete', c.removeComment);
router.get('/admin/users', requireRole('admin'), c.users);
module.exports = router;
