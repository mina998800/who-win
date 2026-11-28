// Background hymn: the user-supplied recording (Hetenyat, Ibrahim Ayad), trimmed to ~3 minutes.
import hymnUrl from './hymn.mp3';

let audio: HTMLAudioElement | null = null;

export function startMusic(): boolean {
    try {
        if (!audio) {
            audio = new Audio(hymnUrl);
            audio.loop = true;
            audio.volume = 0.45;
        }
        void audio.play().catch(() => {});
        return true;
    } catch {
        return false;
    }
}

export function stopMusic() {
    if (audio) audio.pause();
}
