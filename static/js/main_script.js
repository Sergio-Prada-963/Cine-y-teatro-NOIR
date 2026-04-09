const movies = [
	{
		id: 1,
		title: "DUNE: PARTE III",
		year: 2026,
		category: "ciencia-ficcion",
		rating: "9.2",
		duration: "2h 51min",
		director: "Denis Villeneuve",
		badge: "ESTRENO",
		price: 28000,
		desc: "El viaje épico de Paul Atreides llega a su conclusión más impactante en la saga galáctica definitiva.",
		img: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&q=80",
	},
	{
		id: 2,
		title: "SOMBRA ROJA",
		year: 2026,
		category: "accion",
		rating: "8.4",
		duration: "2h 08min",
		director: "Kathryn Bigelow",
		badge: "HOY",
		price: 22000,
		desc: "Una agente de élite descubre una conspiración que amenaza con desestabilizar tres continentes.",
		img: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=300&q=80",
	},
	{
		id: 3,
		title: "LA ÚLTIMA LUZ",
		year: 2026,
		category: "drama",
		rating: "9.0",
		duration: "2h 22min",
		director: "Alfonso Cuarón",
		badge: null,
		price: 22000,
		desc: "Una obra maestra del drama contemporáneo que captura la fragilidad de los lazos humanos.",
		img: "https://images.unsplash.com/photo-1534536281715-e28d76689b4d?w=300&q=80",
	},
	{
		id: 4,
		title: "CÓDIGO: ABISMO",
		year: 2026,
		category: "thriller",
		rating: "8.7",
		duration: "1h 58min",
		director: "Christopher Nolan",
		badge: "POPULAR",
		price: 25000,
		desc: "Un hacker descubre que el sistema financiero global es controlado por una inteligencia artificial.",
		img: "https://images.unsplash.com/photo-1509281373149-e957c6296406?w=300&q=80",
	},
	{
		id: 5,
		title: "RISA EN EL CAOS",
		year: 2026,
		category: "comedia",
		rating: "7.8",
		duration: "1h 45min",
		director: "Edgar Wright",
		badge: null,
		price: 20000,
		desc: "Una familia disfuncional durante el apocalipsis zombie más hilarante jamás filmado.",
		img: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=300&q=80",
	},
	{
		id: 6,
		title: "EL SUSURRO",
		year: 2026,
		category: "terror",
		rating: "8.1",
		duration: "1h 52min",
		director: "James Wan",
		badge: "EXCLUSIVO",
		price: 22000,
		desc: "Una investigadora paranormal enfrenta su mayor miedo en una mansión sin salida.",
		img: "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=300&q=80",
	},
	{
		id: 7,
		title: "COSMOS: EL ORIGEN",
		year: 2026,
		category: "animacion",
		rating: "9.3",
		duration: "2h 05min",
		director: "Pixar Studios",
		badge: "FAMILIA",
		price: 18000,
		desc: "Una aventura animada espectacular que lleva a los más pequeños (y grandes) al corazón del universo.",
		img: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&q=80",
	},
	{
		id: 8,
		title: "NEÓN OSCURO",
		year: 2026,
		category: "ciencia-ficcion",
		rating: "8.5",
		duration: "2h 15min",
		director: "Ridley Scott",
		badge: null,
		price: 25000,
		desc: "En una ciudad cyberpunk del año 2090, un detective solitario investiga un crimen imposible.",
		img: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=300&q=80",
	},
];

const upcoming = [
	{ title: "BLADE RUNNER 3", date: "15 Abr", img: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=200&q=80" },
	{ title: "LA TORMENTA", date: "22 Abr", img: "https://images.unsplash.com/photo-1499346030926-9a72daac6c63?w=200&q=80" },
	{ title: "AVATAR: TIERRA", date: "1 May", img: "https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?w=200&q=80" },
	{ title: "SILENCIO", date: "10 May", img: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=200&q=80" },
];

// ── STATE ─────────────────────────────────────────────────────────────────
let selectedSeats = [];
let occupiedSeats = [];
let currentMovie = movies[0];
let currentShowtime = "14:30";

const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const COLS = 10;
const VIP_ROWS = ["G", "H"];

// ── INIT ──────────────────────────────────────────────────────────────────
function init() {
	// fetch peliculas from API if available, otherwise use local data
	fetchMovies().then((list) => {
		renderMovies(list);
	});
	renderUpcoming();
	generateOccupied();
	renderSeats();
}

async function fetchMovies() {
	try {
		const res = await fetch("/api/peliculas");
		if (!res.ok) throw new Error("network");
		const data = await res.json();
		if (!Array.isArray(data) || data.length === 0) return movies;
		// map API shape to expected fields used by UI
		return data.map((m, i) => ({
			id: m.id || i + 1,
			title: m.title || "Sin título",
			year: new Date().getFullYear(),
			category: (m.category || "drama").toLowerCase().replace(/\s+/g, "-"),
			rating: m.rating || "",
			duration: m.duration || "0 min",
			director: m.director || "",
			badge: null,
			price: m.price || 22000,
			desc: m.desc || "",
			img: m.img || "https://via.placeholder.com/300x450?text=Poster",
		}));
	} catch (err) {
		console.warn("Could not fetch /api/peliculas, using local list", err);
		return movies;
	}
}

function generateOccupied() {
	occupiedSeats = [];
	ROWS.forEach((row) => {
		for (let c = 1; c <= COLS; c++) {
			if (Math.random() < 0.28) occupiedSeats.push(`${row}${c}`);
		}
	});
}

// ── MOVIES ────────────────────────────────────────────────────────────────
function renderMovies(list) {
	const grid = document.getElementById("moviesGrid");
	grid.innerHTML = list
		.map(
			(m, i) => `
    <div class="movie-card" data-category="${m.category}" onclick="openMovieModal(${m.id})">
      <img src="${m.img}" alt="${m.title}" class="movie-poster" loading="lazy">
      ${m.badge ? `<div class="movie-badge">${m.badge}</div>` : ""}
      <div class="movie-rating">${m.rating}</div>
      <div class="movie-overlay">
        <div class="movie-category">${catLabel(m.category)}</div>
        <div class="movie-title-card">${m.title}</div>
        <div class="movie-meta">${m.year} · ${m.duration} · Dir. ${m.director}</div>
        <div class="movie-actions">
          <button class="btn-ticket" onclick="event.stopPropagation();openSeatSelector('${m.title}','${m.rating}','${catLabel(m.category)}','${m.duration}')">Comprar</button>
          <button class="btn-info" onclick="event.stopPropagation();openMovieModal(${m.id})">ℹ</button>
        </div>
      </div>
    </div>
  `,
		)
		.join("");
}

function renderUpcoming() {
	document.getElementById("upcomingGrid").innerHTML = upcoming
		.map(
			(u) => `
    <div style="position:relative;aspect-ratio:2/3;overflow:hidden;background:var(--smoke);cursor:pointer" onclick="showToast('${u.title} — Próximamente el ${u.date}','¡Activa recordatorio!')">
      <img src="${u.img}" alt="${u.title}" style="width:100%;height:100%;object-fit:cover;filter:saturate(0.4) brightness(0.5);transition:filter 0.4s" onmouseover="this.style.filter='saturate(0.7) brightness(0.6)'" onmouseout="this.style.filter='saturate(0.4) brightness(0.5)'">
      <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(10,9,8,0.9) 0%,transparent 60%);display:flex;flex-direction:column;justify-content:flex-end;padding:18px">
        <div style="font-size:0.58rem;letter-spacing:0.2em;text-transform:uppercase;color:var(--gold);margin-bottom:4px">${u.date}</div>
        <div style="font-family:'Bebas Neue',sans-serif;font-size:1.1rem;color:var(--cream);letter-spacing:0.04em;line-height:1">${u.title}</div>
      </div>
    </div>
  `,
		)
		.join("");
}

function catLabel(cat) {
	const map = { accion: "Acción", drama: "Drama", terror: "Terror", comedia: "Comedia", "ciencia-ficcion": "Ciencia Ficción", animacion: "Animación", thriller: "Thriller" };
	return map[cat] || cat;
}

function filterMovies(cat, btn) {
	document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
	btn.classList.add("active");
	const filtered = cat === "all" ? movies : movies.filter((m) => m.category === cat);
	renderMovies(filtered);
}

// ── MODAL PELÍCULA ────────────────────────────────────────────────────────
function openMovieModal(id) {
	const m = movies.find((x) => x.id === id);
	if (!m) return;
	currentMovie = m;
	document.getElementById("modalPoster").src = m.img;
	document.getElementById("modalCategory").textContent = catLabel(m.category);
	document.getElementById("modalTitle").textContent = m.title;
	document.getElementById("modalMeta").innerHTML = `
    <strong>Año:</strong> ${m.year} &nbsp;·&nbsp; <strong>Duración:</strong> ${m.duration}<br>
    <strong>Director:</strong> ${m.director} &nbsp;·&nbsp; <strong>Calificación:</strong> ${m.rating}/10
  `;
	document.getElementById("modalDesc").textContent = m.desc;
	document.getElementById("modalSeatsInfo").innerHTML = `
    💺 Precio Estándar: <strong>$${m.price.toLocaleString()}</strong> &nbsp;·&nbsp;
    👑 VIP: <strong>$${(m.price * 1.5).toLocaleString()}</strong><br>
    Funciones disponibles: 14:30 · 17:00 · 19:30 · 21:45 · 23:59
  `;
	document.getElementById("movieModal").classList.add("open");
}

function goToSeats() {
	closeModal("movieModal");
	document.getElementById("currentMovieLabel").innerHTML = `Seleccionando para: <strong style="color:var(--gold)">${currentMovie.title}</strong>`;
	selectedSeats = [];
	generateOccupied();
	renderSeats();
	updateSummary();
	setTimeout(() => document.getElementById("asientos").scrollIntoView({ behavior: "smooth" }), 200);
}

function openSeatSelector(title, rating, cat, dur) {
	const m = movies.find((x) => x.title === title) || { title, rating, category: "drama", price: 22000, duration: dur };
	currentMovie = m;
	document.getElementById("currentMovieLabel").innerHTML = `Seleccionando para: <strong style="color:var(--gold)">${title}</strong>`;
	selectedSeats = [];
	generateOccupied();
	renderSeats();
	updateSummary();
	document.getElementById("asientos").scrollIntoView({ behavior: "smooth" });
}

// ── SEATS ─────────────────────────────────────────────────────────────────
function renderSeats() {
	const grid = document.getElementById("seatGrid");
	grid.innerHTML = ROWS.map((row) => {
		const isVip = VIP_ROWS.includes(row);
		let html = `<div class="seat-row"><div class="row-label">${row}</div>`;
		for (let c = 1; c <= COLS; c++) {
			if (c === 6) html += '<div class="seat-aisle"></div>';
			const id = `${row}${c}`;
			const occ = occupiedSeats.includes(id);
			const sel = selectedSeats.includes(id);
			let cls = "seat";
			if (isVip) cls += " vip";
			if (occ) cls += " occupied";
			if (sel) cls += " selected";
			html += `<div class="${cls}" id="seat-${id}" ${occ ? "" : `onclick="toggleSeat('${id}')"`} title="${isVip ? "VIP — " : ""}Asiento ${id}"></div>`;
		}
		html += "</div>";
		return html;
	}).join("");
}

function toggleSeat(id) {
	const el = document.getElementById(`seat-${id}`);
	if (!el || el.classList.contains("occupied")) return;
	if (selectedSeats.includes(id)) {
		selectedSeats = selectedSeats.filter((s) => s !== id);
		el.classList.remove("selected");
	} else {
		if (selectedSeats.length >= 8) {
			showToast("Máximo 8 asientos por compra", "Límite alcanzado");
			return;
		}
		selectedSeats.push(id);
		el.classList.add("selected");
	}
	updateSummary();
}

function updateSummary() {
	const count = selectedSeats.length;
	const vipCount = selectedSeats.filter((s) => VIP_ROWS.includes(s[0])).length;
	const stdCount = count - vipCount;
	const price = currentMovie ? currentMovie.price : 22000;
	const total = stdCount * price + vipCount * price * 1.5;
	document.getElementById("seatCount").textContent = count;
	document.getElementById("seatType").textContent = vipCount > 0 && stdCount > 0 ? "Mixto" : vipCount > 0 ? "VIP" : count > 0 ? "Estándar" : "—";
	document.getElementById("seatTotal").textContent = count > 0 ? `$${total.toLocaleString()}` : "$0";
	document.getElementById("buyBtn").disabled = count === 0;
}

function setShowtime(btn, time) {
	document.querySelectorAll(".showtime-btn").forEach((b) => b.classList.remove("active"));
	btn.classList.add("active");
	currentShowtime = time;
	generateOccupied();
	selectedSeats = [];
	renderSeats();
	updateSummary();
	showToast(`Función seleccionada: ${time}`, "Horario actualizado");
}

// ── PURCHASE ──────────────────────────────────────────────────────────────
function confirmPurchase() {
	if (selectedSeats.length === 0) return;
	const price = currentMovie ? currentMovie.price : 22000;
	const vipCount = selectedSeats.filter((s) => VIP_ROWS.includes(s[0])).length;
	const stdCount = selectedSeats.length - vipCount;
	const total = stdCount * price + vipCount * price * 1.5;

	document.getElementById("ticketMovieName").textContent = currentMovie ? currentMovie.title : "Película";
	document.getElementById("ticketShowtime").textContent = currentShowtime;
	document.getElementById("ticketSeats").textContent = selectedSeats.sort().join(", ");
	document.getElementById("ticketTotal").textContent = `$${total.toLocaleString()}`;

	// barcode
	const bc = document.getElementById("ticketBarcode");
	bc.innerHTML = Array.from({ length: 20 }, () => `<div class="barcode-line"></div>`).join("");

	document.getElementById("ticketModal").classList.add("open");
	selectedSeats = [];
	renderSeats();
	updateSummary();
}

// ── MODALS ────────────────────────────────────────────────────────────────
function closeModal(id) {
	document.getElementById(id).classList.remove("open");
}

document.querySelectorAll(".modal-overlay").forEach((overlay) => {
	overlay.addEventListener("click", (e) => {
		if (e.target === overlay) overlay.classList.remove("open");
	});
});

// ── TOAST ─────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg, title = "Aviso") {
	const t = document.getElementById("toast");
	document.getElementById("toastTitle").textContent = title;
	document.getElementById("toastMsg").textContent = msg;
	t.classList.add("show");
	clearTimeout(toastTimer);
	toastTimer = setTimeout(() => t.classList.remove("show"), 3500);
}

// ── START ─────────────────────────────────────────────────────────────────
init();
