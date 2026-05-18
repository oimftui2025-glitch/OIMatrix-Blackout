let currentLevel = 1;
let totalScore = 0;
let playerName = "Teknisi";

// Set Waktu 5 Menit (300 Detik)
let globalTime = 300; 
let globalTimerInterval;

// Konfigurasi Grid
const gridSize = 5;
let gridState = []; // Matriks 5x5 nyimpen 0 (mati) atau 1 (nyala)
let initialLevelState = []; // Buat fitur Reset Sektor

function showPage(pageId) {
    document.querySelectorAll('section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
}

function saveNameAndStart() {
    playerName = document.getElementById('playerNameInput').value || "Teknisi";
    totalScore = 0;
    currentLevel = 1;
    globalTime = 300;
    
    startGlobalTimer();
    
    // Pindah UI dulu, baru inisialisasi gamenya
    showPage('page-game');
    initLevel();
}

function startGlobalTimer() {
    clearInterval(globalTimerInterval);
    const display = document.getElementById('globalTimerDisplay');
    
    display.innerText = formatTime(globalTime);
    
    globalTimerInterval = setInterval(() => {
        globalTime--;
        display.innerText = formatTime(globalTime);
        
        if(globalTime <= 0) {
            clearInterval(globalTimerInterval);
            endGame("Waktu Sesi Habis (Sistem Meledak)!");
        }
    }, 1000);
}

function initLevel() {
    document.getElementById('lvl-text').innerText = currentLevel;
    
    // Bikin array 5x5 isinya 0 semua (Mati semua)
    gridState = Array(gridSize).fill().map(() => Array(gridSize).fill(0));

    // GENERATE LEVEL: Kita simulasikan klik acak biar puzzle-nya 100% solvable
    // Makin tinggi level, makin banyak jumlah "klik acak" yang dilakuin sistem di awal
    let complexity = 3 + (currentLevel * 2); 
    
    for(let i = 0; i < complexity; i++) {
        let randR = Math.floor(Math.random() * gridSize);
        let randC = Math.floor(Math.random() * gridSize);
        toggleQuietly(randR, randC);
    }

    // Cek kalau tiba-tiba dapet grid mati semua secara random (jarang, tapi bisa terjadi)
    // Tinggal kita klik aja tengahnya sekali
    if (checkIfAllOff()) {
        toggleQuietly(2, 2);
    }

    // Simpan pola awal buat kalau user kepencet tombol "Reset Sektor"
    initialLevelState = JSON.parse(JSON.stringify(gridState));

    renderGrid();
}

function resetLevel() {
    // Balikin kondisi grid ke awal level ini
    gridState = JSON.parse(JSON.stringify(initialLevelState));
    renderGrid();
}

// Fungsi nge-toggle lampu tanpa validasi menang (Buat setup)
function toggleQuietly(r, c) {
    // Pola tetangga: Tengah, Bawah, Atas, Kanan, Kiri
    const directions = [ [0,0], [1,0], [-1,0], [0,1], [0,-1] ];
    
    directions.forEach(dir => {
        let newR = r + dir[0];
        let newC = c + dir[1];
        
        // Pastiin gak keluar dari grid 5x5
        if(newR >= 0 && newR < gridSize && newC >= 0 && newC < gridSize) {
            // Ubah 0 jadi 1, atau 1 jadi 0
            gridState[newR][newC] = 1 - gridState[newR][newC];
        }
    });
}

// Fungsi pas user ngeklik kotak
function handleCellClick(r, c) {
    toggleQuietly(r, c); // Ubah state matriksnya
    renderGrid();        // Update warnanya di layar
    
    // Cek menang gak?
    if (checkIfAllOff()) {
        handleWin();
    }
}

// Gambar kotak HTML ke layar berdasar gridState
function renderGrid() {
    const gridEl = document.getElementById('blackout-grid');
    gridEl.innerHTML = ''; // Bersihin grid lama

    for(let r = 0; r < gridSize; r++) {
        for(let c = 0; c < gridSize; c++) {
            let cell = document.createElement('div');
            cell.className = 'light-cell';
            
            // Kalo state 1, tambahin class 'is-on' biar warnanya nyala neon
            if(gridState[r][c] === 1) {
                cell.classList.add('is-on');
            }

            cell.onclick = () => handleCellClick(r, c);
            gridEl.appendChild(cell);
        }
    }
}

function checkIfAllOff() {
    let sum = 0;
    for(let r = 0; r < gridSize; r++) {
        for(let c = 0; c < gridSize; c++) {
            sum += gridState[r][c];
        }
    }
    return sum === 0; // Kalo sum-nya 0 berarti mati semua
}

function handleWin() {
    // Dapet skor berdasarkan level
    totalScore += 500 + (currentLevel * 200);
    document.getElementById('score-text').innerText = totalScore;
    
    document.getElementById('success-modal').classList.remove('hidden');
}

function nextLevel() {
    document.getElementById('success-modal').classList.add('hidden');
    currentLevel++;
    initLevel();
}

function formatTime(s) {
    let m = Math.floor(s/60); let sec = s%60;
    return `${m < 10 ? '0' + m : m}:${sec < 10 ? '0' + sec : sec}`;
}

function endGame(reason) {
    clearInterval(globalTimerInterval);
    document.getElementById('final-player-name').innerText = playerName;
    document.getElementById('final-level').innerText = currentLevel - 1;
    document.getElementById('final-score').innerText = totalScore;
    document.getElementById('gameover-reason').innerText = reason;
    showPage('page-gameover');
}