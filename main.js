let questions = {
    neverHaveIEver: [],
    category: [],
    mostLikelyTo: [],
    bonusMessages: [],
    unhinged: [],
    wild: [],
    svarPåTid: []
};



let holdTimer = 0
let easterEggInput = "";
let unhingedModeActivated = false;
let getHiddenButton = document.getElementById("hiddenButton")
const modeTitle = (title) => document.getElementById("mode-title").textContent = title;
let players = (typeof window !== "undefined" && window.initialPlayers) ? window.initialPlayers : [];
let svarPåTidActive = false;

function updateMainButtonLabel() {
    const mainBtn = document.querySelector(".main-button");
    if (!mainBtn) return;
    mainBtn.textContent = svarPåTidActive ? "Næste spørgsmål" : "Fyr den af";
}

let timerId = null;
let timeLeft = 0;
const DEFAULT_TIME = 20;
let timerRunning = false;

function ensureControlsRow() {
    let row = document.getElementById("controlsRow");
    if (!row) {
        row = document.createElement("div");
        row.id = "controlsRow";
        row.classList.add("controls-row");

        const resultContainer = document.getElementById("result-container");
        const mainBtn = document.querySelector(".main-button");
        if (resultContainer && mainBtn) {
            resultContainer.after(row);
            row.appendChild(mainBtn);
        }
    }
    return row;
}

function ensureTimerUI() {
    var box = document.getElementById("timerBox");
    if (!box) {
        box = document.createElement("div");
        box.id = "timerBox";
        box.style.display = "none";

        var btn = document.createElement("button");
        btn.id = "timerStartBtn";
        btn.textContent = "Start nedtælling";

        var disp = document.createElement("span");
        disp.id = "timerDisplay";
        disp.style.marginLeft = "8px";
        disp.style.fontWeight = "bold";
        disp.style.minWidth = "140px";
        disp.style.display = "inline-block";
        disp.style.textAlign = "left";

        box.appendChild(btn);
        box.appendChild(disp);

        var row = ensureControlsRow();
        row.appendChild(box);

        btn.addEventListener("click", function () {
            toggleTimer();
        });
    }
    return box;
}


function resetTimerUI(hideAlso) {
    if (timerId) { clearInterval(timerId); timerId = null; }
    timerRunning = false;
    timeLeft = DEFAULT_TIME;

    var btn = document.getElementById("timerStartBtn");
    var disp = document.getElementById("timerDisplay");
    if (btn) btn.textContent = "Start nedtælling";
    if (disp) disp.textContent = "";

    if (hideAlso) {
        var box = document.getElementById("timerBox");
        if (box) box.style.display = "none";
    }
}


function showTimerControls(seconds) {
    var box = ensureTimerUI();
    resetTimerUI(false);
    timeLeft = seconds || DEFAULT_TIME;
    box.style.display = "flex";
    svarPåTidActive = true;
    updateMainButtonLabel();
}

function hideTimerControls() {
    resetTimerUI(true);
    svarPåTidActive = false;
    updateMainButtonLabel();
}



function toggleTimer() {
    if (timerRunning) {
        if (timerId) { clearInterval(timerId); timerId = null; }
        timerRunning = false;
        var btn = document.getElementById("timerStartBtn");
        if (btn) btn.textContent = "Start nedtælling";
        return;
    }


    var btn = document.getElementById("timerStartBtn");
    var disp = document.getElementById("timerDisplay");
    if (!disp) return;

    timerRunning = true;
    if (btn) btn.textContent = "Sæt timeren på pause";

    // vis første tal straks
    if (!timeLeft || timeLeft < 0) timeLeft = DEFAULT_TIME;
    disp.textContent;
    modeTitle("Svar på tid: " + timeLeft);

    // interval
    if (timerId) { clearInterval(timerId); }
    timerId = setInterval(function () {
        timeLeft -= 1;
        if (timeLeft <= 0) {
            clearInterval(timerId);
            timerId = null;
            timerRunning = false;
            if (btn) btn.textContent = "Start nedtælling";
            modeTitle("Svar på tid: 0");
            return;
        }
        modeTitle("Svar på tid: " + timeLeft);
    }, 1000);


}

// Håndter klik på hovedknappen:
document.addEventListener("DOMContentLoaded", () => {
    const mainBtn = document.querySelector(".main-button");
    if (!mainBtn) return;

    mainBtn.addEventListener("click", () => {
        if (svarPåTidActive) {
            // Stop timeren, ryd UI, og gå videre
            hideTimerControls();        // stopper + skjuler + nulstiller
            updateMainButtonLabel();    // tilbage til "Fyr den af"
            randomChoice();             // næste spørgsmål
        } else {
            // Normal adfærd
            randomChoice();
        }
    });

    // sørg for initial label
    updateMainButtonLabel();
});

// Spørgsmålene bliver hentet ind fra JSON filen
fetch(window.DATA_URL || 'data.json')
    .then(response => response.json())
    .then(data => {
        questions.neverHaveIEver = data.neverHaveIEver;
        questions.category = data.category;
        questions.mostLikelyTo = data.mostLikelyTo;
        questions.unhinged = data.unhinged;
        questions.wild = data.wild;
        questions.svarPåTid = data.svarPåTid
    })
    .catch(error => console.error("Error fetching questions:", error));

// easteregg til telefonen
const holdDuration = 500;
getHiddenButton.addEventListener("touchstart", (event) => {
    event.preventDefault();

    holdTimer = setTimeout(() => {
        unlockUnhingedMode();
    }, holdDuration);
});

getHiddenButton.addEventListener("touchend", () => {
    // dette stopper timeren, hvis knappen bliver holdt inde i mindre end 500ms.
    clearTimeout(holdTimer);
});


function unlockUnhingedMode() {
    unhingedModeActivated = true;
    modeTitle("UNHINGED MODE AKTIVERET");
}

// denne funktion lytter efter keystrokes for at låse op for unhinged spørgsmål.
document.addEventListener("keydown", (event) => {
    easterEggInput += event.key.toLowerCase();

    // denne tjekker om inputtet er lig "easteregg"
    if (easterEggInput.includes("easteregg")) {
        unlockUnhingedMode();
        easterEggInput = "";
    }

    // denne laver en limit på inputtet, funktionen tjekker efter.
    if (easterEggInput.length > 20) {
        easterEggInput = easterEggInput.slice(-20);
    }
});

// Når man trykker på en specifik gamemode, bliver alt nulstillet og gamemoden dukker op på h1
document.getElementById("modeSelect").addEventListener("change", () => {
    hideTimerControls();
    const modeSelect = document.getElementById("modeSelect").value;

    // Dette opdaterer overskriften med det valgte gamemode
    if (modeSelect === "neverHaveIEver") {
        modeTitle("Jeg har aldrig..");
    }
    else if (modeSelect === "mostLikelyTo") {
        modeTitle("Hvem er mest tilbøjelig til..");
    }
    else if (modeSelect === "category") {
        modeTitle("Kategori..");
    }
    else if (modeSelect === "wild") {
        modeTitle("Wild")
    }
    else if (modeSelect === "svarPåTid") {
        modeTitle("Svar på tid");
    }
    else {
        modeTitle("Start spillet");
    }

    const result = document.getElementById("result")
    if (result) {
        result.textContent= ""
    }
});

// Funktionen sørger for at fjerne et spørgsmål, der allerede har været. Funktionen laver derudover en nulstil knap, når der ikke er flere spørgsmål tilbage i JSON filen.
function selectAndRemoveQuestion(array, continueIfEmpty) {
    console.log(array.length);


    const randomIndex = Math.floor(Math.random() * array.length);
    const question = array[randomIndex];
    array.splice(randomIndex, 1);
    console.log(question)
    return question;
}

function pickTwoDistinctPlayers() {
    if (!players || players.length === 0) return { p1: '', p2: '' };
    if (players.length === 1) return { p1: players[0], p2: players[0] };
    const i = Math.floor(Math.random() * players.length);
    let j = Math.floor(Math.random() * players.length);

    while (j === i) {
        j = Math.floor(Math.random() * players.length);
    }
    return { p1: players[i], p2: players[j] };
}


function injectPlayersIntoQuestion(q) {
    const { p1, p2 } = pickTwoDistinctPlayers();
    return q.replace(/\{player2\}/g, p2).replace(/\{player\}/g, p1);
}



function randomChoice() {
    const modeSelect = document.getElementById("modeSelect").value;
    let selectedQuestion = null
    let attemptedMode = null;

    // Hvis en specifik mode er valgt
    if (modeSelect === "neverHaveIEver") {
        attemptedMode = "neverHaveIEver";
        selectedQuestion = selectAndRemoveQuestion(questions.neverHaveIEver);
        if (selectedQuestion) modeTitle("Jeg har aldrig..");

    } else if (modeSelect === "mostLikelyTo") {
        attemptedMode = "mostLikelyTo";
        selectedQuestion = selectAndRemoveQuestion(questions.mostLikelyTo, true);
        if (selectedQuestion) modeTitle("Hvem er mest tilbøjelig til..");

    } else if (modeSelect === "category") {
        attemptedMode = "category";
        selectedQuestion = selectAndRemoveQuestion(questions.category, true);
        if (selectedQuestion) modeTitle("Kategori..");

    } else if (modeSelect === "wild") {
        attemptedMode = "wild";
        selectedQuestion = selectAndRemoveQuestion(questions.wild, true);
        if (selectedQuestion) modeTitle("Wild");

    } else if (modeSelect === "svarPåTid") {
        attemptedMode = "svarPåTid";
        selectedQuestion = selectAndRemoveQuestion(questions.svarPåTid, true);
        if (selectedQuestion) {
            modeTitle("Svar på tid");
            selectedQuestion = injectPlayersIntoQuestion(selectedQuestion);
            document.getElementById("result").textContent = `${selectedQuestion}`;
            showTimerControls(DEFAULT_TIME);
            return;
        } else {
            const result = document.getElementById("result");
            if (result) result.textContent = "";
            hideTimerControls();
        }

    } else {
        // Random fordeling af gamemodes, når standard spil er valgt.
        const r = Math.random();

        if (r < 0.20) {// 20%
            attemptedMode = "category";
            selectedQuestion = selectAndRemoveQuestion(questions.category, true);
            if (selectedQuestion) modeTitle("Kategori..");

        } else if (r < 0.40) {// 20%
            attemptedMode = "mostLikelyTo";
            selectedQuestion = selectAndRemoveQuestion(questions.mostLikelyTo, true);
            if (selectedQuestion) modeTitle("Hvem er mest tilbøjelig til..");

        } else if (r < 0.60) {// 20%
            attemptedMode = "wild";
            selectedQuestion = selectAndRemoveQuestion(questions.wild, true);
            if (selectedQuestion) modeTitle("Wild");

        } else if (r < 0.72 && questions.svarPåTid.length !== 0) {// 12%
            attemptedMode = "svarPåTid";
            selectedQuestion = selectAndRemoveQuestion(questions.svarPåTid, true);
            if (selectedQuestion) {
                selectedQuestion = injectPlayersIntoQuestion(selectedQuestion);
                modeTitle("Svar på tid");
                document.getElementById("result").textContent = `${selectedQuestion}`;
                showTimerControls(DEFAULT_TIME)
                return;
            }

        } else if (unhingedModeActivated && r < 0.90) { // 15% unhinged når aktiveret
            attemptedMode = "unhinged";
            selectedQuestion = selectAndRemoveQuestion(questions.unhinged, true);
            if (selectedQuestion) modeTitle("UNHINGED");

        } else {
            attemptedMode = "neverHaveIEver";
            selectedQuestion = selectAndRemoveQuestion(questions.neverHaveIEver);
            if (selectedQuestion) modeTitle("Jeg har aldrig..");
        }
    }

    // Fallback til næste tilgængelige mode, hvis vi ikke fik et spørgsmål
    if (!selectedQuestion) {

        const order = [
            "neverHaveIEver",
            "mostLikelyTo",
            "category",
            "wild",
            ...(unhingedModeActivated ? ["unhinged"] : []),
            "svarPåTid",
        ].filter(gamemode => gamemode !== attemptedMode);

        let fallbackMode = null;
        for (const gamemode of order) {
            const arr = questions[gamemode];
            if (arr && arr.length > 0) {
                const q = selectAndRemoveQuestion(arr, true);
                if (q) { selectedQuestion = q; fallbackMode = gamemode; break; }
            }
        }

        if (!selectedQuestion) {
            modeTitle("Ingen flere spørgsmål!");
            const res = document.getElementById("result");
            if (res) {
                res.textContent = "";
            }
            let resetButton = document.getElementById("resetQuestionsButton");
            if (!resetButton) {
                resetButton = document.createElement("button");
                resetButton.id = "resetQuestionsButton";
                resetButton.textContent = "Nulstil Spørgsmål";
                document.body.appendChild(resetButton);
                resetButton.addEventListener("click", () => {
                    location.reload();
                });
            }

            return;
        }

        switch (fallbackMode) {
            case "neverHaveIEver": modeTitle("Jeg har aldrig..");  hideTimerControls(); break;
            case "mostLikelyTo":   modeTitle("Hvem er mest tilbøjelig til..");  hideTimerControls(); break;
            case "category":       modeTitle("Kategori..");  hideTimerControls(); break;
            case "wild":           modeTitle("Wild");  hideTimerControls(); break;
            case "unhinged":       modeTitle("UNHINGED");  hideTimerControls(); break;
            case "svarPåTid":      modeTitle("Svar på tid"); break;
        }

        if (fallbackMode === "svarPåTid") {
            selectedQuestion = injectPlayersIntoQuestion(selectedQuestion);
            document.getElementById("result").textContent = `${selectedQuestion}`;
            showTimerControls(DEFAULT_TIME);
            return;
        }
    }

    // Viser det valgte spørgsmål, hvis der er et tilgængeligt spørgsmål
    if (selectedQuestion) {
        selectedQuestion = injectPlayersIntoQuestion(selectedQuestion);
        document.getElementById("result").textContent = selectedQuestion;
    } else {
        const res = document.getElementById("result");
        if (res) res.textContent = "";
    }
}


