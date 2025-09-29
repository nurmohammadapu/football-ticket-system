const database = require('./database');

async function getUpcomingMatches() {
    try {
        const sql = `SELECT m.id, h.name AS home_team, a.name AS away_team, m.match_date, m.location FROM matches m JOIN teams h ON m.home_team_id = h.id JOIN teams a ON m.away_team_id = a.id WHERE m.match_date > SYSTIMESTAMP ORDER BY m.match_date ASC`;
        const result = await database.execute(sql, {});
        return { success: true, matches: result.rows.map(row => ({
            id: row.ID,
            home_team: row.HOME_TEAM,
            away_team: row.AWAY_TEAM,
            match_date: row.MATCH_DATE,
            location: row.LOCATION,
        })) };
    } catch (error) {
        console.error('Error fetching upcoming matches:', error);
        return { success: false, message: 'Error fetching upcoming matches.' };
    }
}

async function getMatchById(matchId) {
    try {
        const sql = `SELECT id, home_team, away_team, match_date, location FROM matches WHERE id = :matchId`;
        const binds = { matchId };
        const result = await database.execute(sql, binds);

        if (result.rows.length === 0) {
            return { success: false, message: 'Match not found.' };
        }

        const match = result.rows[0];
        return { success: true, match: {
            id: match.ID,
            home_team: match.HOME_TEAM,
            away_team: match.AWAY_TEAM,
            match_date: match.MATCH_DATE,
            location: match.LOCATION,
        } };
    } catch (error) {
        console.error('Error fetching match by ID:', error);
        return { success: false, message: 'Error fetching match by ID.' };
    }
}

module.exports = {
    getUpcomingMatches,
    getMatchById,
};