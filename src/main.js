import "./main.css";
import Chat from "./chat";

import backOfficeImgSource from "./img/back_office.png";
import officeImgSource from "./img/office.png";
import frontDeskImgSource from "./img/front_desk.png";
import papersImgSource from "./img/scammed_papers.png";

// a default array of twitch channels to join
// let channels = [
//   "dissability_",
//   "TenzinNiznet",
//   "strayyzz",
//   "quin69",
//   "sennyk4",
//   "koddder",
//   "erobb221",
// ];
// let channelIds = [
//   192483302, 108586685, 194847251, 56649026, 146110596, 52797542, 96858382,
// ];
let channels = ["gregkeo"];
let channelIds = [48836434];

const backOfficeImg = new Image();
backOfficeImg.src = backOfficeImgSource;
const officeImg = new Image();
officeImg.src = officeImgSource;
const frontDeskImg = new Image();
frontDeskImg.src = frontDeskImgSource;

const papersImg = new Image();
papersImg.src = papersImgSource;

let scammedPoints = 0;

// the following few lines of code will allow you to add ?channels=channel1,channel2,channel3 to the URL in order to override the default array of channels
const query_vars = {};
const query_parts = window.location.href.replace(
  /[?&]+([^=&]+)=([^&]*)/gi,
  function (m, key, value) {
    query_vars[key] = value;
  }
);

if (query_vars.channels || query_vars.channel) {
  const temp = query_vars.channels || query_vars.channel;
  channels = temp.split(",");
}

// create our chat instance
const ChatInstance = new Chat({
  channels,
  channelIds,
  duplicateEmoteLimit: 5,
});

const canvas = document.createElement("canvas");
document.body.appendChild(canvas);
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

let lastFrame = performance.now();
// Called once per frame
function draw() {
  window.requestAnimationFrame(draw);

  // number of seconds since the last frame was drawn
  const delta = Math.min(
    1,
    Math.max(0, (performance.now() - lastFrame) / 1000)
  );
  lastFrame = performance.now();

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw the sky:
  ctx.drawImage(backOfficeImg, 0, 0, canvas.width, canvas.height);

  // Update the position of each element:
  for (let index = emoteArray.length - 1; index >= 0; index--) {
    const element = emoteArray[index];
    const speed = delta * element.velocity;

    if (!element.isOnAir) {
      element.x += delta * element.velocity;
      if (element.x > canvas.width * 0.65) {
        emoteArray.splice(index, 1);
        scammedPoints++;
      }
    } else {
      let dx = element.initialX - canvas.width;
      let dy = element.initialY - element.targetY;
      let dist = Math.hypot(dx, dy);
      if (element.isOnAir) {
        element.x += Math.abs((dx / dist) * speed);
        element.y += (dy / dist) * speed;
        if (element.y >= element.targetY) {
          emoteArray.splice(index, 1);
        }
      }
    }
  }

  // Flying emotes:
  ctx.filter = "brightness(1.3) saturate(0.4) hue-rotate(180deg)";
  for (let o = emoteArray.length - 1; o >= 0; o--) {
    const emoteGroup = emoteArray[o];
    if (!emoteGroup.isOnAir) {
      continue;
    }
    // Keep track of where we should be drawing the next emote per message
    let xOffset = 0;
    for (let i = 0; i < emoteGroup.emotes.length; i++) {
      const emote = emoteGroup.emotes[i];

      // if (emote.image) {
      //   emote.ctx.filter = "brightness(1.25) contrast(0.85) saturate(0.8)";
      //   emote.ctx.drawImage(
      //     emote.image,
      //     0,
      //     0,
      //     emote.image.width * emote.ratio * emote.sizeRatio,
      //     emote.image.height * emote.ratio * emote.sizeRatio
      //   );
      //   emote.ctx.filter = "none";
      //   emote.ctx.globalCompositeOperation = "lighten";
      //   emote.ctx.fillStyle = "rgba(200, 220, 255, 0.35)";
      //   emote.ctx.fillRect(
      //     0,
      //     0,
      //     emote.image.width * emote.ratio * emote.sizeRatio,
      //     emote.image.height * emote.ratio * emote.sizeRatio
      //   );
      //   emote.ctx.filter = "none";
      //   emote.ctx.globalCompositeOperation = "source-over";
      // }

      ctx.drawImage(emote.canvas, xOffset + emoteGroup.x, emoteGroup.y);
      xOffset = emote.canvas.width;
    }
  }

  // Draw Greg and the office:
  ctx.filter = "none";
  ctx.drawImage(officeImg, 0, 0, canvas.width, canvas.height);
  ctx.drawImage(frontDeskImg, 0, 0, canvas.width, canvas.height);

  // Emotes that show over the desk:
  for (let o = emoteArray.length - 1; o >= 0; o--) {
    const emoteGroup = emoteArray[o];
    if (emoteGroup.isOnAir) {
      continue;
    }
    // Keep track of where we should be drawing the next emote per message
    let xOffset = 0;

    for (let i = 0; i < emoteGroup.emotes.length; i++) {
      const emote = emoteGroup.emotes[i];
      ctx.drawImage(emote.canvas, xOffset + emoteGroup.x, emoteGroup.y);
      xOffset = emote.canvas.width;
    }
  }

  ctx.drawImage(papersImg, canvas.width * 0.63, canvas.height * 0.48);

  ctx.font = "100px sans-serif";
  ctx.fillStyle = "#d3d3d3ff";
  ctx.textAlign = "center";
  ctx.fillText(scammedPoints, canvas.width * 0.635, canvas.height * 0.17);
}

// add a callback function for when a new message with emotes is sent
let emoteArray = [];
const RANDOM_Y = canvas.height * 0.03;
const FLYING_CHANCE = 0.12;

ChatInstance.on("emotes", (emotes) => {
  //prevent lag caused by emote buildup when you tab out from the page for a while
  if (performance.now() - lastFrame > 1000) return;
  // TODO: Remove the concept of emote group
  emoteArray = [
    ...emoteArray,
    ...emotes.map((e) => {
      const isOnAir = Math.random() < FLYING_CHANCE;
      let y = canvas.height * 0.55 + getRandom(RANDOM_Y * -1, RANDOM_Y);
      if (isOnAir) {
        y = getRandom(canvas.height * 0.1, canvas.height * 0.4);
      }

      return {
        emotes: [e],
        initialX: -10,
        initialY: y,
        x: -10,
        y,
        velocity: getRandom(100, 260),
        spawn: Date.now(),
        isOnAir,
        targetY: isOnAir
          ? getRandom(canvas.height * 0.3, canvas.height * 0.8)
          : null,
      };
    }),
  ];
});

function getRandom(min, max) {
  return Math.random() * (max - min) + min;
}

draw();
