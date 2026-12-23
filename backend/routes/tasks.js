const router = require('express').Router();
const { isValidObjectId } = require('mongoose');
const Task = require('../models/Task');
router.use(require('../middleware/auth'));

const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

// Copy only allowed fields and check their types
function readTask(body = {}) {
  const data = {};
  for (const key of ['title', 'description', 'dueDate']) {
    if (body[key] === undefined) continue;
    if (typeof body[key] !== 'string') return { error: `${key} must be text` };
    data[key] = body[key];
  }
  if (data.dueDate !== undefined) {
    const d = new Date(data.dueDate);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate) || isNaN(d) || !d.toISOString().startsWith(data.dueDate)) {
      return { error: 'Due date must be a real date (YYYY-MM-DD)' };
    }
  }
  if (body.isCompleted !== undefined) {
    if (typeof body.isCompleted !== 'boolean') return { error: 'isCompleted must be true or false' };
    data.isCompleted = body.isCompleted;
  }
  return { data };
}

router.get('/', wrap(async (req, res) => {
  res.json(await Task.find({ user: req.userId }).sort({ dueDate: 1 }));
}));

router.post('/', wrap(async (req, res) => {
  const { data, error } = readTask(req.body);
  if (error) return res.status(400).json({ message: error });
  res.status(201).json(await Task.create({ ...data, user: req.userId }));
}));

router.put('/:id', wrap(async (req, res) => {
  const { data, error } = readTask(req.body);
  if (error) return res.status(400).json({ message: error });
  const task = isValidObjectId(req.params.id) &&
    await Task.findOne({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  Object.assign(task, data);
  res.json(await task.save());
}));

router.delete('/:id', wrap(async (req, res) => {
  const task = isValidObjectId(req.params.id) &&
    await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json({ message: 'Task deleted' });
}));

module.exports = router;
