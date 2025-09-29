document.addEventListener('DOMContentLoaded', async () => {
    const ticketList = document.getElementById('ticket-list');
    const matchId = window.location.pathname.split('/').pop();

    if (ticketList && matchId) {
        try {
            const response = await fetch(`/api/matches/${matchId}/tickets`);
            const data = await response.json();

            if (data.success) {
                if (data.tickets.length > 0) {
                    ticketList.innerHTML = data.tickets.map(ticket => `
                        <div class="ticket-card">
                            <h3>Ticket ID: ${ticket.id}</h3>
                            <p>Seat: ${ticket.seat_number}</p>
                            <p>Price: $${ticket.price}</p>
                            <p>Status: ${ticket.status}</p>
                            <button class="buy-ticket-btn" data-ticket-id="${ticket.id}">Buy Ticket</button>
                        </div>
                    `).join('');

                    document.querySelectorAll('.buy-ticket-btn').forEach(button => {
                        button.addEventListener('click', async (e) => {
                            const ticketId = e.target.dataset.ticketId;
                            const buyResponse = await fetch('/api/tickets/buy', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify({ ticketId }),
                            });
                            const buyData = await buyResponse.json();
                            if (buyData.success) {
                                alert('Ticket purchased successfully!');
                                location.reload();
                            } else {
                                alert(buyData.message);
                            }
                        });
                    });
                } else {
                    ticketList.innerHTML = '<p>No tickets available for this match.</p>';
                }
            } else {
                console.error('Failed to fetch tickets:', data.message);
                ticketList.innerHTML = '<p>Error loading tickets.</p>';
            }
        } catch (error) {
            console.error('Error fetching tickets:', error);
            ticketList.innerHTML = '<p>Error loading tickets.</p>';
        }
    }
});