document.addEventListener('DOMContentLoaded', () => {
    // Camera Logic
    const video = document.getElementById('video-feed');
    const canvas = document.getElementById('canvas-capture');
    const startBtn = document.getElementById('start-camera');
    const captureBtn = document.getElementById('capture-image');
    const retakeBtn = document.getElementById('retake-image');
    const previewImg = document.getElementById('image-preview');
    const cameraInput = document.getElementById('camera-image-data');
    let stream = null;

    if (startBtn) {
        startBtn.addEventListener('click', async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: true });
                video.srcObject = stream;
                video.classList.remove('hidden');
                previewImg.classList.add('hidden');
                startBtn.classList.add('hidden');
                captureBtn.classList.remove('hidden');
            } catch (err) {
                console.error("Camera access denied:", err);
                alert("Could not access camera. Please allow permissions or use upload.");
            }
        });

        captureBtn.addEventListener('click', () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d').drawImage(video, 0, 0);

            const dataUrl = canvas.toDataURL('image/jpeg');
            previewImg.src = dataUrl;
            cameraInput.value = dataUrl;

            video.classList.add('hidden');
            previewImg.classList.remove('hidden');

            captureBtn.classList.add('hidden');
            retakeBtn.classList.remove('hidden');

            // Stop stream
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        });

        retakeBtn.addEventListener('click', () => {
            startBtn.click();
            retakeBtn.classList.add('hidden');
        });

        // Show loader on submit
        document.getElementById('design-form').addEventListener('submit', () => {
            document.getElementById('loader').classList.remove('hidden');
        });
    }

    // Voice & Booking Logic (Global functions)
    window.playVoice = async (lang) => {
        const audio = document.getElementById('voice-player');
        // Extract ID from URL
        const designId = window.location.pathname.split('/').pop();

        audio.src = `/voice_agent/${designId}/${lang}`;
        audio.classList.remove('hidden');
        audio.play();
    };

    window.bookFurniture = async (itemName) => {
        if (confirm(`Do you want our AI Agent to book '${itemName}' for you?`)) {
            try {
                const res = await fetch('/book_furniture', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ furniture_name: itemName })
                });
                const data = await res.json();
                alert(data.message);
            } catch (e) {
                console.error(e);
                alert("Booking failed");
            }
        }
    };
});
