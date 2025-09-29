const database = require('./database');

async function getUserById(userId) {
    try {
        const sql = `SELECT id, username, email FROM users WHERE id = :userId`;
        const binds = { userId };
        const result = await database.execute(sql, binds);

        if (result.rows.length === 0) {
            return { success: false, message: 'User not found.' };
        }

        const user = result.rows[0];
        return { success: true, user: {
            id: user.ID,
            username: user.USERNAME,
            email: user.EMAIL,
        } };
    } catch (error) {
        console.error('Error fetching user by ID:', error);
        return { success: false, message: 'Error fetching user.' };
    }
}

module.exports = {
    getUserById,
};