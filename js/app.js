// Main application logic
class QuickCaptureApp {
    constructor() {
        this.recorder = new AudioRecorder();
        this.storage = new RecordingStorage();
        this.isInitialized = false;
        this.currentAudio = null;
        this.timerInterval = null;

        // DOM elements
        this.captureArea = document.getElementById('captureArea');
        this.timer = document.getElementById('timer');
        this.drawer = document.getElementById('drawer');
        this.recordingsList = document.getElementById('recordingsList');
        this.audioPlayer = document.createElement('audio');
        this.audioPlayer.id = 'audioPlayer';
        document.body.appendChild(this.audioPlayer);
    }

    async init() {
        try {
            await this.storage.init();
            await this.recorder.init();
            this.setupEventListeners();
            await this.loadRecordings();
            this.isInitialized = true;
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.showError('Please grant microphone access to use this app.');
        }
    }

    setupEventListeners() {
        // Press and hold to record
        this.captureArea.addEventListener('mousedown', (e) => this.startRecording(e));
        this.captureArea.addEventListener('mouseup', () => this.stopRecording());
        this.captureArea.addEventListener('mouseleave', () => this.stopRecording());

        // Touch events for mobile
        this.captureArea.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.startRecording(e);
        }, { passive: false });

        this.captureArea.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.stopRecording();
        }, { passive: false });

        this.captureArea.addEventListener('touchcancel', (e) => {
            e.preventDefault();
            this.stopRecording();
        }, { passive: false });

        // Drawer toggle
        const drawerHandle = document.querySelector('.drawer-handle');
        drawerHandle.addEventListener('click', () => this.toggleDrawer());
    }

    startRecording(event) {
        if (!this.isInitialized || this.recorder.isRecording) {
            return;
        }

        this.recorder.start();
        this.captureArea.classList.add('recording');

        // Start timer
        this.timerInterval = setInterval(() => {
            this.updateTimer();
        }, 100);

        // Haptic feedback (if supported)
        if (navigator.vibrate) {
            navigator.vibrate(10);
        }
    }

    async stopRecording() {
        if (!this.recorder.isRecording) {
            return;
        }

        clearInterval(this.timerInterval);
        this.captureArea.classList.remove('recording');
        this.timer.textContent = '0:00';

        try {
            const { blob, duration } = await this.recorder.stop();

            // Only save if recording is longer than 0.5 seconds
            if (duration > 500) {
                await this.storage.saveRecording(blob, duration);
                await this.loadRecordings();

                // Haptic feedback on save
                if (navigator.vibrate) {
                    navigator.vibrate([10, 50, 10]);
                }
            }
        } catch (error) {
            console.error('Error stopping recording:', error);
        }
    }

    updateTimer() {
        const duration = this.recorder.getRecordingDuration();
        const seconds = Math.floor(duration / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        this.timer.textContent = `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    async loadRecordings() {
        const recordings = await this.storage.getAllRecordings();

        if (recordings.length === 0) {
            this.recordingsList.innerHTML = `
                <div class="empty-state">
                    <p>No recordings yet.<br>Press and hold anywhere to start recording.</p>
                </div>
            `;
            return;
        }

        this.recordingsList.innerHTML = recordings.map(recording =>
            this.createRecordingItem(recording)
        ).join('');

        // Add event listeners to recording items
        this.recordingsList.querySelectorAll('.recording-item-icon, .recording-item-info').forEach(element => {
            const id = parseInt(element.closest('.recording-item').dataset.id);
            element.addEventListener('click', () => this.playRecording(id));
        });

        this.recordingsList.querySelectorAll('.recording-item-action.delete').forEach(button => {
            const id = parseInt(button.closest('.recording-item').dataset.id);
            button.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteRecording(id);
            });
        });

        this.recordingsList.querySelectorAll('.recording-item-action.download').forEach(button => {
            const id = parseInt(button.closest('.recording-item').dataset.id);
            button.addEventListener('click', (e) => {
                e.stopPropagation();
                this.downloadRecording(id);
            });
        });
    }

    createRecordingItem(recording) {
        const date = new Date(recording.timestamp);
        const dateStr = this.formatDate(date);
        const durationStr = this.formatDuration(recording.duration);

        return `
            <div class="recording-item" data-id="${recording.id}">
                <div class="recording-item-icon"></div>
                <div class="recording-item-info">
                    <div class="recording-item-title">${dateStr}</div>
                    <div class="recording-item-meta">${durationStr}</div>
                </div>
                <div class="recording-item-actions">
                    <button class="recording-item-action download">Save</button>
                    <button class="recording-item-action delete">Delete</button>
                </div>
            </div>
        `;
    }

    async playRecording(id) {
        const recording = await this.storage.getRecording(id);
        if (!recording) return;

        const url = URL.createObjectURL(recording.blob);
        this.audioPlayer.src = url;
        this.audioPlayer.play();

        this.audioPlayer.onended = () => {
            URL.revokeObjectURL(url);
        };
    }

    async deleteRecording(id) {
        if (confirm('Delete this recording?')) {
            await this.storage.deleteRecording(id);
            await this.loadRecordings();
        }
    }

    async downloadRecording(id) {
        const recording = await this.storage.getRecording(id);
        if (!recording) return;

        const url = URL.createObjectURL(recording.blob);
        const a = document.createElement('a');
        a.href = url;

        const date = new Date(recording.timestamp);
        const filename = `recording-${date.getFullYear()}${(date.getMonth()+1).toString().padStart(2,'0')}${date.getDate().toString().padStart(2,'0')}-${date.getHours().toString().padStart(2,'0')}${date.getMinutes().toString().padStart(2,'0')}${date.getSeconds().toString().padStart(2,'0')}.webm`;

        a.download = filename;
        a.click();

        URL.revokeObjectURL(url);
    }

    toggleDrawer() {
        this.drawer.classList.toggle('open');
    }

    formatDate(date) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const recordingDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

        let dateStr;
        if (recordingDate.getTime() === today.getTime()) {
            dateStr = 'Today';
        } else if (recordingDate.getTime() === today.getTime() - 86400000) {
            dateStr = 'Yesterday';
        } else {
            dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }

        const timeStr = date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });

        return `${dateStr} at ${timeStr}`;
    }

    formatDuration(ms) {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        if (minutes > 0) {
            return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
        }
        return `0:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    showError(message) {
        alert(message);
    }
}

// Register service worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('ServiceWorker registered:', registration.scope);
            })
            .catch(error => {
                console.log('ServiceWorker registration failed:', error);
            });
    });
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new QuickCaptureApp();
    app.init();
});
