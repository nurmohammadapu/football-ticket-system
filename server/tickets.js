const database = require('./database');

async function getTicketsByMatchId(matchId) {
    try {
        const sql = `SELECT id, match_id, seat_number, price, status FROM tickets WHERE match_id = :matchId`;
        const binds = { matchId };
        const result = await database.execute(sql, binds);
        return { success: true, tickets: result.rows.map(row => ({
            id: row.ID,
            match_id: row.MATCH_ID,
            seat_number: row.SEAT_NUMBER,
            price: row.PRICE,
            status: row.STATUS,
        })) };
    } catch (error) {
        console.error('Error fetching tickets by match ID:', error);
        return { success: false, message: 'Error fetching tickets.' };
    }
}

async function purchaseTicket(ticketId, userId) {
    try {
        // Check if ticket is available
        const checkSql = `SELECT status FROM tickets WHERE id = :ticketId FOR UPDATE`;
        const checkBinds = { ticketId };
        const checkResult = await database.execute(checkSql, checkBinds);

        if (checkResult.rows.length === 0 || checkResult.rows[0].STATUS !== 'available') {
            return { success: false, message: 'Ticket not available.' };
        }

        // Update ticket status and assign to user
        const updateSql = `UPDATE tickets SET status = 'sold', user_id = :userId, purchase_date = SYSTIMESTAMP WHERE id = :ticketId`;
        const updateBinds = { userId, ticketId };
        await database.execute(updateSql, updateBinds, { autoCommit: true });

        return { success: true, message: 'Ticket purchased successfully.' };
    } catch (error) {
        console.error('Error purchasing ticket:', error);
        return { success: false, message: 'Error purchasing ticket.' };
    }
}

module.exports = {
    getTicketsByMatchId,
    purchaseTicket,
};