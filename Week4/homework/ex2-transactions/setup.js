const { MongoClient } = require("mongodb");

const uri = "mongodb://localhost:27017";
const dbName = "databaseweek4";
const collectionName = "accounts";

async function setupAccounts() {
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log("Connected to MongoDB for setup");

        const db = client.db(dbName);
        const collection = db.collection(collectionName);


        await collection.deleteMany({});
        console.log("Cleared existing accounts");

        const now = new Date();


        const accounts = [
            {
                account_number: 101,
                balance: 5000,
                account_changes: [
                    {
                        change_number: 1,
                        amount: 5000,
                        changed_date: now,
                        remark: "Initial deposit",
                    },
                ],
            },
            {
                account_number: 102,
                balance: 3000,
                account_changes: [
                    {
                        change_number: 1,
                        amount: 3000,
                        changed_date: now,
                        remark: "Initial deposit",
                    },
                ],
            },
            {
                account_number: 103,
                balance: 7500,
                account_changes: [
                    {
                        change_number: 1,
                        amount: 7500,
                        changed_date: now,
                        remark: "Initial deposit",
                    },
                ],
            },
        ];

        await collection.insertMany(accounts);
        console.log(`Created ${accounts.length} accounts`);

        const allAccounts = await collection.find({}).toArray();
        console.log("\nAccounts created:");
        allAccounts.forEach((acc) => {
            console.log(`Account ${acc.account_number}: Balance = ${acc.balance}`);
        });
    } finally {
        await client.close();
    }
}

module.exports = { setupAccounts };

if (require.main === module) {
    setupAccounts().catch(console.error);
}
