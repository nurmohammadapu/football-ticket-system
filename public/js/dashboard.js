document.addEventListener('DOMContentLoaded', async () => {
    const userGreeting = document.getElementById('user-greeting');
    const upcomingMatches = document.getElementById('upcoming-matches');

    // Fetch user data
    try {
        const userResponse = await fetch('/api/user');
        const userData = await userResponse.json();
        if (userData.success) {
            userGreeting.textContent = `Welcome, ${userData.user.username}!`;
        } else {
            console.error('Failed to fetch user data:', userData.message);
            userGreeting.textContent = 'Welcome!';
        }
    } catch (error) {
        console.error('Error fetching user data:', error);
        userGreeting.textContent = 'Welcome!';
    }

    // Fetch upcoming matches
    try {
        const matchesResponse = await fetch('/api/matches/upcoming');
        const matchesData = await matchesResponse.json();
        if (matchesData.success) {
            if (matchesData.matches.length > 0) {
                upcomingMatches.innerHTML = matchesData.matches.map(match => `
                    <div class="match-card">
                        <h3>${match.home_team} vs ${match.away_team}</h3>
                        <p>Date: ${new Date(match.match_date).toLocaleString()}</p>
                        <p>Location: ${match.location}</p>
                        <button onclick="window.location.href='/tickets/${match.id}'">View Tickets</button>
                    </div>
                `).join('');
            } else {
                upcomingMatches.innerHTML = '<p>No upcoming matches found.</p>';
            }
        } else {
            console.error('Failed to fetch upcoming matches:', matchesData.message);
            upcomingMatches.innerHTML = '<p>Error loading matches.</p>';
        }
    } catch (error) {
        console.error('Error fetching upcoming matches:', error);
        upcomingMatches.innerHTML = '<p>Error loading matches.</p>';
    }
});