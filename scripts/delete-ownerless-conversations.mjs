// Deletes conversations that have no owner (stored before Google sign-in
// existed) together with their messages. Those conversations are already
// invisible to every user; this removes them from the database.
//
//   node scripts/delete-ownerless-conversations.mjs         # dry run: counts only
//   node scripts/delete-ownerless-conversations.mjs --yes   # delete
//
// Run it after deploying the sign-in change, so the old code can't create new
// ownerless conversations afterwards. Deleting can't be undone: take an Atlas
// snapshot first if the data matters.
//
// Uses the mongodb driver directly (no Mongoose models or "@/" imports), and
// reads MONGODB_URI from .env.local (or from the environment, which wins).
import { existsSync } from "node:fs";
import { MongoClient } from "mongodb";

// Same database as lib/db.js; the spelling is intentional.
const DB_NAME = "conginitionx";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set (define it in .env.local).");
  process.exit(1);
}

const confirmed = process.argv.includes("--yes");
const client = new MongoClient(uri);

try {
  const db = client.db(DB_NAME);
  const conversations = db.collection("conversations");
  const messages = db.collection("messages");

  // Missing, null or empty owner.
  const ownerless = { $or: [{ userId: { $exists: false } }, { userId: null }, { userId: "" }] };
  const ids = (await conversations.find(ownerless, { projection: { _id: 1 } }).toArray()).map(
    (doc) => doc._id
  );
  const messageCount = await messages.countDocuments({ conversationId: { $in: ids } });

  console.log(
    `Ownerless conversations: ${ids.length}, holding ${messageCount} message(s).`
  );

  if (ids.length === 0) {
    console.log("Nothing to delete.");
  } else if (!confirmed) {
    console.log("Dry run: nothing was deleted. Rerun with --yes to delete them.");
  } else {
    // Messages first: an interrupted run leaves conversations that a rerun
    // finds again, never orphaned messages.
    const deletedMessages = await messages.deleteMany({ conversationId: { $in: ids } });
    const deletedConversations = await conversations.deleteMany({
      _id: { $in: ids },
      ...ownerless,
    });
    console.log(
      `Deleted ${deletedConversations.deletedCount} conversation(s) and ${deletedMessages.deletedCount} message(s).`
    );
  }
} finally {
  await client.close();
}
