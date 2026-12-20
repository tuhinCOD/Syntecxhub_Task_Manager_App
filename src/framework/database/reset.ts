import { closeDatabase, connectDatabase, db } from "@/database/index.js";

const collections = [
	"users",
	"email_otps",
	"password_reset_tokens",
	"refresh_tokens",
	"tasks",
];

await connectDatabase();

const existing = new Set(
	(await db.listCollections().toArray()).map((collection) => collection.name),
);

for (const name of collections) {
	if (!existing.has(name)) continue;
	await db.collection(name).drop();
	console.log(`Dropped ${name}`);
}

await closeDatabase();
