import "./main.css";
import Chat from "./chat";

import scammerBackgroundImgSource from "./img/scammer.png";
import papersImgSource from "./img/scammed_papers.png";

// a default array of twitch channels to join
// let channels = ["dissability_", "TenzinNiznet", "strayyzz", "quin69"];
// let channelIds = [192483302, 108586685, 194847251, 56649026];
let channels = ["gregkeo"];
let channelIds = [48836434];

const scammerImg = new Image();
scammerImg.src = scammerBackgroundImgSource;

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
  ctx.drawImage(scammerImg, 0, 0);

  for (let index = emoteArray.length - 1; index >= 0; index--) {
    const element = emoteArray[index];
    // element.position.y += delta * 2;
    // if (element.timestamp + element.lifespan < Date.now()) {
    //   emoteArray.splice(index, 1);
    //   // scene.remove(element);
    // } else {
    // console.log(element);
    // console.log(element.velocity);
    element.x += delta * element.velocity;
    if (element.x > 1200) {
      emoteArray.splice(index, 1);
      scammedPoints++;
    }
    //   if (element.children.length > 1) {
    //     element.children.forEach((child) => {
    //       const time = (Date.now() + element.timestamp) / 500;
    //       child.position.x =
    //         Math.sin(time + Math.PI * 0.5 * child.position.y) * 0.5;
    //       child.rotation.z =
    //         Math.sin(time + Math.PI * 0.5 * child.position.y + Math.PI * -0.5) *
    //           0.5 -
    //         Math.PI * 0.5;
    //     });
    //   }
    // }
  }

  for (let o = emoteArray.length - 1; o >= 0; o--) {
    const emoteGroup = emoteArray[o];

    // Keep track of where we should be drawing the next emote per message
    let xOffset = 0;

    for (let i = 0; i < emoteGroup.emotes.length; i++) {
      const emote = emoteGroup.emotes[i];
      ctx.drawImage(emote.canvas, xOffset + emoteGroup.x, emoteGroup.y);
      xOffset = emote.canvas.width;
    }

    // Delete a group after 10 seconds
    // if (emoteGroup.spawn < Date.now() - 10000) {
    //   emoteArray.splice(o, 1);
    // }
  }

  ctx.drawImage(papersImg, 1220, 510);

  ctx.font = "100px sans-serif";
  ctx.fillStyle = "#d3d3d3ff";
  ctx.textAlign = "center";
  ctx.fillText(scammedPoints, 1215, 180);
}

// add a callback function for when a new message with emotes is sent
const emoteArray = [];
ChatInstance.on("emotes", (emotes) => {
  //prevent lag caused by emote buildup when you tab out from the page for a while
  if (performance.now() - lastFrame > 1000) return;
  //   console.log(emotes);
  emoteArray.push({
    emotes,
    x: 20,
    y: canvas.height * 0.6 + Math.random() * 30,
    velocity: getRandomArbitrary(70, 220),
    // x: Math.floor(Math.random() * canvas.width),
    // y: Math.floor(Math.random() * canvas.height),
    spawn: Date.now(),
  });
});

function getRandomArbitrary(min, max) {
  return Math.random() * (max - min) + min;
}

draw();
