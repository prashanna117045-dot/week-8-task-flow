const mongoose = require('mongoose');

module.exports = mongoose.model('Task', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: [true, 'Title is required'], trim: true,
           maxlength: [100, 'Title must be 100 characters or less'] },
  description: { type: String, required: [true, 'Description is required'], trim: true,
                 maxlength: [500, 'Description must be 500 characters or less'] },
  dueDate: { type: Date, required: [true, 'Due date is required'] },
  isCompleted: { type: Boolean, default: false }
}, { timestamps: true }));
