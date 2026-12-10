const amountButtons = [...document.querySelectorAll(".amount")];
const customAmount = document.querySelector("#customAmount");
const nicknameInput = document.querySelector("#nickname");
const chaiButton = document.querySelector("#chaiButton");
const wall = document.querySelector("#supporterWall");
const countEl = document.querySelector("#supporterCount");
const totalEl = document.querySelector("#totalAmount");
const toast = document.querySelector("#toast");
const modal = document.querySelector("#thankYou");
const thankText = document.querySelector("#thankText");
let selectedAmount = 15;
let total = 0;
let supporters = [];

amountButtons.forEach(button => button.addEventListener("click", () => {
  selectedAmount = Number(button.dataset.amount);
  customAmount.value = "";
  amountButtons.forEach(item => item.classList.toggle("active", item === button));
}));
customAmount.addEventListener("input", () => {
  amountButtons.forEach(item => item.classList.remove("active"));
});

function makeNickname(value) {
  const clean = value.trim().replace(/[^\p{L}\p{N} _-]/gu, "").slice(0, 20);
  if (!clean) return "Chai Champion";
  const words = clean.split(/\s+/);
  const first = words[0];
  const suffixes = [" Chai Champ", " Tapri Dost", " Kulhad King", " Biscuit Boss"];
  return first + suffixes[Math.floor(Math.random() * suffixes.length)];
}

function renderWall() {
  countEl.textContent = supporters.length;
  totalEl.textContent = "₹" + total;
  if (!supporters.length) {
    wall.innerHTML = '<div class="empty-wall">☕ <span>Your name could be the first doodle on this wall.</span></div>';
    return;
  }
  wall.innerHTML = supporters.map(person => `
    <article class="supporter">
      <div class="avatar">☕</div>
      <div><strong>${escapeHTML(person.name)}</strong><small>Added a pretend ₹${person.amount} chai · just now</small></div>
    </article>`).join("");
}
function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

chaiButton.addEventListener("click", () => {
  const amount = customAmount.value.trim() ? Number(customAmount.value) : selectedAmount;
  if (!Number.isInteger(amount) || amount < 1 || amount > 5000) {
    toast.textContent = "Enter a pretend amount between ₹1 and ₹5,000.";
    return;
  }
  const name = makeNickname(nicknameInput.value);
  supporters.unshift({name, amount});
  total += amount;
  renderWall();
  thankText.textContent = name + ", your pretend ₹" + amount + " chai is on the house!";
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  toast.textContent = "";
  customAmount.value = "";
  nicknameInput.value = "";
  selectedAmount = 15;
  amountButtons.forEach((item, index) => item.classList.toggle("active", index === 0));
});
function closeModal() {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}
document.querySelector("#closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });

async function loadWeather() {
  const label = document.querySelector("#weatherText");
  try {
    const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=28.4595&longitude=77.0266&current=temperature_2m,weather_code&timezone=Asia%2FKolkata");
    if (!response.ok) throw new Error("Weather unavailable");
    const data = await response.json();
    const temp = Math.round(data.current.temperature_2m);
    label.textContent = "Gurugram · " + temp + "°C · chai weather";
  } catch {
    label.textContent = "Gurugram feels like chai weather";
  }
}
loadWeather();
renderWall();

// Tiny conversation loop: tap either friend to hear another original chai-side line.
const sceneLines = {
  girl: ["Yahan ki chai best hai!", "Aaj lecture se zyada chai zaroori thi.", "Dhoop bhi mast hai aur chai bhi!"],
  boy: ["Ek aur cutting ho jaaye?", "Biscuit mere side se!", "Bas paanch minute aur baithte hain."]
};
const sceneTurns = {girl:0,boy:0};
const girlFigure = document.querySelector(".student-two");
const boyFigure = document.querySelector(".student-one");
const girlBubble = document.querySelector("#girlBubble");
const boyBubble = document.querySelector("#boyBubble");
function giveSceneLine(who){
  const lines=sceneLines[who];
  const bubble=who==="girl"?girlBubble:boyBubble;
  bubble.textContent="“"+lines[sceneTurns[who]++%lines.length]+"”";
  bubble.classList.remove("bubble-pop");
  void bubble.offsetWidth;
  bubble.classList.add("bubble-pop");
}
if(girlFigure){girlFigure.tabIndex=0;girlFigure.setAttribute("role","button");girlFigure.setAttribute("aria-label","Tap to hear the girl's chai-side line");girlFigure.addEventListener("click",()=>giveSceneLine("girl"));girlFigure.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();giveSceneLine("girl")}})}
if(boyFigure){boyFigure.tabIndex=0;boyFigure.setAttribute("role","button");boyFigure.setAttribute("aria-label","Tap to hear the boy's chai-side line");boyFigure.addEventListener("click",()=>giveSceneLine("boy"));boyFigure.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();giveSceneLine("boy")}})}
