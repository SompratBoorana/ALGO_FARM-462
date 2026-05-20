// ============================================================
//  ALGO Farm – AI Disease Quiz Edition (Fixed Version)
//  Vision-Language Model for plant disease analysis
// ============================================================

// ---------- Disease Database ----------
const DISEASES = [
  {
    id: 'blast', name: 'โรคไหม้ข้าว', nameEn: 'Rice Blast', emoji: '🍂',
    color: 0xc0392b, bgColor: '#fff5f5', cause: 'เชื้อรา Pyricularia oryzae',
    season: 'ฤดูฝน / อากาศเย็นชื้น', symptom: 'ใบมีแผลรูปกระสวยสีน้ำตาล ขอบแผลสีเหลือง',
    options: ['โรคไหม้ข้าว', 'โรคขอบใบแห้ง', 'เพลี้ยกระโดด', 'โรคใบจุดสีน้ำตาล'], answer: 0,
    tip: '💡 ลดปุ๋ยไนโตรเจน พ่นสาร Tricyclazole', imageUrl: 'assets/diseases/blast.jpg', 
    headerColor: '#1b5e20'
  },
  {
    id: 'blight', name: 'โรคขอบใบแห้ง', nameEn: 'Bacterial Leaf Blight', emoji: '🌿',
    color: 0xe67e22, bgColor: '#fffaf0', cause: 'แบคทีเรีย Xanthomonas oryzae',
    season: 'ฤดูฝน / น้ำท่วมขัง', symptom: 'ขอบใบเปลี่ยนเป็นสีเหลืองและแห้งจากปลายใบ',
    options: ['โรคไหม้ข้าว', 'โรคขอบใบแห้ง', 'หนอนกอ', 'โรคใบสีส้ม'], answer: 1,
    tip: '💡 ระบายน้ำ ลดปุ๋ยไนโตรเจน ใช้พันธุ์ต้านทาน', imageUrl: 'assets/diseases/blight.jpg',
    headerColor: '#2e7d32'
  },
  {
    id: 'brownspot', name: 'โรคใบจุดสีน้ำตาล', nameEn: 'Brown Spot', emoji: '🟤',
    color: 0x795548, bgColor: '#fdf6f0', cause: 'เชื้อรา Bipolaris oryzae',
    season: 'ฤดูแล้ง / ดินขาดธาตุอาหาร', symptom: 'ใบมีจุดสีน้ำตาลรูปวงรี มีวงสีเหลืองล้อมรอบ',
    options: ['โรคไหม้ข้าว', 'เพลี้ยกระโดด', 'โรคใบจุดสีน้ำตาล', 'โรคขอบใบแห้ง'], answer: 2,
    tip: '💡 ใส่ปุ๋ยโพแทสเซียม พ่นสาร Mancozeb', imageUrl: 'assets/diseases/brown-spot.jpg',
    headerColor: '#5d4037' 
  },
  {
    id: 'tungro', name: 'โรคใบสีส้ม (Tungro)', nameEn: 'Rice Tungro', emoji: '🟠',
    color: 0xf39c12, bgColor: '#fffde7', cause: 'ไวรัส Rice tungro virus (นำโดยเพลี้ยกระโดดสีเขียว)',
    season: 'ทุกฤดู / ระบาดมากช่วงต้นฤดูฝน', symptom: 'ใบเปลี่ยนเป็นสีเหลืองส้ม ต้นแคระแกรน',
    options: ['โรคใบสีส้ม (Tungro)', 'โรคขอบใบแห้ง', 'โรคไหม้ข้าว', 'โรคใบจุดสีน้ำตาล'], answer: 0,
    tip: '💡 กำจัดเพลี้ยกระโดดสีเขียว ถอนต้นที่เป็นโรคทิ้ง', imageUrl: 'assets/diseases/tungro.jpg',
    headerColor: '#ff8f00'
  },
  {
    id: 'planthopper', name: 'เพลี้ยกระโดดสีน้ำตาล', nameEn: 'Brown Planthopper', emoji: '🦗',
    color: 0x6d4c41, bgColor: '#fbe9e7', cause: 'แมลง Nilaparvata lugens',
    season: 'ฤดูฝน / ปลายฝน', symptom: 'ต้นข้าวเหี่ยวเป็นวงกลม (Hopper burn) ใบแห้งตาย',
    options: ['โรคไหม้ข้าว', 'เพลี้ยกระโดดสีน้ำตาล', 'โรคใบสีส้ม', 'หนอนกอ'], answer: 1,
    tip: '💡 ลดปุ๋ยไนโตรเจน ปล่อยน้ำท่วมแปลง ใช้สารฆ่าแมลง', imageUrl: 'assets/diseases/factsheet-planthopper.jpg',
    headerColor: '#8d6e63'
  },
  {
    id: 'stemBorer', name: 'หนอนกอข้าว', nameEn: 'Rice Stem Borer', emoji: '🐛',
    color: 0x558b2f, bgColor: '#f1f8e9', cause: 'หนอนผีเสื้อ Scirpophaga incertulas',
    season: 'ต้นฤดูฝน / ปลายฝน', symptom: 'ยอดข้าวแห้งตาย (Dead heart) หรือรวงข้าวขาว (White ear)',
    options: ['โรคขอบใบแห้ง', 'โรคใบจุดสีน้ำตาล', 'เพลี้ยกระโดด', 'หนอนกอข้าว'], answer: 3,
    tip: '💡 ใช้กับดักแสงไฟ ปล่อยแตนเบียน พ่นสารฆ่าแมลง', imageUrl: 'assets/diseases/stem-borer.jpg',
    headerColor: '#81c784'
  }
];

// ---------- Phaser Config ----------
const config = {
  type: Phaser.AUTO, width: 600, height: 600,
  backgroundColor: '#1a3a1a', parent: 'game-container',
  scene: { preload, create, update },
};
const game = new Phaser.Game(config);

// ---------- Global State ----------
let score = 0, scoreText;
let questionTimeLeft = 0, questionTimeText = null;
let gameStarted = false, gameOver = false;
let questionTimerEvent = null;
let plots = [];
let activeDisease = null;
let totalPlots = 0, completedPlots = 0;
let apiKey = '';

// ---------- Game Statistics ----------
const API_BASE = 'http://localhost:8000';
let gameStats = {
  correct_answers: 0, wrong_answers: 0, healthy_plots: 0,
  diseased_plots: 0, questions_answered: 0, total_question_time: 0, started_at: null,
};

// ---------- Preload ----------
function preload() {
  this.load.image('soil', 'https://raw.githubusercontent.com/photonstorm/phaser3-examples/master/public/assets/sprites/block.png'); 
  this.load.image('plant', 'https://i.imgur.com/8y9W3rR.png');

  // disease images
  this.load.image('blast', 'assets/diseases/blast.jpg');
  this.load.image('blight', 'assets/diseases/blight.jpg');
  this.load.image('brownspot', 'assets/diseases/brown-spot.jpg');
  this.load.image('planthopper', 'assets/diseases/factsheet-planthopper.jpg');
  this.load.image('stemborer', 'assets/diseases/stem-borer.jpg');
  this.load.image('tungro', 'assets/diseases/tungro.jpg');
}

// ---------- Create ----------
function create() {
  buildGrid.call(this);
  buildHUD.call(this);
  showStartScreen();
}

// ---------- Start Screen ----------
function showStartScreen() {
  const existingOverlay = document.getElementById('start-overlay');
  if (existingOverlay) existingOverlay.remove();

  const whiteSetupScreen = document.getElementById('setup-screen');
  if (whiteSetupScreen) whiteSetupScreen.style.display = 'none';

  const startOverlay = document.createElement('div');
  startOverlay.id = 'start-overlay';
  startOverlay.style.cssText = `
    position: fixed; inset: 0; background: #0a1f0a; 
    display: flex; align-items: center; justify-content: center; z-index: 2000;
  `;

  startOverlay.innerHTML = `
    <div style="background: #2e7d32; border-radius: 20px; padding: 40px; width: min(400px, 90vw); box-shadow: 0 10px 40px rgba(0,0,0,0.6); text-align: center; font-family: 'Sarabun', sans-serif;">
      <div style="font-size: 50px; margin-bottom: 10px;">🌾</div>
      <h1 style="color: #ffffff; font-size: 28px; font-weight: 800; margin: 0 0 5px 0;">ALGO Farm</h1>
      <p style="color: #a5d6a7; font-size: 14px; margin-bottom: 30px;">ยินดีต้อนรับสู่เกมทายโรคพืชด้วยระบบ
      AI-Powered Rice Disease Detection Quiz</p>

      <div style="text-align: left; margin-bottom: 15px;">
        <label style="color: #ffffff; font-size: 14px; font-weight: 600; display: block; margin-bottom: 5px;">Google Gemini API Key</label>
        <input type="password" id="api-key-input" placeholder="AIzaSy..." autocomplete="off"
               style="width: 100%; padding: 14px; border-radius: 10px; border: 2px solid #4caf50; background: transparent; color: #ffffff; font-size: 15px; outline: none; box-sizing: border-box;" />
        
        <div style="font-size: 12px; color: #a5d6a7; margin-top: 10px; line-height: 1.6; background: rgba(0,0,0,0.15); padding: 10px; border-radius: 8px;">
          🤖 <b>ต้องใช้ API Key</b> เพื่อให้ AI ช่วยวิเคราะห์โรคพืช<br>
          🔗 ขอ API Key ได้ฟรีที่: <a href="https://aistudio.google.com/api-keys" target="_blank" style="color: #ffca28; text-decoration: none; font-weight: bold;">aistudio.google.com/api-keys</a><br>
          🛡️ <i>Key ถูกเก็บเฉพาะใน Browser Session นี้เท่านั้น ปลอดภัยแน่นอน</i>
        </div>
      </div>

      <div style="text-align: left; margin-bottom: 30px;">
        <label style="color: #ffffff; font-size: 14px; font-weight: 600; display: block; margin-bottom: 5px;">Player Name</label>
        <input type="text" id="player-name-start" placeholder="พิมพ์ชื่อของคุณ" maxlength="15"
               style="width: 100%; padding: 14px; border-radius: 10px; border: 2px solid #4caf50; background: transparent; color: #ffffff; font-size: 15px; outline: none; box-sizing: border-box;" />
      </div>

      <button id="btn-start-ai" style="width: 100%; padding: 16px; background: linear-gradient(135deg, #ffca28, #ffb300); color: #1b5e20; border: none; border-radius: 12px; font-size: 18px; font-weight: 800; cursor: pointer; margin-bottom: 12px; font-family: 'Sarabun', sans-serif; box-shadow: 0 4px 15px rgba(255, 202, 40, 0.4);">
        เริ่มเกมพร้อม AI
      </button>
      
      <button id="btn-start-no-ai" style="width: 100%; padding: 14px; background: #607d8b; color: #ffffff; border: none; border-radius: 12px; font-size: 16px; font-weight: 600; cursor: pointer; font-family: 'Sarabun', sans-serif;">
        เล่นโดยไม่ใช้ AI
      </button>
    </div>
  `;

  document.body.appendChild(startOverlay);

  // --- ปุ่มใช้ AI ---
  startOverlay.querySelector('#btn-start-ai').onclick = () => {
    const keyInput = startOverlay.querySelector('#api-key-input').value.trim();
    const nameInput = startOverlay.querySelector('#player-name-start').value.trim();

    if (!keyInput) { alert('⚠️ กรุณาใส่ API Key!'); return; }
    if (!nameInput) { alert('⚠️ กรุณาใส่ชื่อผู้เล่น!'); return; }

    apiKey = keyInput;
    localStorage.setItem('playerName', nameInput);

    const sText = document.getElementById('s-text');
    if (sText) sText.textContent = 'Gemini AI: เชื่อมต่อแล้ว ✅';

    startOverlay.remove();
    const gameWrap = document.getElementById('game-wrap');
    if (gameWrap) gameWrap.style.display = 'flex';

    startGame();
  };

  // --- ปุ่มไม่ใช้ AI ---
  startOverlay.querySelector('#btn-start-no-ai').onclick = () => {
    const nameInput = startOverlay.querySelector('#player-name-start').value.trim();

    if (!nameInput) { alert('⚠️ กรุณาใส่ชื่อผู้เล่น!'); return; }

    apiKey = '';
    USE_AI = false;
    localStorage.setItem('playerName', nameInput);

    const sText = document.getElementById('s-text');
    const sDot = document.getElementById('s-dot');
    if (sText) sText.textContent = 'โหมดไม่ใช้ AI 🎮';
    if (sDot) {
      sDot.style.background = '#78909c'; sDot.style.boxShadow = 'none'; sDot.style.animation = 'none';
    }

    startOverlay.remove();
    const gameWrap = document.getElementById('game-wrap');
    if (gameWrap) gameWrap.style.display = 'flex';

    startGame();
  };
}

// ---------- Start Game ----------
function startGame() {
  gameStarted = true;
  gameStats.started_at = new Date().toISOString();
}

// ---------- Build Grid ----------
function buildGrid() {
  const COLS = 6, ROWS = 5, TILE = 80, OX = 60, OY = 80;
  plots = [];
  totalPlots = COLS * ROWS;
  completedPlots = 0;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = OX + c * TILE, y = OY + r * TILE;
      const soil = this.add.image(x, y, 'soil').setOrigin(0).setDisplaySize(TILE - 3, TILE - 3);
      
      const diseased = Math.random() < 0.4;
      const disease = diseased ? Phaser.Math.RND.pick(DISEASES) : null;
      
      const icon = this.add.text(x + (TILE - 3) / 2, y + (TILE - 3) / 2, '🌾',
        { fontSize: '28px' }
      ).setOrigin(0.5).setInteractive();

      const plot = { soil, icon, diseased, disease, revealed: false, completed: false };
      plots.push(plot);

      icon.on('pointerover', () => { 
        if (!plot.revealed && gameStarted && !gameOver) icon.setScale(1.15); 
      });
      icon.on('pointerout', () => { icon.setScale(1); });
      icon.on('pointerdown', () => { 
        if (!gameOver && gameStarted && !plot.revealed) revealPlot.call(this, plot); 
      });
    }
  }
}

// ---------- HUD ----------
function buildHUD() {
  this.add.rectangle(0, 0, 600, 55, 0x0d2b0d).setOrigin(0);
  scoreText = this.add.text(16, 14, '🌾 Score: 0',
    { fontSize: '22px', fill: '#a8e6a3', fontStyle: 'bold' });
  
  this.add.text(300, 590, '🎮 Click on plots to discover diseases!',
    { fontSize: '13px', fill: '#a5d6a7', align: 'center' }).setOrigin(0.5);
}

// ---------- Reveal Plot ----------
function revealPlot(plot) {
  if (plot.revealed) return;
  plot.revealed = true;

  if (!plot.diseased) {
    plot.icon.setText('✅');
    gameStats.healthy_plots += 1;
    score += 5;
    scoreText.setText('🌾 Score: ' + score);
    floatText.call(this, plot.icon.x, plot.icon.y, '+5', '#69f0ae');
    plot.completed = true;
    completedPlots++;
    checkGameComplete.call(this);
  } else {
    plot.icon.setText('⚠️');
    gameStats.diseased_plots += 1;
    showDiseasePopup.call(this, plot.disease, plot);
  }
}

// ---------- Disease Popup ----------
function showDiseasePopup(disease, plot) {
  activeDisease = disease;
  questionTimeLeft = 30;
  if (questionTimerEvent) questionTimerEvent.remove();
  
  const overlay = document.getElementById('disease-overlay');
  if (overlay) overlay.style.display = 'flex';

  if (!questionTimeText) {
    questionTimeText = document.createElement('div');
    questionTimeText.style.cssText = `
      position: absolute; top: 24px; right: 24px; 
      background: rgba(255,82,82,0.9); color: white;
      padding: 8px 16px; border-radius: 20px;
      font-weight: 800; font-size: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    const popupCard = document.querySelector('.popup-card');
    if (popupCard) popupCard.appendChild(questionTimeText);
  }
  questionTimeText.textContent = `⏱ ${questionTimeLeft}s`;
  questionTimeText.style.display = 'block';
  
  questionTimerEvent = this.time.addEvent({
    delay: 1000,
    callback: () => {
      questionTimeLeft--;
      questionTimeText.textContent = `⏱ ${questionTimeLeft}s`;
      gameStats.total_question_time += 1;
      
      if (questionTimeLeft <= 0) {
        questionTimerEvent.remove();
        autoFailQuestion.call(this, disease, plot);
      }
    },
    callbackScope: this, loop: true
  });

  const dImg = document.getElementById('d-img');
  if (dImg) dImg.src = disease.imageUrl;

    const wrap = document.getElementById('d-img-wrap');
    if (wrap) wrap.style.display = 'block';

  const dEmoji = document.getElementById('d-emoji');
  if (dEmoji) dEmoji.textContent = disease.emoji;
  
  const dSeason = document.getElementById('d-season');
  if (dSeason) dSeason.textContent = '🌤 ฤดูกาล: ' + disease.season;
  
  const dSymptom = document.getElementById('d-symptom');
  if (dSymptom) dSymptom.textContent = '🔍 อาการ: ' + disease.symptom;
  
  const dAiText = document.getElementById('d-ai-text');
  if (dAiText) dAiText.textContent = '🤖 AI กำลังวิเคราะห์…';
  
  const dTip = document.getElementById('d-tip');
  if (dTip) dTip.textContent = '';

  const optBox = document.getElementById('d-options');
  if (optBox) {
    optBox.innerHTML = '';
    disease.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'opt-btn';
      btn.textContent = opt;
      btn.onclick = () => handleAnswer.call(this, i, disease, plot, btn);
      optBox.appendChild(btn);
    });
  }

  const dContinue = document.getElementById('d-continue');
  if (dContinue) dContinue.style.display = 'none';
  
  callGeminiAI(disease);
}

// ---------- Auto Fail Question ----------
function autoFailQuestion(disease, plot) {
  document.querySelectorAll('.opt-btn').forEach(b => b.disabled = true);
  const correctBtn = document.querySelectorAll('.opt-btn')[disease.answer];
  if (correctBtn) correctBtn.classList.add('correct');
  
  gameStats.questions_answered += 1;
  gameStats.wrong_answers += 1;
  
  score = Math.max(0, score - 10);
  scoreText.setText('🌾 Score: ' + score);
  plot.icon.setText('❌');
  
  const dTip = document.getElementById('d-tip');
  if (dTip) dTip.textContent = '⏰ หมดเวลา! ' + disease.tip;
  
  const dContinue = document.getElementById('d-continue');
  if (dContinue) dContinue.style.display = 'block';
  if (questionTimeText) questionTimeText.style.display = 'none';
  
  plot.completed = true;
  completedPlots++;
}

// ---------- Call Google Gemini API ----------
async function callGeminiAI(disease) {
  const textEl = document.getElementById('d-ai-text');
  const dots = document.querySelectorAll('.ai-dot');

  if (!apiKey || !USE_AI) {
    dots.forEach(d => d.style.display = 'none');
    if (textEl) textEl.textContent = '🤖 AI: [โหมดไม่ใช้ AI] พิจารณาจากอาการและฤดูกาลด้านบน';
    return;
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const promptText = `คุณเป็นผู้เชี่ยวชาญโรคพืชไทย เกษตรกรพบอาการ "${disease.symptom}" ช่วง${disease.season} วิเคราะห์ 2 ประโยคสั้นๆ ว่าน่าจะเกิดจากอะไรและควรระวังอะไร ห้ามบอกชื่อโรคตรงๆ เพราะผู้เล่นต้องทายเอง`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: { maxOutputTokens: 200 }
      }),
    });

    const data = await res.json();
    dots.forEach(d => d.style.display = 'none');

    if (data.error) {
      if (textEl) textEl.textContent = '🤖 Error: ' + data.error.message;
    } else {
      const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (textEl) textEl.textContent = '🤖 AI: ' + (aiText || 'วิเคราะห์ไม่ได้');
    }

  } catch (e) {
    dots.forEach(d => d.style.display = 'none');
    if (textEl) textEl.textContent = '🤖 AI: ไม่สามารถเชื่อมต่อได้ในขณะนี้ Try again!';
    console.error('AI API error:', e);
  }
}

// ---------- Handle Answer ----------
function handleAnswer(selectedIdx, disease, plot, clickedBtn) {
  if (questionTimerEvent) questionTimerEvent.remove();
  if (questionTimeText) questionTimeText.style.display = 'none';
  
  document.querySelectorAll('.opt-btn').forEach(b => b.disabled = true);
  const correct = selectedIdx === disease.answer;
  gameStats.questions_answered += 1;

  if (correct) {
    gameStats.correct_answers += 1;
    clickedBtn.classList.add('correct');
    const timeBonus = Math.floor(questionTimeLeft / 3);
    const points = 20 + timeBonus;
    score += points;
    floatText.call(this, 300, 300, `+${points} ถูกต้อง! 🎉`, '#69f0ae');
  } else {
    gameStats.wrong_answers += 1;
    clickedBtn.classList.add('wrong');
    const correctBtn = document.querySelectorAll('.opt-btn')[disease.answer];
    if (correctBtn) correctBtn.classList.add('correct');
    score = Math.max(0, score - 10);
    floatText.call(this, 300, 300, '-10 ผิด 😢', '#ff5252');
  }

  scoreText.setText('🌾 Score: ' + score);
  plot.icon.setText(correct ? '✅' : '❌');
  
  const dTip = document.getElementById('d-tip');
  if (dTip) dTip.textContent = disease.tip;
  
  const dContinue = document.getElementById('d-continue');
  if (dContinue) dContinue.style.display = 'block';
  
  plot.completed = true;
  completedPlots++;
}

// ---------- Close Popup ----------
window.closeDiseasePopup = function() {
  const overlay = document.getElementById('disease-overlay');
  if (overlay) overlay.style.display = 'none';
  activeDisease = null;
  
  if (game && game.scene && game.scene.scenes[0]) {
      checkGameComplete.call(game.scene.scenes[0]);
  }
}

// ---------- Check Game Complete ----------
function checkGameComplete() {
  if (completedPlots >= totalPlots) {
    endGame.call(this);
  }
}

// ---------- End Game & Local Leaderboard ----------
function endGame() {
  gameOver = true;
  if (questionTimerEvent) questionTimerEvent.remove();
  
  const playerName = localStorage.getItem('playerName') || 'Anonymous';
  
  // ✅ โหลดและบันทึกคะแนนลงในเครื่องตัวเอง (ไม่ต้องพึ่งเซิร์ฟเวอร์ localhost:8000)
  let leaderboard = JSON.parse(localStorage.getItem('algo_farm_leaderboard')) || [];
  leaderboard.push({ player: playerName, score: score });
  leaderboard.sort((a, b) => b.score - a.score);
  leaderboard = leaderboard.slice(0, 10);
  localStorage.setItem('algo_farm_leaderboard', JSON.stringify(leaderboard));
  
  showLeaderboard(leaderboard);
}

// ---------- Show Leaderboard ----------
function showLeaderboard(leaderboardData) {
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: fixed; inset: 0; background: rgba(0,0,0,0.95);
    display: flex; align-items: center; justify-content: center;
    z-index: 3000; animation: fadeIn 0.3s ease;
  `;
  
  // ✅ สร้างรายการ Top 10 จากข้อมูลในเครื่อง
  let leaderboardHTML = '';
  if (leaderboardData && leaderboardData.length > 0) {
    leaderboardHTML = leaderboardData.map((p, index) => {
      const rank = index + 1;
      const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}.`;
      return `<div style="display: flex; justify-content: space-between; padding: 8px 12px;
                    background: ${rank <= 3 ? 'rgba(255,202,40,0.2)' : 'rgba(255,255,255,0.05)'};
                    border-radius: 8px; margin-bottom: 8px;">
          <span style="font-weight: ${rank <= 3 ? '800' : '600'}; color: #fff;">${medal} ${p.player}</span>
          <span style="color: #69f0ae; font-weight: 700;">${p.score} pts</span>
        </div>`;
    }).join('');
  } else {
    leaderboardHTML = '<p style="text-align: center; color: #a5d6a7;">ยังไม่มีคะแนน</p>';
  }

  overlay.innerHTML = `
    <div style="background: linear-gradient(135deg, #1b5e20, #2e7d32);
                border-radius: 24px; padding: 48px; max-width: 600px; width: 90%;
                box-shadow: 0 24px 64px rgba(0,0,0,0.8);">
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="font-size: 72px; margin-bottom: 16px;">🏆</div>
        <h1 style="color: #fff; font-size: 36px; font-weight: 800; margin-bottom: 8px;">Game Complete!</h1>
        <p style="color: #ffeb3b; font-size: 24px; font-weight: 700;">Final Score: ${score} points</p>
      </div>
      
      <div style="background: rgba(0,0,0,0.3); border-radius: 16px; padding: 24px; margin-bottom: 24px;">
        <h2 style="color: #ffe082; font-size: 24px; font-weight: 800; text-align: center; margin-bottom: 20px;">🏆 TOP 10 LEADERBOARD</h2>
        <div id="leaderboard-list" style="font-size: 18px; line-height: 2; max-height: 250px; overflow-y: auto;">
          ${leaderboardHTML}
        </div>
      </div>
      
      <button onclick="location.reload()" 
              style="width: 100%; padding: 16px; background: linear-gradient(135deg, #ffca28, #f9a825);
                     color: #1b3b1b; border: none; border-radius: 12px; font-size: 18px;
                     font-weight: 800; cursor: pointer; font-family: 'Sarabun', sans-serif;">
        🔄 PLAY AGAIN
      </button>
    </div>
  `;
  document.body.appendChild(overlay);
}

// ---------- Float Text Effect ----------
function floatText(x, y, msg, color) {
  const t = this.add.text(x, y, msg,
    { fontSize: '22px', fill: color, fontStyle: 'bold', stroke: '#000', strokeThickness: 3 })
    .setOrigin(0.5).setDepth(100);
  this.tweens.add({ targets: t, y: y - 60, alpha: 0, duration: 1200, onComplete: () => t.destroy() });
}

function update() {}