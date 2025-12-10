const { MongoClient } = require("mongodb");
const fs = require("fs");
const path = require("path");

const uri = "mongodb://localhost:27017";
const dbName = "databaseweek4";
const collectionName = "population";


async function withCollection(callback) {
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db(dbName);
        const collection = db.collection(collectionName);
        return await callback(collection);
    } finally {
        await client.close();
    }
}


async function importCsv() {
    return withCollection(async (collection) => {
        console.log("Clearing existing population data...");
        await collection.deleteMany({});

        const csvPath = path.join(__dirname, "population_pyramid_1950-2022.csv");
        const csvText = fs.readFileSync(csvPath, "utf-8");

        const lines = csvText.split("\n").slice(1);
        const docs = [];

        for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line) continue;

            const [country, yearStr, age, mStr, fStr] = line.split(",");

            docs.push({
                Country: country.trim(),
                Year: Number(yearStr),
                Age: age.trim(),
                M: Number(mStr),
                F: Number(fStr),
            });
        }

        if (docs.length === 0) {
            console.warn("No data found in CSV – check the file.");
            return;
        }

        await collection.insertMany(docs);
        console.log(`Inserted ${docs.length} population documents.`);
    });
}


async function getTotalPopulationPerYear(countryName) {
    return withCollection(async (collection) => {
        const results = await collection
            .aggregate([
                { $match: { Country: countryName } },
                {
                    $group: {
                        _id: "$Year",
                        countPopulation: {
                            $sum: { $add: ["$M", "$F"] },
                        },
                    },
                },
                { $sort: { _id: 1 } },
            ])
            .toArray();

        return results;
    });
}


async function getContinentsByYearAndAge(year, age) {
    const continents = [
        "AFRICA",
        "ASIA",
        "EUROPE",
        "LATIN AMERICA AND THE CARIBBEAN",
        "NORTHERN AMERICA",
        "OCEANIA",
    ];

    return withCollection(async (collection) => {
        const results = await collection
            .aggregate([
                {
                    $match: {
                        Year: year,
                        Age: age,
                        Country: { $in: continents },
                    },
                },
                {

                    $group: {
                        _id: "$Country",
                        Country: { $first: "$Country" },
                        Year: { $first: "$Year" },
                        Age: { $first: "$Age" },
                        M: { $sum: "$M" },
                        F: { $sum: "$F" },
                    },
                },
                {
                    $addFields: {
                        TotalPopulation: { $add: ["$M", "$F"] },
                    },
                },
                { $sort: { Country: 1 } },
            ])
            .toArray();

        return results;
    });
}


async function main() {
    console.log("=== Importing CSV into MongoDB ===");
    await importCsv();

    console.log("\n=== Exercise 1.2 – Netherlands total population per year ===");
    const nl = await getTotalPopulationPerYear("Netherlands");
    console.log(JSON.stringify(nl, null, 2));

    console.log('\n=== Exercise 1.3 – Continents (Year: 2020, Age: "100+") ===');
    const continents = await getContinentsByYearAndAge(2020, "100+");
    console.log(JSON.stringify(continents, null, 2));
}

module.exports = {
    importCsv,
    getTotalPopulationPerYear,
    getContinentsByYearAndAge,
};

if (require.main === module) {
    main().catch(console.error);
}
