const database = require('./database');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

async function registerUser(username, email, password) {
    try {
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        console.log('Registering user:', username, 'Hashed password:', hashedPassword); 
        const sql = `INSERT INTO users (username, email, password) VALUES (:username, :email, :password) RETURNING id INTO :id`;
        const binds = { username, email, password: hashedPassword, id: { type: database.oracledb.NUMBER, dir: database.oracledb.BIND_OUT } };
        const result = await database.execute(sql, binds, { autoCommit: true });

        return { success: true, userId: result.outBinds.id[0] };
    } catch (error) {
        console.error('Error registering user:', error);
        return { success: false, message: 'Error registering user.' };
    }
}

async function loginUser(username, password) {
    try {
        const sql = `SELECT id, username, password FROM users WHERE username = :username`;
        const binds = { username };
        const result = await database.execute(sql, binds);

        if (result.rows.length === 0) {
            return { success: false, message: 'User not found.' };
        }

        const user = result.rows[0];
        console.log('Login attempt for user:', username, 'Provided password:', password, 'Stored hashed password:', user.PASSWORD);
        const passwordMatch = await bcrypt.compare(password, user.PASSWORD);
        console.log('bcrypt.compare result:', passwordMatch);

        if (passwordMatch) {
            return { success: true, userId: user.ID, username: user.USERNAME };
        } else {
            return { success: false, message: 'Incorrect password.' };
        }
    } catch (error) {
        console.error('Error logging in user:', error);
        return { success: false, message: 'Error logging in user.' };
    }
}

module.exports = {
    registerUser,
    loginUser,
};