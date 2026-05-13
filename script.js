// script.js - Logika Game Quiz Anak Islami

// Data Pertanyaan Quiz (Minimal 10 Soal)
const questions = [
    {
        question: "Nabi yang membuat kapal besar untuk menyelamatkan kaumnya dari banjir bandang adalah...",
        options: ["Nabi Musa AS", "Nabi Nuh AS", "Nabi Isa AS", "Nabi Ibrahim AS"],
        answer: 1 // Indeks array (0 = A, 1 = B, 2 = C, 3 = D)
    },
    {
        question: "Nabi yang memiliki mukjizat tongkat berubah menjadi ular adalah...",
        options: ["Nabi Musa AS", "Nabi Sulaiman AS", "Nabi Yunus AS", "Nabi Yusuf AS"],
        answer: 0
    },
    {
        question: "Nabi terakhir yang diutus oleh Allah SWT untuk seluruh umat manusia adalah...",
        options: ["Nabi Isa AS", "Nabi Ibrahim AS", "Nabi Muhammad SAW", "Nabi Adam AS"],
        answer: 2
    },
    {
        question: "Nabi yang pernah ditelan oleh ikan paus saat meninggalkan kaumnya adalah...",
        options: ["Nabi Ayub AS", "Nabi Yunus AS", "Nabi Zakaria AS", "Nabi Yahya AS"],
        answer: 1
    },
    {
        question: "Nabi yang tidak mempan dibakar oleh api Raja Namrud adalah...",
        options: ["Nabi Ismail AS", "Nabi Ibrahim AS", "Nabi Daud AS", "Nabi Luth AS"],
        answer: 1
    },
    {
        question: "Kitab suci Al-Qur'an diturunkan Allah melalui malaikat Jibril kepada Nabi...",
        options: ["Nabi Muhammad SAW", "Nabi Musa AS", "Nabi Isa AS", "Nabi Daud AS"],
        answer: 0
    },
    {
        question: "Nabi yang diberikan mukjizat istimewa bisa berbicara dengan hewan dan jin adalah...",
        options: ["Nabi Sulaiman AS", "Nabi Yusuf AS", "Nabi Yakub AS", "Nabi Nuh AS"],
        answer: 0
    },
    {
        question: "Nabi yang diberi wajah yang sangat tampan oleh Allah SWT adalah...",
        options: ["Nabi Idris AS", "Nabi Yusuf AS", "Nabi Ibrahim AS", "Nabi Isa AS"],
        answer: 1
    },
    {
        question: "Siapakah manusia pertama yang diciptakan Allah sekaligus menjadi nabi pertama?",
        options: ["Nabi Nuh AS", "Nabi Idris AS", "Nabi Adam AS", "Nabi Hud AS"],
        answer: 2
    },
    {
        question: "Mukjizat membelah lautan merah diberikan oleh Allah kepada...",
        options: ["Nabi Ibrahim AS", "Nabi Musa AS", "Nabi Muhammad SAW", "Nabi Isa AS"],
        answer: 1
    }
];

// --- VARIABEL STATE GAME ---
let playerName = "";
let currentQuestionIndex = 0;
let score = 0;
let lives = 3;
let timerInterval;
let timeRemaining = 15;
let correctAnswersCount = 0;
let isAnswered = false; // Mencegah klik ganda
let isAudioEnabled = true; // Status BGM dan Efek

// ELEMEN DOM dihapus karena audio 100% menggunakan Sintesis JS Internal (Web Audio API)

// --- REFERENSI DOM ELEMEN ---
const screenStart = document.getElementById("start-screen");
const screenName = document.getElementById("name-screen");
const screenGame = document.getElementById("game-screen");
const screenResult = document.getElementById("result-screen");
const screenGameOver = document.getElementById("game-over-screen");

const btnStart = document.getElementById("btn-start");
const inputName = document.getElementById("player-name");
const btnContinue = document.getElementById("btn-continue");
const btnRestart = document.getElementById("btn-restart");
const btnRetry = document.getElementById("btn-retry");
const btnAudio = document.getElementById("btn-audio");

const elScore = document.getElementById("score");
const elLives = document.getElementById("lives-container");
const elTimerText = document.getElementById("timer-text");
const elTimerProgress = document.getElementById("timer-progress");
const elQuestionCounter = document.getElementById("question-counter");
const elQuizProgress = document.getElementById("quiz-progress");
const elQuestionText = document.getElementById("question-text");
const elOptionsContainer = document.getElementById("options-container");

// --- FUNGSI UTILITAS ---

// Fungsi Navigasi Antar Layar
function showScreen(screenElement) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    screenElement.classList.add("active");
}

// --- SISTEM AUDIO OFFLINE (WEB AUDIO API) ---
let audioCtx;
let bgmInterval;
const melody = [261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 261.63, 196.00]; // Nada ceria
let noteIndex = 0;

function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playBGM() {
    if (!isAudioEnabled) return;
    initAudio();
    if (bgmInterval) clearInterval(bgmInterval);
    
    bgmInterval = setInterval(() => {
        if (!isAudioEnabled) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'triangle';
        osc.frequency.value = melody[noteIndex % melody.length];
        
        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 0.05); // Suara sangat lembut
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
        
        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + 0.25);
        noteIndex++;
    }, 350); // Kecepatan tempo musik
}

function stopBGM() {
    if (bgmInterval) clearInterval(bgmInterval);
}

// Fungsi Putar Efek SFX
function playSound(isCorrect) {
    if (!isAudioEnabled) return;
    initAudio();
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    if (isCorrect) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    }
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.3);
}

// --- EVENT LISTENERS ---

// Kontrol Toggle Audio
btnAudio.addEventListener("click", () => {
    isAudioEnabled = !isAudioEnabled;
    if (isAudioEnabled) {
        btnAudio.innerText = "🔊";
        playBGM();
    } else {
        btnAudio.innerText = "🔇";
        stopBGM();
    }
});

// Dari Layar Awal ke Layar Input Nama
btnStart.addEventListener("click", () => {
    initAudio(); // Wajib inisialisasi di dalam user interaction
    if (isAudioEnabled) playBGM();
    
    showScreen(screenName);
    inputName.focus(); // Otomatis fokus ke input nama
});

// Validasi Input Nama (Tombol Lanjut aktif jika tidak kosong)
inputName.addEventListener("input", (e) => {
    if (e.target.value.trim().length > 0) {
        btnContinue.disabled = false;
    } else {
        btnContinue.disabled = true;
    }
});

// Dukungan Tekan Enter untuk Lanjut
inputName.addEventListener("keypress", (e) => {
    if (e.key === "Enter" && !btnContinue.disabled) {
        btnContinue.click();
    }
});

// Mulai Permainan setelah input nama
btnContinue.addEventListener("click", () => {
    playerName = inputName.value.trim();
    startGame();
});

// Main Lagi (kembali ke input nama untuk pemain baru, atau bisa langsung)
btnRestart.addEventListener("click", () => {
    inputName.value = "";
    btnContinue.disabled = true;
    showScreen(screenName);
});

// Coba Lagi setelah Game Over
btnRetry.addEventListener("click", () => {
    startGame();
});


// --- LOGIKA UTAMA GAME ---

function startGame() {
    // Reset status awal
    currentQuestionIndex = 0;
    score = 0;
    lives = 3;
    correctAnswersCount = 0;
    
    updateStatsUI();
    showScreen(screenGame);
    loadQuestion();
}

function updateStatsUI() {
    // Update Skor
    elScore.innerText = score;
    
    // Update Nyawa (Hati Merah = Nyawa, Hati Hitam = Hilang)
    let heartsHTML = "";
    for (let i = 0; i < lives; i++) {
        heartsHTML += "❤️";
    }
    for (let i = 0; i < (3 - lives); i++) {
        heartsHTML += "🖤"; 
    }
    elLives.innerText = heartsHTML;
}

function loadQuestion() {
    isAnswered = false;
    
    // Atur ulang Timer
    clearInterval(timerInterval);
    timeRemaining = 15;
    updateTimerUI();
    startTimer();

    const currentQ = questions[currentQuestionIndex];
    
    // Update Status Progress Soal
    elQuestionCounter.innerText = `Soal ${currentQuestionIndex + 1} / ${questions.length}`;
    elQuizProgress.style.width = `${((currentQuestionIndex) / questions.length) * 100}%`;
    
    // Animasi Muncul Halus pada Pertanyaan
    elQuestionText.parentElement.classList.remove("fade-in");
    void elQuestionText.parentElement.offsetWidth; // Memicu reflow browser untuk ulangi animasi
    elQuestionText.parentElement.classList.add("fade-in");

    // Tampilkan Teks Pertanyaan
    elQuestionText.innerText = currentQ.question;
    
    // Generate Tombol Pilihan Jawaban
    elOptionsContainer.innerHTML = ""; // Bersihkan pilihan lama
    const optionLetters = ["A", "B", "C", "D"];
    
    currentQ.options.forEach((optText, index) => {
        const btn = document.createElement("button");
        btn.classList.add("option-btn");
        // Gunakan elemen strong agar huruf rapi
        btn.innerHTML = `<strong>${optionLetters[index]}.</strong> ${optText}`;
        btn.onclick = () => handleAnswer(index, btn);
        elOptionsContainer.appendChild(btn);
    });
}

function handleAnswer(selectedIndex, btnElement) {
    if (isAnswered) return; // Mencegah klik lebih dari sekali
    isAnswered = true;

    // Hentikan timer dan nonaktifkan semua tombol
    clearInterval(timerInterval);
    const allBtns = document.querySelectorAll(".option-btn");
    allBtns.forEach(btn => btn.disabled = true);

    const currentQ = questions[currentQuestionIndex];
    const isCorrect = (selectedIndex === currentQ.answer);

    if (isCorrect) {
        btnElement.classList.add("correct");
        score += 10;
        correctAnswersCount++;
        playSound(true);
    } else {
        btnElement.classList.add("wrong");
        // Beri tahu mana jawaban yang sebenarnya benar
        allBtns[currentQ.answer].classList.add("correct");
        lives--;
        playSound(false);
    }

    updateStatsUI();

    // Tunggu 1.5 detik agar pemain melihat hasil, lalu lanjut atau game over
    setTimeout(() => {
        if (lives <= 0) {
            handleGameOver();
        } else {
            nextQuestion();
        }
    }, 1500);
}

function handleTimeout() {
    isAnswered = true;
    clearInterval(timerInterval);
    
    // Nonaktifkan tombol
    const allBtns = document.querySelectorAll(".option-btn");
    allBtns.forEach(btn => btn.disabled = true);

    // Tandai timer habis sebagai salah
    const currentQ = questions[currentQuestionIndex];
    allBtns[currentQ.answer].classList.add("correct"); // Tetap tunjukkan jawaban yang benar
    
    lives--;
    playSound(false); // Play efek suara salah
    updateStatsUI();

    setTimeout(() => {
        if (lives <= 0) {
            handleGameOver();
        } else {
            nextQuestion();
        }
    }, 1500);
}

function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        loadQuestion();
    } else {
        // Jika soal sudah habis, tampilkan layar menang (Result Screen)
        handleWin();
    }
}

// --- LOGIKA TIMER ---

function startTimer() {
    // Reset transisi agar bar timer penuh seketika
    elTimerProgress.style.transition = "none";
    elTimerProgress.style.width = "100%";
    elTimerProgress.style.background = "var(--danger-red)"; 
    elTimerText.style.animation = "none";

    // Beri sedikit penundaan agar CSS merender ulang transisi
    setTimeout(() => {
        elTimerProgress.style.transition = "width 1s linear"; // Buat pergerakan halus (1 detik/langkah)
        
        timerInterval = setInterval(() => {
            timeRemaining--;
            updateTimerUI();

            if (timeRemaining <= 0) {
                handleTimeout();
            }
        }, 1000);
    }, 50);
}

function updateTimerUI() {
    elTimerText.innerText = `${timeRemaining}s ⏱️`;
    // Hitung persentase dari 15 detik
    const percentage = (timeRemaining / 15) * 100;
    elTimerProgress.style.width = `${percentage}%`;
    
    // Tambahkan efek getar jika waktu tinggal 5 detik
    if (timeRemaining <= 5 && timeRemaining > 0) {
        elTimerText.style.animation = "shake 0.5s infinite";
        elTimerProgress.style.background = "#991b1b"; // Warna jadi merah lebih gelap pertanda gawat
    }
}

// --- LOGIKA AKHIR GAME ---

function handleGameOver() {
    document.getElementById("game-over-score").innerText = score;
    showScreen(screenGameOver);
}

function handleWin() {
    // Update Teks Layar Hasil
    document.getElementById("result-name").innerText = playerName;
    document.getElementById("result-score").innerText = score;
    document.getElementById("result-correct").innerText = correctAnswersCount;

    // Menentukan Pangkat / Badge
    // Poin maksimal adalah 100. (10 Soal x 10 Poin)
    let badge = "";
    if (score < 40) {
        badge = "Pelajar Pemula 🌱"; // Poin 0 - 30
    } else if (score <= 70) {
        badge = "Sahabat Nabi ⭐"; // Poin 40 - 70
    } else {
        badge = "Bintang Islami 🌟"; // Poin 80 - 100
    }

    // Tampilkan Pangkat di UI
    document.getElementById("result-badge").innerText = badge;
    
    // Pastikan Progress Bar Soal Penuh
    elQuizProgress.style.width = "100%";

    // Tampilkan Layar Hasil
    showScreen(screenResult);
}
