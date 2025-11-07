//db.js
const sql = require('mssql');

const config = {
    user: 'nprsAPITest',
    password: 'nprs@2025',
    server: '172.16.5.104',
    database: 'NPRSv4',
    options: {
        encrypt: false, // for your test environment
        trustServerCertificate: true
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('Connected to MSSQL');
        return pool;
    })
    .catch(err => {
        console.log('Database Connection Failed! ', err);
        process.exit(1);
    });

module.exports = {
    sql, poolPromise
};
