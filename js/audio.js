const vid_ids = [
  "8DcdtmUJLzQ",
  "cReuQk0pJbI",
  "rLiyFaLs8PY",
  "uy63_w8gDGQ",
  "o0ndkiL5ivU",
  "bSgDauqnufI",
  "O6Si3dKB4Co",
  "z0SnviQNHxc",
  "cuUZxCQXFa8",
  "IpiN-RduTUk",
  "8jIlX94jBzo",
  "nLJV45bLlEc",
  "_C9-Yt2bI78",
  "QX_GQvxqf4M",
  "2KkMyDSrBVI",
  "9-DQyw_6KFg",
  "CMrcYUxBAxc",
  "ZN5wLvJeb7Y",
  "k2PUV3KwIgY",
  "JEVohob5Wxg",
  "YbMrRegZ3H0",
  "oGPA9k86UcE",
  "OWtpoVmry2Q",
  "7CiT-Eq1ql8",
  "4bQrqmKCREk",
  "ThWF9TzG1GU",
  "0gBx5IFLLLI",
  "h741KCQsWv4",
  "fe_RaIPp8fE",
  "tqpeQ_Gk5_w",
  "RFcTac1ZUxY",
  "TxE9EIrKbOg",
  "xSV3M3lFv58",
  "OKV0M2lEm-s",
  "-1ibgyEwgFo",
  "_Vk_tFoi9PM",
  "TOYOhGsaHA0",
  "4Xo6hGLZfCo",
  "KTHR7eoUuLY",
  "LHOiDImdRl8",
  "kjFC7RBV-N4",
  "GJEuUrTJ83k",
  "I1MIJ3b3DBQ",
  "xN-tvjnA3rA",
  "wdSrJpwJ7Ls",
  "IWbPl1D9C2Y",
  "JiwpG284QPk",
  "94hC5tTK3Es",
  "GaWsgE2mCik",
  "0nKgqxDH7e4",
  "5rj_j5ZqT00",
  "Fzt2c3IWkhQ",
  "Zw-A3Phv3zQ",
  "7mUpFmjc3eM",
  "af1r2LpI1rI",
  "k9SHS-XbFbY",
  "drQg7YjHqrs",
  "uK0JJRXGssc",
  "C9BW2UuwuVw",
  "9ZnMrrUNnJ8",
  "rjC9s-UKBTQ",
  "f3obrUOiKH0",
  "kNk-9t6tRug",
  "a-AB9R5YKZo",
  "66eiQkMLC2Q",
  "_QV12_KGpQ0",
  "IjsapjhXmvw",
  "2CdAd2eTVNY",
  "yMhv69vlSZs",
  "xFIldh3WKRU",
]

const ICON_ON =
  "M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"
const ICON_OFF =
  "M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"
const MAX_ERRORS = 10

let player
let ready = false // the youtube player can take commands
let opened = false // the visitor clicked through the black screen
let hasPlayed = false
let errors = 0
let queue = []
let volume = loadVolume()
let muted = volume === 0

function loadVolume() {
  try {
    const saved = localStorage.getItem("volume")
    const n = Number(saved)
    if (saved !== null && n >= 0 && n <= 100) return n
  } catch (e) {}
  return 100
}

function saveVolume() {
  try {
    localStorage.setItem("volume", volume)
  } catch (e) {}
}

// goes through every song once before repeating any
function nextId() {
  if (!queue.length) {
    queue = [...vid_ids]
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[queue[i], queue[j]] = [queue[j], queue[i]]
    }
  }
  return queue.pop()
}

window.onYouTubeIframeAPIReady = () => {
  player = new YT.Player("player", {
    height: "0",
    width: "0",
    videoId: nextId(),
    playerVars: { fs: 0, playsinline: 1 },
    events: {
      onReady: () => {
        ready = true
        applyVolume()
        if (opened) player.playVideo()
      },
      onStateChange: onPlayerStateChange,
      onError: onPlayerError,
    },
  })
}

function onPlayerStateChange(event) {
  if (event.data === YT.PlayerState.ENDED) {
    playNext()
  } else if (event.data === YT.PlayerState.PLAYING) {
    hasPlayed = true
    errors = 0
    updateSongTitle()
  }
}

// removed or blocked song: skip it, but don't loop forever if they all fail
function onPlayerError() {
  errors++
  if (opened && errors <= MAX_ERRORS) {
    playNext()
  } else if (!opened) {
    player.cueVideoById(nextId())
  }
}

function playNext() {
  if (ready) player.loadVideoById(nextId())
}

function updateSongTitle() {
  if (!ready || !hasPlayed) return
  const { video_id, title } = player.getVideoData() || {}
  if (!video_id || !title) return

  if (document.hidden) document.title = title

  const el = document.getElementById("songtitle")
  if (!el) return
  const link = document.createElement("a")
  link.title = "Lets all love Lain"
  link.href = "https://www.youtube.com/watch?v=" + video_id
  link.target = "_blank"
  link.textContent = title
  el.replaceChildren(link)
}

// the tab shows the song name while you're on another tab
let pageTitle = document.title
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pageTitle = document.title
    updateSongTitle()
  } else {
    document.title = pageTitle
  }
})

function applyVolume() {
  document.querySelector("#muteBtn path").setAttribute("d", muted ? ICON_OFF : ICON_ON)
  const slider = document.getElementById("volume")
  const shown = muted ? 0 : volume
  slider.value = shown
  slider.style.setProperty("--level", shown + "%")

  if (!ready) return
  player.setVolume(volume)
  if (muted) player.mute()
  else player.unMute()
}

function toggleMute() {
  muted = !muted
  if (!muted && volume === 0) {
    volume = 50
    saveVolume()
  }
  applyVolume()
}

document.getElementById("volume").addEventListener("input", (e) => {
  volume = Number(e.target.value)
  muted = volume === 0
  saveVolume()
  applyVolume()
})
document.getElementById("muteBtn").addEventListener("click", toggleMute)
document.getElementById("nextBtn").addEventListener("click", playNext)

// black "click to open" screen: browsers only allow sound after a click
const enter = document.getElementById("enter")
const behind = document.querySelectorAll("body > :not(#enter):not(script)")
behind.forEach((el) => (el.inert = true))
enter.focus()
enter.addEventListener(
  "click",
  () => {
    opened = true
    if (ready) player.playVideo()
    behind.forEach((el) => (el.inert = false))
    enter.classList.add("opened")
    setTimeout(() => enter.remove(), 900)
  },
  { once: true }
)

// if the browser still refused to play, try again on later clicks
document.addEventListener("click", () => {
  if (opened && ready && !hasPlayed) player.playVideo()
})

applyVolume()

// loaded from here so the callback above always exists before youtube calls it
const api = document.createElement("script")
api.src = "https://www.youtube.com/iframe_api"
document.head.appendChild(api)
