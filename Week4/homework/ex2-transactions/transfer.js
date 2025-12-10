const { MongoClient } = require("mongodb");

const uri = "mongodb://localhost:27017";
const dbName = "databaseweek4";
const collectionName = "accounts";


async function transfer(fromAccount, toAccount, amount, remark) {
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db(dbName);
        const accounts = db.collection(collectionName);


        const [from, to] = await Promise.all([
            accounts.findOne({ account_number: fromAccount }),
            accounts.findOne({ account_number: toAccount }),
        ]);

        if (!from) throw new Error(`Account ${fromAccount} not found`);
        if (!to) throw new Error(`Account ${toAccount} not found`);
        if (amount <= 0) throw new Error("Amount must be positive");
        if (from.balance < amount) {
            throw new Error(`Insufficient balance in account ${fromAccount}`);
        }


        const latestChange = await accounts
            .aggregate([
                {
                    $unwind: {
                        path: "$account_changes",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                { $group: { _id: null, maxChange: { $max: "$account_changes.change_number" } } },
            ])
            .toArray();

        const currentMax = latestChange[0]?.maxChange || 0;
        const nextChangeNumber = currentMax + 1;
        const now = new Date();


        const senderResult = await accounts.updateOne(
            { account_number: fromAccount },
            {
                $inc: { balance: -amount },
                $push: {
                    account_changes: {
                        change_number: nextChangeNumber,
                        amount: -amount,
                        changed_date: now,
                        remark,
                    },
                },
            }
        );

        const receiverResult = await accounts.updateOne(
            { account_number: toAccount },
            {
                $inc: { balance: amount },
                $push: {
                    account_changes: {
                        change_number: nextChangeNumber,
                        amount,
                        changed_date: now,
                        remark,
                    },
                },
            }
        );

        if (senderResult.modifiedCount !== 1 || receiverResult.modifiedCount !== 1) {
            throw new Error("Transfer failed to update one or both accounts");
        }

        console.log(
            `Transfer successful: ${amount} from ${fromAccount} to ${toAccount} (change #${nextChangeNumber})`
        );


        const updated = await accounts
            .find({ account_number: { $in: [fromAccount, toAccount] } })
            .project({ _id: 0 })
            .toArray();

        console.log("Updated accounts:");
        console.log(JSON.stringify(updated, null, 2));
    } finally {
        await client.close();
    }
}


if (require.main === module) {
    transfer(101, 102, 1000, "Payment for services").catch((err) => {
        console.error("Transfer error:", err.message);
        process.exit(1);
    });
}

module.exports = { transfer };
