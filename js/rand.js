const GIFS = [
  "pic.png",
  "lain.gif",
  "lain2.gif",
  "lain3.gif",
  "lain4.gif",
  "lain5.gif",
  "lain6.gif",
  "laihhhn3.gif",
  "lain7.gif",
  "tvlain.gif",
  "stand.gif",
]
const GIF_CLASSES = {
  "pic.png": "hanginggirl animated infinite swing nodrag",
  "laihhhn3.gif": "nocontrast animated infinite nodrag",
}

let currentGif
let upcoming // { name, img }: already downloading, so a click swaps instantly

function pickGif() {
  const others = GIFS.filter((name) => name !== currentGif)
  return others[Math.floor(Math.random() * others.length)]
}

function prepareGif() {
  const name = pickGif()
  const img = new Image()
  img.src = "pics/" + name
  upcoming = { name, img }
}

function showGif(name) {
  const picture = document.getElementById("image")
  currentGif = name
  upcoming = null
  picture.onload = () => {
    if (!upcoming && !navigator.connection?.saveData) prepareGif()
  }
  picture.className = GIF_CLASSES[name] || "hanginggirl animated infinite nodrag"
  picture.src = "pics/" + name
}

let swapping = false
async function newGif() {
  if (swapping) return
  swapping = true
  if (!upcoming) prepareGif()
  const { name, img } = upcoming
  try {
    // keep the old gif up until the new one is ready
    await img.decode()
    showGif(name)
  } catch (e) {
    upcoming = null
  }
  swapping = false
}

let arts = []
let currentArt

function newArt() {
  const others = arts.filter((art) => art !== currentArt)
  if (!others.length) return
  currentArt = others[Math.floor(Math.random() * others.length)]
  document.getElementById("art").textContent = currentArt
}

async function loadArts() {
  try {
    const response = await fetch("js/arts.txt")
    if (!response.ok) return
    arts = (await response.text())
      .split("====")
      .map((art) => art.trim())
      .filter(Boolean)
    newArt()
  } catch (e) {}
}

// click, or enter/space when focused
function onPress(id, action) {
  const el = document.getElementById(id)
  el.addEventListener("click", action)
  el.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return
    e.preventDefault()
    action()
  })
}

onPress("gif", newGif)
onPress("art", newArt)

showGif(pickGif())
loadArts()
new Snowflakes({ color: "#ffffff", speed: 0.2, wind: true })
