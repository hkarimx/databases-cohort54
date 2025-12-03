function getPopulation(Country, name, code, cb) {

    const sql = `SELECT population FROM ${Country} WHERE name = $1 AND code = $2`;

    conn.query(sql, [name, code], function (err, result) {
        if (err) return cb(err);
        if (result.rows.length === 0) return cb(new Error("Not found"));

        cb(null, result.rows[0].population);
    });
}
