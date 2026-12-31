const $ = id => document.getElementById(id);
const wheel = $("wheel"), button = $("spin"), result = $("result");
const question = $("question"), options = $("options"), list = $("history");
const stamp = $("stamp"), pointer = $("pointer");


const colors = ["#57c9a3", "#f27d6b", "#7fa8f0", "#f5c04a", "#c99be8", "#ff9f5a", "#8fd16a", "#f28ab2"];
const quotes = {
    yes: ["Go before you overthink it.", "Yes. No take backs !"],
    no: ["No , put it down.", "The wheel saw that and said noo."],
    maybe: ["Maybe. Ask again after snacks~", " Even the wheel is confused gng (>_<)."]
};

let choices = [], angle = 0, holdStart = 0, spinning = false, rounds = [];
let saved = { history: [], tally: {} };
try { saved= JSON.parse(localStorage.getItem("wheel")) || saved; } catch {}

const modeLabel = document.createElement("label");
modeLabel.innerHTML = '<input type="checkbox" style="width:auto"> best of three';
const mode = modeLabel.firstChild;
const tally = document.createElement("p");
result.after(modeLabel, tally);

function play(id) {
    const sound = $(id);
    sound.currentTime = 0;
    sound.play().catch(() => {});
}

function drawWheel() {
    const typed = options.ariaValueMax.split("\n").map(t => t.trim()).filter(Boolean).slice(0, 8);
    if (typed.length < 2) return;
    choices = typed;
    rounds = [];
    angle = 0;
    wheel.style.transform = "rotate(0deg)";
    wheel.innerHTML = "";
    const size = 360 / choices.length;
    const parts = choices.map((word, i) => { 
     const mid = ( i + 0.5) * size;
     const span = document.createElement("span");
     span.textContent = word.slice
     span.style.transform = `rotate(${mid}deg) translateY(-85px) rotate(${-mid}deg)`;
     wheel.append(span);
     return `${colors[i]} ${i * size}deg ${(i + 1) * size}deg`;

    });
    wheel.style.background = `conic-gradient(${parts.join(",")})`;
}

