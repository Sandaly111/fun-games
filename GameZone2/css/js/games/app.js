
const grid = document.getElementById("gameGrid");
const search = document.getElementById("search");
const modal = document.getElementById("gameModal");
const modalTitle = document.getElementById("modalTitle");
const gameArea = document.getElementById("gameArea");

let selectedCategory = "Wszystkie";
let favorites = JSON.parse(localStorage.getItem("gzFavorites") || "[]");
let score = Number(localStorage.getItem("gzScore") || 0);
let currentTimer = null;

document.getElementById("totalScore").textContent = score;

function renderGames() {
    const phrase = search.value.toLowerCase();

    const filtered = games.filter(game => {
        const matchesName = game.name.toLowerCase().includes(phrase);
        const matchesCategory =
            selectedCategory === "Wszystkie" ||
            game.category === selectedCategory;

        return matchesName && matchesCategory;
    });

    grid.innerHTML = "";

    if (filtered.length === 0) {
        grid.innerHTML = "<p>Nie znaleziono żadnej gry.</p>";
        return;
    }

    filtered.forEach(game => {
        const isFavorite = favorites.includes(game.id);

        const card = document.createElement("article");
        card.className = "game-card";

        const icon = document.createElement("div");
        icon.className = "game-icon";
        icon.textContent = game.icon;

        const title = document.createElement("h3");
        title.textContent = game.name;

        const description = document.createElement("p");
        description.textContent = game.description;

        const status = document.createElement("span");
        status.className = "game-status";
        status.textContent = game.playable ? "GRAJ TERAZ" : "WKRÓTCE";

        const favorite = document.createElement("button");
        favorite.className = "favorite-button" +
            (isFavorite ? " selected" : "");
        favorite.textContent = isFavorite ? "♥" : "♡";
        favorite.setAttribute("aria-label", "Dodaj do ulubionych");

        favorite.onclick = () => toggleFavorite(game.id);

        const play = document.createElement("button");
        play.className = "play-button";
        play.textContent = game.playable ? "▶ ZAGRAJ" : "🔒 WKRÓTCE";

        play.disabled = !game.playable;
        play.onclick = () => openGame(game);

        card.append(icon, title, description, status, favorite, play);
        grid.appendChild(card);
    });
}

function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(item => item !== id);
    } else {
        favorites.push(id);
    }

    localStorage.setItem("gzFavorites", JSON.stringify(favorites));

    renderGames();
    renderFavorites();
}

function renderFavorites() {
    const list = document.getElementById("favoriteList");

    const selected = games.filter(game =>
        favorites.includes(game.id)
    );

    list.innerHTML = "";

    if (selected.length === 0) {
        list.textContent = "Nie masz jeszcze ulubionych gier.";
        return;
    }

    selected.forEach(game => {
        const button = document.createElement("button");
        button.textContent = game.icon + " " + game.name;
        button.onclick = () => {
            if (game.playable) {
                openGame(game);
            } else {
                alert("Ta gra będzie dostępna wkrótce!");
            }
        };
        list.appendChild(button);
    });
}

function addPoints(points) {
    score += points;

    localStorage.setItem("gzScore", score);

    document.getElementById("totalScore").textContent = score;
}


function openGame(game) {
    clearInterval(currentTimer);
    currentTimer = null;

    modal.classList.add("open");
    modalTitle.textContent = game.icon + " " + game.name;

    gameArea.innerHTML = "";

    const gamePaths = {
        1: "games/clicker/index.html",
        2: "games/guessing/index.html",
        3: "games/rps/index.html"
    };

    const frame = document.createElement("iframe");

    frame.src = gamePaths[game.id];
    frame.title = game.name;
    frame.style.width = "100%";
    frame.style.height = "500px";
    frame.style.border = "0";
    frame.style.borderRadius = "12px";
    frame.style.background = "#10091d";

    gameArea.appendChild(frame);
}


function closeGame() {
    clearInterval(currentTimer);
    currentTimer = null;
    modal.classList.remove("open");
    gameArea.innerHTML = "";
}

document.getElementById("closeModal").onclick = closeGame;

modal.addEventListener("click", event => {
    if (event.target === modal) closeGame();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeGame();
});

search.addEventListener("input", renderGames);

document.getElementById("categories").addEventListener("click", event => {
    const button = event.target.closest("[data-category]");

    if (!button) return;

    selectedCategory = button.dataset.category;

    document.querySelectorAll(".category").forEach(item => {
        item.classList.toggle("active", item === button);
    });

    renderGames();
});

// GRA 1 - KLIKACZ

function clickerGame() {
    let clicks = 0;
    let time = 10;
    let started = false;

    gameArea.innerHTML = `
        <h3 id="clickCount">0</h3>
        <p id="clickTime">Pozostało: 10 sekund</p>
        <button id="startClick">START</button>
        <button id="clickButton" disabled>⚡ KLIKNIJ!</button>
        <p id="clickMessage">Zdobądź jak najwięcej punktów!</p>
    `;

    const start = document.getElementById("startClick");
    const click = document.getElementById("clickButton");

    start.onclick = () => {
        if (started) return;

        started = true;
        start.disabled = true;
        click.disabled = false;

        currentTimer = setInterval(() => {
            time--;

            document.getElementById("clickTime").textContent =
                "Pozostało: " + time + " sekund";

            if (time <= 0) {
                clearInterval(currentTimer);
                currentTimer = null;
                click.disabled = true;

                addPoints(clicks);

                document.getElementById("clickMessage").textContent =
                    "Koniec! Zdobywasz " + clicks + " punktów!";
            }
        }, 1000);
    };

    click.onclick = () => {
        clicks++;

        document.getElementById("clickCount").textContent = clicks;
    };
}

// GRA 2 - ZGADNIJ LICZBĘ

function guessingGame() {
    let secret = Math.floor(Math.random() * 100) + 1;
    let attempts = 0;
    let finished = false;

    gameArea.innerHTML = `
        <p>Zgadnij liczbę od 1 do 100!</p>
        <input id="guessNumber" type="number" min="1" max="100"
            placeholder="Twoja liczba">
        <button id="guessButton">SPRAWDŹ</button>
        <p id="guessMessage">Powodzenia!</p>
        <p id="attempts">Próby: 0</p>
        <button id="restartGuess">NOWA GRA</button>
    `;

    const input = document.getElementById("guessNumber");

    document.getElementById("guessButton").onclick = () => {
        if (finished) return;

        const number = Number(input.value);

        if (!Number.isInteger(number) || number < 1 || number > 100) {
            document.getElementById("guessMessage").textContent =
                "Wpisz poprawną liczbę!";
            return;
        }

        attempts++;

        document.getElementById("attempts").textContent =
            "Próby: " + attempts;

        if (number === secret) {
            finished = true;

            const points = Math.max(10, 100 - attempts * 10);

            addPoints(points);

            document.getElementById("guessMessage").textContent =
                "🎉 Zgadłeś! Zdobywasz " + points + " punktów!";
        } else {
            document.getElementById("guessMessage").textContent =
                number < secret ? "Za mało! ⬆️" : "Za dużo! ⬇️";
        }
    };

    document.getElementById("restartGuess").onclick = () => {
        guessingGame();
    };
}

// GRA 3 - PAPIER KAMIEŃ NOŻYCE

function rpsGame() {
    gameArea.innerHTML = `
        <p>Wybierz swój ruch!</p>
        <button data-move="papier">📄 Papier</button>
        <button data-move="kamien">🪨 Kamień</button>
        <button data-move="nozyce">✂️ Nożyce</button>
        <p id="rpsMessage">Powodzenia!</p>
        <p id="rpsScore">Wygrane: 0 | Remisy: 0</p>
    `;

    let wins = 0;
    let draws = 0;

    gameArea.querySelectorAll("[data-move]").forEach(button => {
        button.onclick = () => {
            const user = button.dataset.move;
            const options = ["papier", "kamien", "nozyce"];

            const computer =
                options[Math.floor(Math.random() * 3)];

            let result;

            if (user === computer) {
                result = "Remis!";
                draws++;
            } else if (
                (user === "papier" && computer === "kamien") ||
                (user === "kamien" && computer === "nozyce") ||
                (user === "nozyce" && computer === "papier")
            ) {
                result = "Wygrałeś! 🎉";
                wins++;
                addPoints(10);
            } else {
                result = "Komputer wygrał!";
            }

            document.getElementById("rpsMessage").textContent =
                "Ty: " + user + " | Komputer: " + computer +
                " | " + result;

            document.getElementById("rpsScore").textContent =
                "Wygrane: " + wins + " | Remisy: " + draws;
        };
    });
}

// URUCHOMIENIE STRONY

renderGames();
renderFavorites();
