/**
 * 五子棋游戏主程序
 * 负责初始化游戏和协调各个模块
 */

// 游戏全局实例
let game = null;
let ui = null;
let audio = null;

/**
 * 页面加载完成后初始化游戏
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('五子棋游戏开始初始化...');

    try {
        // 初始化各个模块
        initializeGame();

        // 绑定全局事件
        bindGlobalEvents();

        console.log('五子棋游戏初始化完成！');

        // 显示欢迎信息
        showWelcomeMessage();

    } catch (error) {
        console.error('游戏初始化失败:', error);
        showErrorMessage('游戏初始化失败，请刷新页面重试。');
    }
});

/**
 * 初始化游戏
 */
function initializeGame() {
    // 创建UI实例
    ui = new UI();

    // 创建音效实例
    audio = new Audio();

    // 创建游戏实例
    game = new Game();

    // 初始化游戏
    game.initialize(ui, audio);

    // 监听游戏事件
    bindGameEvents();

    // 开始新游戏
    game.startNewGame();
}

/**
 * 绑定游戏事件
 */
function bindGameEvents() {
    if (!game) return;

    // 游戏初始化完成
    game.on('gameInitialized', () => {
        console.log('游戏初始化事件触发');
    });

    // 棋子放置
    game.on('stonePlaced', (data) => {
        console.log(`棋子放置: 玩家 ${data.player} 在 (${data.row}, ${data.col})`);
    });

    // 游戏结束
    game.on('gameEnded', (data) => {
        console.log(`游戏结束: ${data.message}`);

        // 更新按钮状态
        ui.updateButtonStates(game.board);
    });

    // 新游戏开始
    game.on('newGameStarted', () => {
        console.log('新游戏开始');

        // 更新按钮状态
        ui.updateButtonStates(game.board);

        // 显示提示信息
        showMessage('新游戏开始！黑方先行。', 'success');
    });

    // 游戏重新开始
    game.on('gameRestarted', () => {
        console.log('游戏重新开始');

        // 更新按钮状态
        ui.updateButtonStates(game.board);

        showMessage('游戏已重新开始！', 'info');
    });

    // 悔棋
    game.on('moveUndone', () => {
        console.log('悔棋成功');

        // 更新按钮状态
        ui.updateButtonStates(game.board);

        showMessage('悔棋成功！', 'info');
    });

    // 设置更新
    game.on('settingsUpdated', (settings) => {
        console.log('游戏设置已更新:', settings);
    });
}

/**
 * 绑定全局事件
 */
function bindGlobalEvents() {
    // 窗口调整大小事件
    window.addEventListener('resize', debounce(() => {
        if (ui && game) {
            // 重新创建棋盘网格以适应新尺寸
            ui.createBoardGrid();
            ui.updateBoard(game.board);
        }
    }, 250));

    // 键盘快捷键
    document.addEventListener('keydown', handleKeyboardShortcuts);

    // 防止右键菜单
    document.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.game-board')) {
            e.preventDefault();
        }
    });

    // 页面可见性变化
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            console.log('页面隐藏');
        } else {
            console.log('页面可见');
        }
    });
}

/**
 * 处理键盘快捷键
 */
function handleKeyboardShortcuts(e) {
    if (!game) return;

    // Ctrl+Z 或 Cmd+Z: 悔棋
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        game.undoMove();
    }

    // R: 重新开始
    if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        game.restartGame();
    }

    // N: 新游戏
    if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        game.startNewGame();
    }

    // ESC: 关闭模态框
    if (e.key === 'Escape') {
        const modal = document.getElementById('game-result-modal');
        if (modal && modal.classList.contains('show')) {
            ui.hideGameResult();
        }
    }
}

/**
 * 防抖函数
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * 显示欢迎信息
 */
function showWelcomeMessage() {
    console.log(`
    🎮 五子棋游戏已启动！

    游戏规则：
    - 黑白双方轮流在棋盘上放置棋子
    - 先在横、竖、斜任意方向连成五子者获胜
    - 棋盘大小为15×15

    快捷键：
    - Ctrl+Z: 悔棋
    - R: 重新开始
    - N: 新游戏
    - ESC: 关闭弹窗

    祝您游戏愉快！ 🎯
    `);

    // 在控制台显示彩色欢迎信息
    if (console.info && typeof console.info === 'function') {
        console.info('%c🎮 五子棋游戏已启动！', 'color: #3498db; font-size: 16px; font-weight: bold;');
        console.info('%c使用鼠标点击棋盘落子，祝您游戏愉快！', 'color: #2ecc71; font-size: 14px;');
    }
}

/**
 * 显示消息（控制台）
 */
function showMessage(message, type = 'info') {
    const colors = {
        info: '#3498db',
        success: '#2ecc71',
        error: '#e74c3c',
        warning: '#f39c12'
    };

    const color = colors[type] || colors.info;

    if (console.log && typeof console.log === 'function') {
        console.log(`%c${message}`, `color: ${color}; font-weight: bold;`);
    }
}

/**
 * 显示错误消息
 */
function showErrorMessage(message) {
    showMessage(message, 'error');

    // 可以在UI上显示错误消息
    if (ui && typeof ui.showMessage === 'function') {
        ui.showMessage(message, 'error');
    }
}

/**
 * 获取游戏统计信息
 */
function getGameStats() {
    if (!game) return null;

    const board = game.board;
    const moves = board.getMoveHistory();

    return {
        totalMoves: moves.length,
        currentPlayer: board.getCurrentPlayer(),
        gameOver: board.isGameOver(),
        winner: board.getWinner(),
        boardSize: board.getSize()
    };
}

/**
 * 导出游戏状态（用于保存）
 */
function exportGameState() {
    if (!game) return null;

    const state = game.getGameState();
    return JSON.stringify(state, null, 2);
}

/**
 * 导入游戏状态
 */
function importGameState(stateString) {
    try {
        const state = JSON.parse(stateString);
        // 这里可以实现状态恢复逻辑
        console.log('游戏状态导入:', state);
        return true;
    } catch (error) {
        console.error('导入游戏状态失败:', error);
        return false;
    }
}

// 全局导出（用于调试）
if (typeof window !== 'undefined') {
    window.GomokuGame = {
        game,
        ui,
        audio,
        getGameStats,
        exportGameState,
        importGameState,
        showMessage
    };
}

// 错误处理
window.addEventListener('error', (event) => {
    console.error('全局错误:', event.error);
    showErrorMessage('发生未知错误，请刷新页面重试。');
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('未处理的Promise拒绝:', event.reason);
    showErrorMessage('发生未知错误，请刷新页面重试。');
});