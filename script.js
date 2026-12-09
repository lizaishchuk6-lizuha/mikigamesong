// GUESS THE SONG — demo quiz
// Keep the authorized MP3 files in the repository root, next to index.html.
const tracks = [
  {artist:"Ozzy Osbourne", title:"No More Tears", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/01.mp3", aliases:["no more tears"]},
  {artist:"Guns N' Roses", title:"Sweet Child O' Mine", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/02.mp3", aliases:["sweet child of mine","sweet child o mine"]},
  {artist:"AC/DC", title:"Thunderstruck", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/03.mp3", aliases:["thunderstruck"]},
  {artist:"Queen", title:"Bohemian Rhapsody", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/04.mp3", aliases:["bohemian rhapsody"]},
  {artist:"Maneskin", title:"Beggin'", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/05.mp3", aliases:["beggin","beggin'","måneskin"]},
  {artist:"Evanescence", title:"Bring Me To Life", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/06.mp3", aliases:["bring me to life"]},
  {artist:"Deftones", title:"Change (In the House of Flies)", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/07.mp3", aliases:["change","change in the house of flies"]},
  {artist:"Плач Єремії", title:"Вона", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/08.mp3", aliases:["плач єрмії","vona","она"]},
  {artist:"Britney Spears", title:"...Baby One More Time", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/09.mp3", aliases:["baby one more time","...baby one more time"]},
  {artist:"The Animals", title:"House of the Rising Sun", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/10.mp3", aliases:["house of the rising sun"]},
  {artist:"The Elliens", title:"Crawling Whispers", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/11.mp3", aliases:["crawling whispers","the elliens"]},
  {artist:"Michael Jackson", title:"Billie Jean", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/12.mp3", aliases:["billie jean"]},
  {artist:"Slash", title:"Anastasia", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/13.mp3", aliases:["anastasia"]},
  {artist:"Radiohead", title:"Creep", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/14.mp3", aliases:["creep"]},
  {artist:"The Elliens", title:"Твоя Дівчина ПЗ", file:"https://lizaishchuk6-lizuha.github.io/mikigamesong/15.mp3", aliases:["твоя дівчина пз","твоя девушка пз"]}
];

const pointsBySeconds = {1:100, 2:75, 5:50, 10:25};
const durations = [1,2,5,10];
let index = 0, score = 0, attempts = 0, maxSecondsUsed = 1, unlocked = 1;
let correctCount = 0, wrongCount = 0, answered = false, currentAudio = null, stopAtHandler = null;
const results = [];

const $ = id => document.getElementById(id);
const startScreen = $("startScreen"), gameScreen = $("gameScreen"), resultScreen = $("resultScreen");
const audio = $("audioPlayer");
const clipButtons = [...document.querySelectorAll(".clip-btn")];

function normalize(value){
  return value.toLocaleLowerCase("uk-UA")
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[’‘`´]/g,"'")
    .replace(/[^a-zа-яіїєґ0-9]+/gi," ")
    .trim().replace(/\s+/g," ");
}
function acceptedAnswer(input, track){
  const typed = normalize(input);
  if(!typed) return false;
  const artistNames = [track.artist, ...(track.artist==="Maneskin"?["Måneskin","Maneskin"]:[]),
    ...(track.artist==="Плач Єремії"?["Плач Єрмії"]:[])].map(normalize);
  const titleNames = [track.title, ...(track.aliases||[])].map(normalize);
  // Require both the artist and title, in either order, to avoid awarding a title-only guess.
  const hasArtist = artistNames.some(name => name && typed.includes(name));
  const hasTitle = titleNames.some(name => name && typed.includes(name));
  return hasArtist && hasTitle;
}
function showScreen(screen){
  [startScreen,gameScreen,resultScreen].forEach(s=>s.classList.add("hidden"));
  screen.classList.remove("hidden");
}
function setFeedback(message,type="neutral"){
  const el=$("feedback"); el.textContent=message; el.className="feedback "+type;
}
function updateScore(){ $("scoreNow").textContent=score; }
function updateProgress(){
  const pct=Math.round(((index+1)/tracks.length)*100);
  $("questionCounter").textContent=`ПИТАННЯ ${String(index+1).padStart(2,"0")} / ${tracks.length}`;
  $("progressPercent").textContent=pct+"%";
  $("progressBar").style.width=pct+"%";
  $("trackNumber").textContent=`TRACK ${String(index+1).padStart(2,"0")}`;
}
function updateAttempts(){
  $("attemptsText").textContent=`СПРОБИ: ${attempts} / 3`;
}
function setClipButtons(){
  clipButtons.forEach(btn=>{
    const sec=Number(btn.dataset.seconds);
    btn.disabled=sec>unlocked || answered;
    btn.classList.toggle("active",sec===maxSecondsUsed);
  });
}
function loadTrack(){
  const track=tracks[index];
  attempts=0; maxSecondsUsed=1; unlocked=1; answered=false;
  audio.pause();
  audio.removeAttribute("src");
  audio.src = new URL(track.file, document.baseURI).href;
  audio.preload = "auto";
  audio.load();
  $("nextBtn").classList.add("hidden");
  $("nextBtn").textContent="НАСТУПНА ПІСНЯ ↗";
  $("answerInput").value="";
  $("answerInput").disabled=false;
  $("checkBtn").disabled=false;
  $("clipLabel").textContent="1 SECOND";
  $("audioStatus").textContent="READY TO PLAY";
  $("hintText").textContent="ВВЕДИ НАЗВУ ТА ВИКОНАВЦЯ";
  $("visualizer").classList.remove("playing");
  updateProgress(); updateAttempts(); setClipButtons(); updateScore();
  setFeedback("Спочатку послухай 1 секунду, а потім вводь відповідь.");
}
function playClip(seconds){
  if(answered) return;
  const track=tracks[index];
  if(seconds>unlocked) return;
  const expectedSrc = new URL(track.file, document.baseURI).href;
  if(audio.src !== expectedSrc){
    audio.src = expectedSrc;
    audio.load();
  }
  audio.pause();
  if(stopAtHandler){
    audio.removeEventListener("timeupdate", stopAtHandler);
    stopAtHandler = null;
  }
  try{audio.currentTime=0;}catch(e){}
  maxSecondsUsed=Math.max(maxSecondsUsed,seconds);
  // Unlock the next longer fragment after the current one is selected.
  if(seconds===unlocked){
    const next=durations.find(d=>d>unlocked);
    if(next) unlocked=next;
  }
  $("clipLabel").textContent=seconds+" "+(seconds===1?"SECOND":"SECONDS");
  $("audioStatus").textContent="PLAYING";
  $("visualizer").classList.add("playing");
  setClipButtons();
  stopAtHandler=()=>{
    if(audio.currentTime>=seconds){
      audio.pause();
      $("audioStatus").textContent="FRAGMENT FINISHED";
      $("visualizer").classList.remove("playing");
      audio.removeEventListener("timeupdate",stopAtHandler);
      stopAtHandler=null;
    }
  };
  audio.addEventListener("timeupdate",stopAtHandler);
  audio.play().catch((error)=>{
    $("visualizer").classList.remove("playing");
    if(error && error.name==="NotAllowedError"){
      $("audioStatus").textContent="TAP PLAY AGAIN";
      setFeedback("Браузер заблокував відтворення. Натисни кнопку фрагмента ще раз.", "bad");
    }else{
      $("audioStatus").textContent="AUDIO ERROR";
      setFeedback("Не вдалося відтворити аудіо. Спробуй ще раз або перейди до наступного фрагмента.", "bad");
    }
  });
}
audio.addEventListener("ended",()=>{$("audioStatus").textContent="FRAGMENT FINISHED";$("visualizer").classList.remove("playing")});
audio.addEventListener("error",()=>{$("audioStatus").textContent="AUDIO ERROR";$("visualizer").classList.remove("playing");setFeedback("Помилка завантаження аудіо. Натисни фрагмент ще раз.", "bad")});
function unlockNext(){
  const next=durations.find(d=>d>unlocked);
  if(next){unlocked=next;setClipButtons();}
}
function finishQuestion(isCorrect){
  const track = tracks[index];
  answered = true;

  // Stop playback and lock the current question.
  try { audio.pause(); } catch (e) {}
  $("visualizer").classList.remove("playing");
  $("answerInput").disabled = true;
  $("checkBtn").disabled = true;
  clipButtons.forEach(button => { button.disabled = true; });

  let message;
  let kind;
  if (isCorrect) {
    const earned = pointsBySeconds[maxSecondsUsed] || 0;
    score += earned;
    correctCount += 1;
    results.push({track: track, correct: true, earned: earned});
    message = "ПРАВИЛЬНО! +" + earned + " БАЛІВ 🧡";
    kind = "good";
    $("hintText").textContent = "ВІДПОВІДЬ ЗАРАХОВАНО";
  } else {
    wrongCount += 1;
    results.push({track: track, correct: false, earned: 0});
    message = "ТРИ СПРОБИ ВИКОРИСТАНО. ПРАВИЛЬНА ВІДПОВІДЬ: " + track.title + " — " + track.artist + ".";
    kind = "bad";
    $("hintText").textContent = "ПРАВИЛЬНУ ВІДПОВІДЬ ВІДКРИТО";
  }

  // Update visible result without relying on nested/dynamic button creation.
  const feedback = $("feedback");
  feedback.textContent = message;
  feedback.className = "feedback " + kind;
  $("scoreNow").textContent = String(score);

  const nextBtn = $("nextBtn");
  nextBtn.textContent = (index === tracks.length - 1)
    ? "ПОКАЗАТИ РЕЗУЛЬТАТ ↗"
    : "НАСТУПНА ПІСНЯ ↗";
  nextBtn.disabled = false;
  nextBtn.classList.remove("hidden");
  nextBtn.style.display = "block";
}

function checkAnswer(){
  if (answered) return;
  const input = $("answerInput").value.trim();
  if (!input) {
    setFeedback("СПОЧАТКУ ВВЕДИ НАЗВУ ПІСНІ ТА ВИКОНАВЦЯ.", "bad");
    return;
  }

  attempts += 1;
  updateAttempts();

  try {
    const correct = acceptedAnswer(input, tracks[index]);
    if (correct) {
      finishQuestion(true);
      return;
    }
    if (attempts >= 3) {
      finishQuestion(false);
      return;
    }
    setFeedback("НЕ ЗОВСІМ! СПРОБУЙ ЩЕ РАЗ. ЗАЛИШИЛОСЯ СПРОБ: " + (3 - attempts) + ".", "bad");
    $("answerInput").focus();
  } catch (error) {
    console.error("Answer check failed:", error);
    $("feedback").textContent = "ПОМИЛКА ПЕРЕВІРКИ. СПРОБУЙ ОНОВИТИ СТОРІНКУ.";
    $("feedback").className = "feedback bad";
  }
}

function showResults(){
  showScreen(resultScreen);
  $("finalScore").textContent=score;
  $("correctCount").textContent=`${correctCount}/${tracks.length}`;
  $("wrongCount").textContent=wrongCount;
  $("accuracy").textContent=Math.round(correctCount/tracks.length*100)+"%";
  const list=$("reviewList"); list.innerHTML="";
  results.forEach((r,i)=>{
    const li=document.createElement("li");
    const name=document.createElement("span"); name.className="track-name";
    name.textContent=`${r.track.artist} — ${r.track.title}`;
    const status=document.createElement("span"); status.className="track-result "+(r.correct?"correct":"");
    status.textContent=r.correct?`+${r.earned} БАЛІВ`:"НЕ ВГАДАНО";
    li.append(name,status); list.appendChild(li);
  });
}
function startGame(){
  index=0;score=0;correctCount=0;wrongCount=0;results.length=0;
  showScreen(gameScreen);loadTrack();
}
$("startBtn").addEventListener("click",startGame);
$("restartBtn").addEventListener("click",startGame);
$("checkBtn").type="button";
$("checkBtn").onclick=()=>{
  try {
    checkAnswer();
  } catch(error) {
    console.error("Quiz answer error:",error);
    setFeedback("СТАЛАСЯ ПОМИЛКА ПІД ЧАС ПЕРЕВІРКИ. ОНОВИ СТОРІНКУ Й СПРОБУЙ ЩЕ РАЗ.","bad");
  }
};
$("answerInput").addEventListener("keydown",e=>{if(e.key==="Enter")checkAnswer()});
clipButtons.forEach(btn=>btn.addEventListener("click",()=>playClip(Number(btn.dataset.seconds))));

$("nextBtn").addEventListener("click",()=>{
  $("nextBtn").classList.add("hidden");
  index++;
  if(index>=tracks.length) showResults();
  else loadTrack();
});
