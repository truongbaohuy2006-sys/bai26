const MA_SINH_VIEN = "241A010396";
const LEADERBOARD_KEY = "bt26_top5_players";

// Cấu hình 3 Levels: tốc độ di chuyển (ms), điểm tối đa của level, ngưỡng > 2/3 điểm max để lên cấp
const LEVELS = {
    1: { name: "1 (Chậm)", speedMs: 1200, maxScore: 15, threshold: Math.floor((2 / 3) * 15) },
    2: { name: "2 (Trung bình)", speedMs: 850, maxScore: 15, threshold: Math.floor((2 / 3) * 15) },
    3: { name: "3 (Nhanh)", speedMs: 550, maxScore: null, threshold: null }
};

const playerNameInput = document.getElementById("playerNameInput");
const timeInput = document.getElementById("timeInput");
const startBtn = document.getElementById("startBtn");
const bgBtn = document.getElementById("bgBtn");
const playerBtn = document.getElementById("playerBtn");
const levelDisplay = document.getElementById("levelDisplay");
const scoreEl = document.getElementById("score");
const timerEl = document.getElementById("timer");
const playerInfoEl = document.getElementById("playerInfo");
const arena = document.getElementById("arena");
const target = document.getElementById("target");
const messageEl = document.getElementById("message");
const leaderboardList = document.getElementById("leaderboardList");

let score = 0;
let levelPoints = 0;
let currentLevel = 1;
let timeLeft = 30;
let isPlaying = false;
let timerInterval = null;
let moveInterval = null;

function applyLevelSpeed() {
    clearInterval(moveInterval);
    levelDisplay.textContent = LEVELS[currentLevel].name;
    moveInterval = setInterval(moveTarget, LEVELS[currentLevel].speedMs);
}

function moveTarget() {
    if (!isPlaying) return;
    const maxLeft = arena.clientWidth - target.offsetWidth;
    const maxTop = arena.clientHeight - target.offsetHeight;
    target.style.left = Math.floor(Math.random() * maxLeft) + "px";
    target.style.top = Math.floor(Math.random() * maxTop) + "px";
    target.style.display = "block";
}

function checkLevelUp() {
    const cfg = LEVELS[currentLevel];
    // Chuyển level khi điểm của level hiện tại đạt > 2/3 số điểm max của level đó
    if (cfg.threshold !== null && levelPoints > cfg.threshold && currentLevel < 3) {
        currentLevel++;
        levelPoints = 0;
        applyLevelSpeed();
        messageEl.textContent = `Lên Level ${currentLevel}! Tốc độ tăng lên.`;
    }
}

function startGame() {
    const customTime = parseInt(timeInput.value, 10);
    if (isNaN(customTime) || customTime <= 0) {
        alert("Vui lòng nhập thời gian lớn hơn 0 giây!");
        return;
    }

    clearInterval(timerInterval);
    clearInterval(moveInterval);

    score = 0;
    levelPoints = 0;
    currentLevel = 1;
    timeLeft = customTime;
    isPlaying = true;

    scoreEl.textContent = score;
    timerEl.textContent = timeLeft;
    messageEl.textContent = "";

    startBtn.disabled = true;
    timeInput.disabled = true;
    playerNameInput.disabled = true;
    bgBtn.disabled = false;
    playerBtn.disabled = false;

    applyLevelSpeed();
    moveTarget();

    timerInterval = setInterval(() => {
        timeLeft--;
        timerEl.textContent = timeLeft;
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

function endGame() {
    isPlaying = false;
    clearInterval(timerInterval);
    clearInterval(moveInterval);

    target.style.display = "none";
    startBtn.disabled = true;
    bgBtn.disabled = true;
    playerBtn.disabled = true;
    timeInput.disabled = true;
    playerNameInput.disabled = true;

    messageEl.textContent = `Hết giờ! Tổng số điểm đạt được: ${score} (Đạt Level ${currentLevel})`;
    saveTopPlayer(playerNameInput.value.trim() || `SV ${MA_SINH_VIEN}`, score, currentLevel);
    renderLeaderboard();
}

function saveTopPlayer(name, finalScore, reachedLevel) {
    const list = JSON.parse(localStorage.getItem(LEADERBOARD_KEY) || "[]");
    list.push({
        name,
        score: finalScore,
        level: reachedLevel,
        date: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    });
    list.sort((a, b) => b.score - a.score || b.level - a.level);
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(list.slice(0, 5)));
}

function renderLeaderboard() {
    const list = JSON.parse(localStorage.getItem(LEADERBOARD_KEY) || "[]");
    if (list.length === 0) {
        leaderboardList.innerHTML = "<li><span>Chưa có dữ liệu</span><span>-</span></li>";
        return;
    }
    leaderboardList.innerHTML = list
        .map((item) => `<li><span>${item.name} (Lv.${item.level})</span><strong>${item.score} đ</strong></li>`)
        .join("");
}

target.addEventListener("click", () => {
    if (!isPlaying) return;
    score++;
    levelPoints++;
    scoreEl.textContent = score;
    checkLevelUp();
    moveTarget();
    clearInterval(moveInterval);
    moveInterval = setInterval(moveTarget, LEVELS[currentLevel].speedMs);
});

bgBtn.addEventListener("click", () => {
    const r = Math.floor(Math.random() * 256);
    const g = Math.floor(Math.random() * 256);
    const b = Math.floor(Math.random() * 256);
    arena.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
});

playerBtn.addEventListener("click", () => {
    playerInfoEl.textContent = "MSSV: " + MA_SINH_VIEN;
});

startBtn.addEventListener("click", startGame);
renderLeaderboard();