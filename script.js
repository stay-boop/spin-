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
modeLabel.innerHTML = '<input type="checkbox" style="width:auto"> best of three<br><small> {Tick it and keep spinning: first answer to show up twice wins.}</small>';
const mode = modeLabel.firstChild;
const tally = document.createElement("p");
result.after(modeLabel, tally);

function play(id) {
    const sound = $(id);
    sound.currentTime = 0;
    sound.play().catch(() => {});
}

function drawWheel() {
    const typed = options.value.split("\n").map(t => t.trim()).filter(Boolean).slice(0, 8);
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
     span.textContent = word.slice(0, 10);
     span.style.transform = `rotate(${mid}deg) translateY(-85px) rotate(${-mid}deg)`;
     wheel.append(span);
     return `${colors[i]} ${i * size}deg ${(i + 1) * size}deg`;

    });
    wheel.style.background = `conic-gradient(${parts.join(",")})`;
}

function sliceAtPointer(deg) {
    return Math.floor(((360 - ( deg % 360)) % 360) /(360 / choices.length));
}

 function showSaved() {
    list.innerHTML = "";
    saved.history.forEach(text => {
        const item = document.createElement("li");
        item.textContent = text;
        list.append(item);
    });
    tally.textContent = Object.entries(saved.tally).map(([w, n]) => `${w}: ${n}`).join(" . ");

 }
 function startHold() {
    if (spinning || holdStart) return;
    if (!question.value.trim()) {
        result.textContent = "Type a question first.";
        return;
    }
 holdStart = Date.now();
 result.textContent = "Keep holding...";
}

function release() {
    if (!holdStart) return;
    const power = Math.min((Date.now() - holdStart) / 1500, 1);
    holdStart = 0;
    spin(power);

}

function spin(power) {
 spinning = true;
 button.disabled = options.disabled = mode.disabled = true;
 stamp.hidden = true;
 result.textContent = "Thinking..";

 const from = angle;
 const distance = 1440 + power * 1440 + Math.random() * 360;
 const duration = 3000 + power * 2000;
 const start = performance.now();
 let last = sliceAtPointer(from);

 function frame(now) {
    const t = Math.min((now - start) / duration, 1);
    angle = from + distance * (1 - Math.pow(1 - t, 3));
    wheel.style.transform = `rotate(${angle}deg)`;
    const current = sliceAtPointer(angle);
    if(current !== last) {
        last = current;
        play("tick");
        pointer.animate([{ rotate: "-25deg "}, { rotate: "0deg"}], 120);
    }
    if (t < 1) requestAnimationFrame(frame);
    else finish(choices[current]);
 }
requestAnimationFrame(frame);

}
function finish(word) {
    spinning = false;
    button.disabled = options.disabled = mode.disabled = false;
    if (mode.checked) {
        rounds.push(word);
        const wins = rounds.filter(w => w === word).length;
        if (wins < 2 && rounds.length < 3) {
            result.textContent = `Round ${rounds.length}: ${word}. spin again.`;
            return;
        }
        rounds = [];
        if (wins <2) {
            result.textContent = "Three diffrent answers. start over!";
            return;
        }
    }
    const lines = quotes[word.toLowerCase()] || [`The wheel picks ${word}.`, `${word}. Done deal~`];
    result.textContent = lines[Math.floor(Math.random() * lines.length)];
    stamp.textContent = word;
    stamp.hidden = false;
    play("stampSound");
    document.querySelector("main").animate(
        [{ translate: "-6px"}, { translate: "6px" }, { translate: "0"}], 200);

        saved.history = [`${question.value.trim()}: ${word}`, ...saved.history].slice(0, 5);
        saved.tally[word] = (saved.tally[word] || 0) + 1;
        try { localStorage.setItem("wheel", JSON.stringify(saved)); } catch{}
        showSaved();

}
button.addEventListener("pointerdown", startHold);
window.addEventListener("pointerup", release);
button.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ")startHold(); });
button.addEventListener("keyup", release);
options.addEventListener("input", drawWheel);
mode.addEventListener("change", () => rounds = []);
wheel.style.transition = "none";
drawWheel();
showSaved();

// confetti and rain

function shower(isRain) {
    for (let i = 0; i < 70; i++) {
        const piece = document.createElement("div");
        Object.assign(piece.style, {
            position: "fixed", top: "-20px", pointerEvents: "none",
            left: Math.random() * 100 + "vw",
            width: isRain ? "3px" : "10px",
            height: isRain ? "18px" : "10px",
            background: isRain ? "#7fa8f0" : colors[i % colors.length]
            
        });
        document.body.append(piece);
        piece.animate(
            [{ translate: "0 0", rotate: "0deg"}, { translate: "0 110vh", rotate: isRain ? "0deg" : "540deg" }],
            { duration: 900 + Math.random() * 1200, delay: Math.random() * 500, fill: "backwards" }
        ).onfinish = () => piece.remove();
    }
}

// save the verdict as a pic

const saveButton = document.createElement("button");
saveButton.textContent = "save my fortune";
saveButton.hidden = true;
tally.after(saveButton);

saveButton.addEventListener("click", () => {
    const card = document.createElement("canvas");
    card.width = 800;
    card.height = 500;
    const pen = card.getContext("2d");
    pen.fillstyle = "#fff3d6";
    pen.fillReact(0, 0, 800, 500);
    pen.fillStyle = "#111";
    pen.textAlign = "center";
    pen.font = "40px Combo";
    pen.fillText("The wheel has spoken", 400, 100);
    pen.fillText(question.value.trim(), 400, 360, 740);
    pen.font = "100px Combo";
    pen.fillText(stamp.textContent, 400, 300, 740);
    const link = document.createElement("a");
    link.download = "my-fortune.png";
    link.href = card.toDataURL();
    link.click();
});

// run extras after each final verdict

const oldFinish = finish;
finish = word => {
    oldFinish(word);
    if (stamp.hidden) return;
    saveButton.hidden = false;
    if (word.toLowerCase() === "yes") shower(false);
    if (word.toLowerCase() == "no") shower(true);
}

// dramatic zoom 

const oldSpin = spin;
spin = power => {
    saveButton.hidden = true;
    oldSpin(power);
    setTimeout(() => {
        document.querySelector(".booth").animate(
            [{ scale: 1 }, { scale: 1.12 }, { scale: 1}], 1400);
            $("bg").animate(
                [{ filter: "brightness(1)"}, {filter: "brightness(.35)" },{ filter: "brightness(1)"}], 1400);
    }, 1800 + power * 2000);
};

