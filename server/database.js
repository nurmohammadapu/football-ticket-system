const oracledb = require('oracledb');
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.initOracleClient(); 

const dbConfig = {
    user: 'system',
    password: 'admin',
    connectString: 'localhost:1521' 
};

async function initialize() {
    await oracledb.createPool(dbConfig);
    console.log('Connection pool started');
}

async function close() {
    await oracledb.getPool().close();
    console.log('Connection pool closed');
}

async function execute(sql, binds = [], opts = {}) {
    let connection;
    try {
        connection = await oracledb.getConnection();
        const result = await connection.execute(sql, binds, opts);
        return result;
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error(err);
            }
        }
    }
}

module.exports = {
    initialize,
    close,
    execute,
    oracledb 
};