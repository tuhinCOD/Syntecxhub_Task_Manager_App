import { password } from "@/framework/support/password";
import { users } from "@/modules/auth/database/models/user";

export const table = users;

export default async function UserSeeder() {
	const rows = [
		{
			name: "Admin",
			email: "admin@example.com",
			password: await password.hashPassword("123456"),
		},
		{
			name: "User One",
			email: "user@example.com",
			password: await password.hashPassword("123456"),
		},
	];

	for (const row of rows) {
		await users.updateOne(
			{ email: row.email },
			{
				$set: { updatedAt: new Date() },
				$setOnInsert: {
					name: row.name,
					email: row.email,
					password: row.password,
					emailVerifiedAt: null,
					createdAt: new Date(),
				},
			},
			{ upsert: true },
		);
	}

	console.log("User seeder completed");
}
