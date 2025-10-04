/**
 * 棋盘管理类
 * 负责棋盘状态管理、落子验证、胜负判定等核心逻辑
 */
class Board {
    constructor(size = 15) {
        this.size = size;
        this.grid = this.createGrid();
        this.currentPlayer = 'black'; // 'black' 或 'white'
        this.gameOver = false;
        this.winner = null;
        this.moveHistory = [];
        this.lastMove = null;
    }

    /**
     * 创建空棋盘
     */
    createGrid() {
        const grid = [];
        for (let i = 0; i < this.size; i++) {
            grid[i] = [];
            for (let j = 0; j < this.size; j++) {
                grid[i][j] = null; // null 表示空位
            }
        }
        return grid;
    }

    /**
     * 在指定位置落子
     * @param {number} row - 行坐标 (0-14)
     * @param {number} col - 列坐标 (0-14)
     * @returns {boolean} 是否成功落子
     */
    placeStone(row, col) {
        // 检查游戏是否结束
        if (this.gameOver) {
            return false;
        }

        // 检查坐标是否有效
        if (!this.isValidPosition(row, col)) {
            return false;
        }

        // 检查位置是否已被占用
        if (this.grid[row][col] !== null) {
            return false;
        }

        // 落子
        this.grid[row][col] = this.currentPlayer;
        this.lastMove = { row, col, player: this.currentPlayer };
        this.moveHistory.push(this.lastMove);

        // 检查胜负
        if (this.checkWin(row, col)) {
            this.gameOver = true;
            this.winner = this.currentPlayer;
        } else if (this.isBoardFull()) {
            this.gameOver = true;
            this.winner = 'draw'; // 平局
        } else {
            // 切换玩家
            this.currentPlayer = this.currentPlayer === 'black' ? 'white' : 'black';
        }

        return true;
    }

    /**
     * 检查坐标是否有效
     */
    isValidPosition(row, col) {
        return row >= 0 && row < this.size && col >= 0 && col < this.size;
    }

    /**
     * 检查是否获胜
     * @param {number} row - 最后落子的行
     * @param {number} col - 最后落子的列
     * @returns {boolean} 是否获胜
     */
    checkWin(row, col) {
        const player = this.grid[row][col];
        if (!player) return false;

        // 检查四个方向：水平、垂直、两个对角线
        const directions = [
            [0, 1],   // 水平
            [1, 0],   // 垂直
            [1, 1],   // 主对角线
            [1, -1]   // 副对角线
        ];

        for (const [dx, dy] of directions) {
            let count = 1; // 当前位置已经有一个棋子

            // 正向检查
            count += this.countConsecutive(row, col, dx, dy, player);
            // 反向检查
            count += this.countConsecutive(row, col, -dx, -dy, player);

            if (count >= 5) {
                return true;
            }
        }

        return false;
    }

    /**
     * 计算连续相同棋子的数量
     */
    countConsecutive(row, col, dx, dy, player) {
        let count = 0;
        let r = row + dx;
        let c = col + dy;

        while (
            this.isValidPosition(r, c) &&
            this.grid[r][c] === player
        ) {
            count++;
            r += dx;
            c += dy;
        }

        return count;
    }

    /**
     * 检查棋盘是否已满（平局）
     */
    isBoardFull() {
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                if (this.grid[i][j] === null) {
                    return false;
                }
            }
        }
        return true;
    }

    /**
     * 悔棋
     * @returns {boolean} 是否成功悔棋
     */
    undo() {
        if (this.moveHistory.length === 0 || this.gameOver) {
            return false;
        }

        // 移除最后一步
        const lastMove = this.moveHistory.pop();
        if (lastMove) {
            this.grid[lastMove.row][lastMove.col] = null;
            this.currentPlayer = lastMove.player;

            // 更新最后一步
            this.lastMove = this.moveHistory.length > 0 ?
                this.moveHistory[this.moveHistory.length - 1] : null;

            // 重置游戏状态
            this.gameOver = false;
            this.winner = null;

            return true;
        }

        return false;
    }

    /**
     * 重新开始游戏
     */
    reset() {
        this.grid = this.createGrid();
        this.currentPlayer = 'black';
        this.gameOver = false;
        this.winner = null;
        this.moveHistory = [];
        this.lastMove = null;
    }

    /**
     * 获取棋盘状态
     */
    getState() {
        return {
            grid: this.grid.map(row => [...row]), // 深拷贝
            currentPlayer: this.currentPlayer,
            gameOver: this.gameOver,
            winner: this.winner,
            moveHistory: [...this.moveHistory],
            lastMove: this.lastMove ? { ...this.lastMove } : null
        };
    }

    /**
     * 获取指定位置的棋子
     */
    getStone(row, col) {
        if (!this.isValidPosition(row, col)) {
            return null;
        }
        return this.grid[row][col];
    }

    /**
     * 获取当前玩家
     */
    getCurrentPlayer() {
        return this.currentPlayer;
    }

    /**
     * 检查游戏是否结束
     */
    isGameOver() {
        return this.gameOver;
    }

    /**
     * 获取获胜者
     */
    getWinner() {
        return this.winner;
    }

    /**
     * 获取移动历史
     */
    getMoveHistory() {
        return [...this.moveHistory];
    }

    /**
     * 获取最后一步
     */
    getLastMove() {
        return this.lastMove ? { ...this.lastMove } : null;
    }

    /**
     * 获取棋盘大小
     */
    getSize() {
        return this.size;
    }
}