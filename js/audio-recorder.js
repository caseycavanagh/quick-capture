// Audio recording using MediaRecorder API
class AudioRecorder {
    constructor() {
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.stream = null;
        this.startTime = null;
        this.isRecording = false;
    }

    async init() {
        try {
            // Request microphone access
            this.stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });

            // Check for supported MIME types (prefer higher quality)
            const mimeTypes = [
                'audio/webm;codecs=opus',
                'audio/webm',
                'audio/ogg;codecs=opus',
                'audio/mp4',
                'audio/wav'
            ];

            let selectedMimeType = '';
            for (const mimeType of mimeTypes) {
                if (MediaRecorder.isTypeSupported(mimeType)) {
                    selectedMimeType = mimeType;
                    break;
                }
            }

            this.mediaRecorder = new MediaRecorder(this.stream, {
                mimeType: selectedMimeType
            });

            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            return true;
        } catch (error) {
            console.error('Error initializing audio recorder:', error);
            throw error;
        }
    }

    start() {
        if (!this.mediaRecorder || this.isRecording) {
            return false;
        }

        this.audioChunks = [];
        this.startTime = Date.now();
        this.mediaRecorder.start();
        this.isRecording = true;

        return true;
    }

    async stop() {
        return new Promise((resolve, reject) => {
            if (!this.mediaRecorder || !this.isRecording) {
                reject(new Error('Not recording'));
                return;
            }

            this.mediaRecorder.onstop = () => {
                const audioBlob = new Blob(this.audioChunks, {
                    type: this.mediaRecorder.mimeType
                });

                const duration = Date.now() - this.startTime;
                this.isRecording = false;

                resolve({
                    blob: audioBlob,
                    duration: duration
                });
            };

            this.mediaRecorder.stop();
        });
    }

    getRecordingDuration() {
        if (!this.isRecording || !this.startTime) {
            return 0;
        }
        return Date.now() - this.startTime;
    }

    cleanup() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }
    }
}
