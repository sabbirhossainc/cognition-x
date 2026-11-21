import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

conversationSchema.pre('save', function() {
  this.updatedAt = new Date();
});

const Conversation = mongoose.models.Conversation ?? mongoose.model('Conversation', conversationSchema);

export default Conversation;
