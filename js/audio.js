/**
 * 音效管理类
 * 负责游戏音效的加载和播放
 */
class Audio {
    constructor() {
        this.sounds = {};
        this.enabled = true;
        this.loaded = false;
        this.audioContext = null;

        // 初始化音频上下文
        this.initAudioContext();

        // 预加载音效
        this.preloadSounds();
    }

    /**
     * 初始化音频上下文
     */
    initAudioContext() {
        try {
            // 创建音频上下文
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

            // 恢复音频上下文（某些浏览器需要用户交互）
            if (this.audioContext.state === 'suspended') {
                const resumeAudio = () => {
                    this.audioContext.resume();
                    document.removeEventListener('click', resumeAudio);
                };
                document.addEventListener('click', resumeAudio);
            }

            console.log('音频上下文初始化成功');
        } catch (error) {
            console.warn('音频上下文初始化失败，将使用备用方案:', error);
            this.audioContext = null;
        }
    }

    /**
     * 预加载音效
     */
    preloadSounds() {
        // 使用Web Audio API生成音效
        this.generateSounds();
        this.loaded = true;
        console.log('音效预加载完成');
    }

    /**
     * 使用Web Audio API生成音效
     */
    generateSounds() {
        // 落子音效
        this.sounds.stone = this.createStoneSound();

        // 胜利音效
        this.sounds.win = this.createWinSound();

        // 错误音效
        this.sounds.error = this.createErrorSound();
    }

    /**
     * 创建落子音效
     */
    createStoneSound() {
        if (!this.audioContext) return null;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime);

        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.2);

        return { oscillator, gainNode };
    }

    /**
     * 创建胜利音效
     */
    createWinSound() {
        if (!this.audioContext) return null;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = 'sine';

        // 胜利音效 - 上升音调
        oscillator.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C5
        oscillator.frequency.exponentialRampToValueAtTime(1046.50, this.audioContext.currentTime + 0.5); // C6

        gainNode.gain.setValueAtTime(0.5, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.8);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.8);

        return { oscillator, gainNode };
    }

    /**
     * 创建错误音效
     */
    createErrorSound() {
        if (!this.audioContext) return null;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = 'square';

        // 错误音效 - 下降音调
        oscillator.frequency.setValueAtTime(392.00, this.audioContext.currentTime); // G4
        oscillator.frequency.exponentialRampToValueAtTime(196.00, this.audioContext.currentTime + 0.3); // G3

        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);

        return { oscillator, gainNode };
    }

    /**
     * 播放落子音效
     */
    playStoneSound() {
        if (!this.enabled || !this.loaded) return;

        try {
            if (this.audioContext && this.sounds.stone) {
                // 重新生成音效（Web Audio API节点只能使用一次）
                this.sounds.stone = this.createStoneSound();
            } else {
                // 备用方案：使用HTML5 Audio
                this.playFallbackSound('stone');
            }
        } catch (error) {
            console.warn('播放落子音效失败:', error);
        }
    }

    /**
     * 播放胜利音效
     */
    playWinSound() {
        if (!this.enabled || !this.loaded) return;

        try {
            if (this.audioContext && this.sounds.win) {
                // 重新生成音效
                this.sounds.win = this.createWinSound();
            } else {
                // 备用方案
                this.playFallbackSound('win');
            }
        } catch (error) {
            console.warn('播放胜利音效失败:', error);
        }
    }

    /**
     * 播放错误音效
     */
    playErrorSound() {
        if (!this.enabled || !this.loaded) return;

        try {
            if (this.audioContext && this.sounds.error) {
                // 重新生成音效
                this.sounds.error = this.createErrorSound();
            } else {
                // 备用方案
                this.playFallbackSound('error');
            }
        } catch (error) {
            console.warn('播放错误音效失败:', error);
        }
    }

    /**
     * 备用音效方案（使用HTML5 Audio）
     */
    playFallbackSound(type) {
        try {
            // 尝试使用简单的Audio元素播放音效
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            // 设置音效参数
            switch (type) {
                case 'stone':
                    oscillator.frequency.value = 440;
                    gainNode.gain.value = 0.1;
                    break;
                case 'win':
                    oscillator.frequency.value = 880;
                    gainNode.gain.value = 0.2;
                    break;
                case 'error':
                    oscillator.frequency.value = 220;
                    gainNode.gain.value = 0.1;
                    break;
            }

            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.2);

        } catch (error) {
            // 最终备用方案：静默播放
            console.log(`播放 ${type} 音效（静默模式）`);
        }
    }

    /**
     * 启用/禁用音效
     * @param {boolean} enabled - 是否启用音效
     */
    setEnabled(enabled) {
        this.enabled = enabled;
        console.log(`音效${enabled ? '启用' : '禁用'}`);
    }

    /**
     * 检查音效是否启用
     */
    isEnabled() {
        return this.enabled;
    }

    /**
     * 检查音效是否已加载
     */
    isLoaded() {
        return this.loaded;
    }

    /**
     * 销毁音效实例
     */
    destroy() {
        if (this.audioContext) {
            this.audioContext.close();
        }
        this.sounds = {};
        console.log('音效实例已销毁');
    }
}

// 兼容性处理
if (typeof window !== 'undefined') {
    // 确保AudioContext在所有浏览器中可用
    window.AudioContext = window.AudioContext || window.webkitAudioContext;
}