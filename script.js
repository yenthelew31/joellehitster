const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-scan');
const backBtn = document.getElementById('back-btn');
const playBtn = document.getElementById('play-song');
const screens = document.querySelectorAll('.screen');

let html5QrCode;
let spotifyUrl = "";

function showScreen(id) {
  screens.forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// Zoek de achtercamera
async function getBackCameraId() {
  const devices = await Html5Qrcode.getCameras();
  if (devices.length === 0) throw new Error("Geen camera’s gevonden");
  const backCam = devices.find(d => /back|rear|environment/i.test(d.label));
  return backCam ? backCam.id : devices[0].id;
}

startBtn.addEventListener('click', async () => {
  showScreen('scan-screen');

  try {
    const cameraId = await getBackCameraId();
    html5QrCode = new Html5Qrcode("preview");

    await html5QrCode.start(
      cameraId,
      { fps: 10, qrbox: 250 },
      qrCodeMessage => {
        console.log("QR-code:", qrCodeMessage);

        // Check of het een Spotify-link is
        if (qrCodeMessage.includes("spotify.com/track")) {
          spotifyUrl = qrCodeMessage;
          html5QrCode.stop();
          showScreen('mystery-screen');
        } else {
          alert("Geen geldige Spotify QR-code!");
        }
      },
      errorMessage => {
        // niks doen bij mislukte scan
      }
    );
  } catch (err) {
    alert("Kan camera niet starten: " + err.message);
    showScreen('start-screen');
  }
});

stopBtn.addEventListener('click', () => {
  if (html5QrCode) html5QrCode.stop();
  showScreen('start-screen');
});

backBtn.addEventListener('click', () => {
  spotifyUrl = "";
  showScreen('start-screen');
});

playBtn.addEventListener('click', () => {
  if (spotifyUrl) {
    // Open Spotify-link in app of browser
    window.location.href = spotifyUrl;
  }
});
