import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import clientPromise from "../lib/mongoClient"; // Import the singleton

export const auth = betterAuth({
    // Pass the promise directly or the resolved client
    database: mongodbAdapter(await clientPromise .then(client => client.db())), 
    emailAndPassword: {
       enabled: true,
    },
    secret: process.env.BETTER_AUTH_SECRET, 
});