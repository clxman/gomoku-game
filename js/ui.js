/**
 * 用户界面交互类
 * 负责DOM操作、事件绑定和界面更新
 */
class UI {
    constructor() {
        this.boardElement = document.getElementById('game-board');
        this.eventListeners = {};
        this.cellSize = 0;
        this.boardSize = 15;
    }

    /**
     * 初始化棋盘
     * @param {Board} board - 棋盘实例
     */
    initializeBoard(board) {
        if (!this.boardElement) {
            console.error('棋盘元素未找到');
            return;
        }

        this.boardSize = board.getSize();
        this.createBoardGrid();
        this.bindBoardEvents();
        this.updateGameInfo(board);

        console.log('棋盘UI初始化完成');
    }

    /**
     * 创建棋盘网格
     */
    createBoardGrid() {
        this.boardElement.innerHTML = '';

        const gridContainer = document.createElement('div');
        gridContainer.className = 'board-grid';

        // 计算格子大小 - 15×15个交叉点，14×14个格子
        const boardRect = this.boardElement.getBoundingClientRect();
        this.cellSize = boardRect.width / (this.boardSize - 1);

        // 创建15x15个可点击区域（交叉点）
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const cell = document.createElement('div');
                cell.className = 'board-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                gridContainer.appendChild(cell);
            }
        }

        this.boardElement.appendChild(gridContainer);
    }

    /**
     * 绑定棋盘事件
     */
    bindBoardEvents() {
        const cells = this.boardElement.querySelectorAll('.board-cell');
        cells.forEach(cell => {
            cell.addEventListener('click', (e) => {
                const row = parseInt(e.target.dataset.row);
                const col = parseInt(e.target.dataset.col);
                this.emit('cellClick', row, col);
            });
        });

        // 绑定控制按钮事件
        this.bindControlEvents();
    }

    /**
     * 绑定控制面板事件
     */
    bindControlEvents() {
        // 新游戏按钮
        const newGameBtn = document.getElementById('new-game');
        if (newGameBtn) {
            newGameBtn.addEventListener('click', () => {
                this.emit('newGame');
            });
        }

        // 重新开始按钮
        const restartBtn = document.getElementById('restart');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => {
                this.emit('restart');
            });
        }

        // 悔棋按钮
        const undoBtn = document.getElementById('undo');
        if (undoBtn) {
            undoBtn.addEventListener('click', () => {
                this.emit('undo');
            });
        }

        // 音效开关
        const soundToggle = document.getElementById('sound-toggle');
        if (soundToggle) {
            soundToggle.addEventListener('change', (e) => {
                this.emit('soundToggle', e.target.checked);
            });
        }

        // 提示开关
        const hintToggle = document.getElementById('hint-toggle');
        if (hintToggle) {
            hintToggle.addEventListener('change', (e) => {
                this.emit('hintToggle', e.target.checked);
            });
        }

        // 模态框按钮
        const playAgainBtn = document.getElementById('play-again');
        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', () => {
                this.emit('playAgain');
            });
        }

        const closeModalBtn = document.getElementById('close-modal');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => {
                this.emit('closeModal');
            });
        }
    }

    /**
     * 更新棋盘显示
     * @param {Board} board - 棋盘实例
     */
    updateBoard(board) {
        // 清除所有棋子
        const existingStones = this.boardElement.querySelectorAll('.stone');
        existingStones.forEach(stone => stone.remove());

        // 重新绘制所有棋子
        const grid = board.getState().grid;
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const player = grid[row][col];
                if (player) {
                    this.drawStone(row, col, player);
                }
            }
        }
    }

    /**
     * 在指定位置绘制棋子
     * @param {number} row - 行坐标
     * @param {number} col - 列坐标
     * @param {string} player - 玩家 ('black' 或 'white')
     */
    drawStone(row, col, player) {
        const stone = document.createElement('div');
        stone.className = `stone ${player}`;

        // 计算棋子位置 - 基于15×15个交叉点
        const x = col * this.cellSize;
        const y = row * this.cellSize;

        stone.style.left = `${x}px`;
        stone.style.top = `${y}px`;

        // 添加放置动画
        stone.classList.add('placed');

        this.boardElement.appendChild(stone);
    }

    /**
     * 更新游戏信息
     * @param {Board} board - 棋盘实例
     */
    updateGameInfo(board) {
        // 更新当前玩家显示
        const playerIndicator = document.querySelector('.player-indicator');
        const playerName = document.querySelector('.player-name');
        const gameStatus = document.querySelector('.game-status');

        if (playerIndicator && playerName && gameStatus) {
            const currentPlayer = board.getCurrentPlayer();

            // 更新玩家指示器
            playerIndicator.className = `player-indicator ${currentPlayer}`;
            playerName.textContent = currentPlayer === 'black' ? '黑方' : '白方';

            // 更新游戏状态
            if (board.isGameOver()) {
                const winner = board.getWinner();
                if (winner === 'draw') {
                    gameStatus.textContent = '游戏平局';
                    gameStatus.style.color = '#f39c12';
                } else {
                    const winnerName = winner === 'black' ? '黑方' : '白方';
                    gameStatus.textContent = `${winnerName}获胜`;
                    gameStatus.style.color = '#e74c3c';
                }
            } else {
                gameStatus.textContent = '游戏进行中';
                gameStatus.style.color = '#27ae60';
            }
        }

        // 更新按钮状态
        this.updateButtonStates(board);
    }

    /**
     * 更新移动历史
     * @param {Array} moveHistory - 移动历史数组
     */
    updateMoveHistory(moveHistory) {
        const historyElement = document.getElementById('move-history');
        if (!historyElement) return;

        if (moveHistory.length === 0) {
            historyElement.innerHTML = '<div class="history-empty">暂无记录</div>';
            return;
        }

        let historyHTML = '';
        moveHistory.forEach((move, index) => {
            const playerName = move.player === 'black' ? '黑方' : '白方';
            const position = `(${move.row + 1}, ${move.col + 1})`;
            historyHTML += `
                <div class="history-item ${move.player}">
                    <span>第${index + 1}步: ${playerName}</span>
                    <span>${position}</span>
                </div>
            `;
        });

        historyElement.innerHTML = historyHTML;

        // 滚动到底部
        historyElement.scrollTop = historyElement.scrollHeight;
    }

    /**
     * 显示游戏结果
     * @param {string} message - 结果消息
     */
    showGameResult(message) {
        const modal = document.getElementById('game-result-modal');
        const resultMessage = document.getElementById('result-message');

        if (modal && resultMessage) {
            resultMessage.textContent = message;
            modal.classList.add('show');
        }
    }

    /**
     * 隐藏游戏结果
     */
    hideGameResult() {
        const modal = document.getElementById('game-result-modal');
        if (modal) {
            modal.classList.remove('show');
        }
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
    emit(event, ...args) {
        if (this.eventListeners[event]) {
            this.eventListeners[event].forEach(callback => {
                callback(...args);
            });
        }
    }

    /**
     * 显示提示信息
     * @param {string} message - 提示消息
     * @param {string} type - 消息类型 ('info', 'success', 'error')
     */
    showMessage(message, type = 'info') {
        // 可以在这里实现消息提示功能
        console.log(`[${type}] ${message}`);
    }

    /**
     * 更新按钮状态
     */
    updateButtonStates(board) {
        const undoBtn = document.getElementById('undo');
        if (undoBtn) {
            undoBtn.disabled = board.getMoveHistory().length === 0 || board.isGameOver();
        }

        const restartBtn = document.getElementById('restart');
        if (restartBtn) {
            restartBtn.disabled = board.getMoveHistory().length === 0;
        }
    }

    /**
     * 销毁UI实例
     */
    destroy() {
        this.eventListeners = {};
        console.log('UI实例已销毁');
    }
}