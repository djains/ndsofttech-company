import mongoose from "mongoose";
import migrateUserIdToWalletId from "./migrateUserIdToWalletId.js";

// Run migrations
export const runMigrations = async (mongoUrl) => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(mongoUrl);
    console.log("✓ Connected to MongoDB");

    console.log("\nRunning migrations...\n");

    // Run userId -> walletId migration
    const migrationResult = await migrateUserIdToWalletId();

    if (migrationResult.success) {
      console.log("\n✓ All migrations completed successfully!");
    } else {
      console.log("\n✗ Migration failed:", migrationResult.error);
    }

    await mongoose.connection.close();
    console.log("\n✓ Database connection closed");

    return migrationResult;
  } catch (error) {
    console.error("Error running migrations:", error);
    process.exit(1);
  }
};

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const mongoUrl = process.env.MONGODB_URI || "mongodb://localhost:27017/age-of-swords";
  runMigrations(mongoUrl);
}

export default runMigrations;
