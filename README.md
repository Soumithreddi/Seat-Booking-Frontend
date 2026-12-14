# Event Seat Booking System: Frontend

The web interface for the Event Seat Booking System. It is built with plain HTML, CSS and JavaScript and talks to the Spring Boot REST API.

- **Backend repo:** https://github.com/Soumithreddi/seat-booking-backend

## Pages

| Page | Purpose |
|---|---|
| `login.html` | Login and registration |
| `index.html` | Events list with category filter |
| `event.html` | Shows for one event |
| `seats.html` | Seat map, hold seats with a 5-minute countdown, confirm booking |
| `my-bookings.html` | Booking history and cancellation |

## Highlights

- Interactive seat grid with Available, Selected, Held and Booked states
- Held seats are restored with the remaining time if you leave the page and come back
- JWT stored in `localStorage` and sent as a Bearer token on every request
- Clear error messages from the API (for example when a seat was just taken)

## Run it locally

1. Start the backend (see the backend repo) on `http://localhost:8080`.
2. Open this folder in VS Code and start the **Live Server** extension (it serves on port 5500).
3. Open `login.html`, register an account and start booking.

The API address is set at the top of the shared script file (`const API = "http://localhost:8080/api"`). The backend allows requests from `http://localhost:5500` and `http://127.0.0.1:5500`.

## Screenshots

![Events](docs/screenshots/events.png)
![Seat map](docs/screenshots/seat-map.png)
