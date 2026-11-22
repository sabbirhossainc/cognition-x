import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
  // The owner: Better Auth's user id. Set from the session, never the client.
  userId: {
    type: String,
    required: true
  },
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

// Serves the owner's list, most recently updated first.
conversationSchema.index({ userId: 1, updatedAt: -1 });

conversationSchema.pre('save', function() {
  this.updatedAt = new Date();
});

const Conversation = mongoose.models.Conversation ?? mongoose.model('Conversation', conversationSchema);

export default Conversation;
