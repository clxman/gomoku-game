/**
 * 游戏流程控制类
 * 负责游戏的整体流程控制、事件分发和状态管理
 */
class Game {
    constructor() {
        this.board = new Board();
        this.ui = null;
        this.audio = null;
        this.settings = {
            soundEnabled: true,
            hintsEnabled: false
        };
        this.isInitialized = false;
        this.eventListeners = {};
    }

    /**
     * 初始化游戏
     * @param {UI} ui - 用户界面实例
     * @param {Audio} audio - 音效实例
     */
    initialize(ui, audio) {
        this.ui = ui;
        this.audio = audio;
        this.isInitialized = true;

        // 初始化棋盘UI
        this.ui.initializeBoard(this.board);

        // 绑定事件
        this.bindEvents();

        // 触发初始化完成事件
        this.emit('gameInitialized');

        console.log('五子棋游戏初始化完成');
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        if (!this.isInitialized) return;

        // 棋盘点击事件
        this.ui.on('cellClick', (row, col) => {
            this.handleCellClick(row, col);
        });

        // 控制按钮事件
        this.ui.on('newGame', () => {
            this.startNewGame();
        });

        this.ui.on('restart', () => {
            this.restartGame();
        });

        this.ui.on('undo', () => {
            this.undoMove();
        });

        // 设置变更事件
        this.ui.on('soundToggle', (enabled) => {
            this.settings.soundEnabled = enabled;
        });

        this.ui.on('hintToggle', (enabled) => {
            this.settings.hintsEnabled = enabled;
        });

        // 模态框事件
        this.ui.on('playAgain', () => {
            this.startNewGame();
        });

        this.ui.on('closeModal', () => {
            // 模态框关闭，无需额外操作
        });
    }

    /**
     * 处理棋盘格子点击
     */
    handleCellClick(row, col) {
        if (!this.isInitialized || this.board.isGameOver()) {
            return;
        }

        // 尝试落子
        const success = this.board.placeStone(row, col);

        if (success) {
            // 播放落子音效
            if (this.settings.soundEnabled && this.audio) {
                this.audio.playStoneSound();
            }

            // 更新UI
            this.ui.updateBoard(this.board);
            this.ui.updateGameInfo(this.board);
            this.ui.updateMoveHistory(this.board.getMoveHistory());

            // 触发落子事件
            this.emit('stonePlaced', { row, col, player: this.board.getCurrentPlayer() });

            // 检查游戏是否结束
            if (this.board.isGameOver()) {
                this.handleGameEnd();
            }
        }
    }

    /**
     * 处理游戏结束
     */
    handleGameEnd() {
        const winner = this.board.getWinner();
        let message = '';

        if (winner === 'draw') {
            message = '游戏平局！棋盘已满。';
        } else {
            const winnerName = winner === 'black' ? '黑方' : '白方';
            message = `${winnerName}获胜！`;

            // 播放胜利音效
            if (this.settings.soundEnabled && this.audio) {
                this.audio.playWinSound();
            }
        }

        // 显示结果模态框
        this.ui.showGameResult(message);

        // 触发游戏结束事件
        this.emit('gameEnded', { winner, message });
    }

    /**
     * 开始新游戏
     */
    startNewGame() {
        this.board.reset();
        this.ui.updateBoard(this.board);
        this.ui.updateGameInfo(this.board);
        this.ui.updateMoveHistory([]);
        this.ui.hideGameResult();

        // 触发新游戏事件
        this.emit('newGameStarted');

        console.log('新游戏开始');
    }

    /**
     * 重新开始当前游戏
     */
    restartGame() {
        this.board.reset();
        this.ui.updateBoard(this.board);
        this.ui.updateGameInfo(this.board);
        this.ui.updateMoveHistory([]);
        this.ui.hideGameResult();

        // 触发重新开始事件
        this.emit('gameRestarted');

        console.log('游戏重新开始');
    }

    /**
     * 悔棋
     */
    undoMove() {
        const success = this.board.undo();

        if (success) {
            // 更新UI
            this.ui.updateBoard(this.board);
            this.ui.updateGameInfo(this.board);
            this.ui.updateMoveHistory(this.board.getMoveHistory());

            // 触发悔棋事件
            this.emit('moveUndone');

            console.log('悔棋成功');
        } else {
            console.log('无法悔棋');
        }
    }

    /**
     * 获取游戏状态
     */
    getGameState() {
        return {
            board: this.board.getState(),
            settings: { ...this.settings },
            isInitialized: this.isInitialized
        };
    }

    /**
     * 事件监听器注册
     */
    on(event, callback) {
        if (!this.eventListeners[event]) {
            this.eventListeners[event] = [];
        }
        this.eventListeners[event].push(callback);
    }

    /**
     * 事件触发
     */
    emit(event, data) {
        if (this.eventListeners[event]) {
            this.eventListeners[event].forEach(callback => {
                callback(data);
            });
        }
    }

    /**
     * 获取当前游戏设置
     */
    getSettings() {
        return { ...this.settings };
    }

    /**
     * 更新游戏设置
     */
    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };

        // 触发设置更新事件
        this.emit('settingsUpdated', this.settings);
    }

    /**
     * 销毁游戏实例
     */
    destroy() {
        this.eventListeners = {};
        this.isInitialized = false;
        console.log('游戏实例已销毁');
    }
}