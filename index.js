const express = require('express');
const http = require('http');
const socketIO = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

// 静态文件服务
app.use(express.static('public'));

// 房间存储
const rooms = {};

// 词语库
const wordList = [
    '苹果', '香蕉', '橙子', '草莓', '葡萄',
    '猫', '狗', '老虎', '狮子', '大象',
    '足球', '篮球', '乒乓球', '羽毛球', '排球',
    '电脑', '手机', '平板', '电视', '冰箱',
    '红色', '蓝色', '绿色', '黄色', '紫色',
    '音乐', '电影', '游戏', '运动', '旅行',
    '学校', '医院', '银行', '超市', '餐厅',
    '太阳', '月亮', '星星', '云', '雨',
    '飞机', '火车', '汽车', '自行车', '船',
    '书', '笔', '纸', '橡皮', '尺子'
];

// 生成6位数字房间号
function generateRoomCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// 随机获取词语
function getRandomWord() {
    return wordList[Math.floor(Math.random() * wordList.length)];
}

// 处理Socket连接
io.on('connection', (socket) => {
    console.log('新用户连接:', socket.id);
    
    // 创建房间
    socket.on('createRoom', (data) => {
        const roomCode = generateRoomCode();
        const playerCount = data.playerCount;
        
        rooms[roomCode] = {
            players: [],
            maxPlayers: playerCount,
            words: {},
            currentPlayerIndex: 0,
            gameStarted: false
        };
        
        // 将创建者加入房间
        const playerName = `玩家${rooms[roomCode].players.length + 1}`;
        socket.join(roomCode);
        socket.roomCode = roomCode;
        socket.playerName = playerName;
        
        rooms[roomCode].players.push({
            id: socket.id,
            name: playerName,
            isCurrent: false
        });
        
        console.log(`房间 ${roomCode} 创建成功，最大玩家数: ${playerCount}`);
        socket.emit('roomCreated', { roomCode });
    });
    
    // 加入房间
    socket.on('joinRoom', (data) => {
        const roomCode = data.roomCode;
        
        if (rooms[roomCode]) {
            if (rooms[roomCode].players.length < rooms[roomCode].maxPlayers) {
                const playerName = `玩家${rooms[roomCode].players.length + 1}`;
                socket.join(roomCode);
                socket.roomCode = roomCode;
                socket.playerName = playerName;
                
                rooms[roomCode].players.push({
                    id: socket.id,
                    name: playerName,
                    isCurrent: false
                });
                
                console.log(`${playerName} 加入房间 ${roomCode}`);
                
                // 检查是否所有玩家都已加入
                if (rooms[roomCode].players.length === rooms[roomCode].maxPlayers) {
                    startGame(roomCode);
                } else {
                    // 通知房间内其他玩家
                    io.to(roomCode).emit('updatePlayers', {
                        players: rooms[roomCode].players
                    });
                    
                    // 通知新加入的玩家
                    socket.emit('enterGameRoom', {
                        roomCode,
                        players: rooms[roomCode].players,
                        words: [],
                        status: `等待其他玩家加入，当前人数: ${rooms[roomCode].players.length}/${rooms[roomCode].maxPlayers}`
                    });
                }
            } else {
                socket.emit('joinFailed', { message: '房间已满' });
            }
        } else {
            socket.emit('joinFailed', { message: '房间不存在' });
        }
    });
    
    // 提交猜测
    socket.on('submitGuess', (data) => {
        const roomCode = socket.roomCode;
        const room = rooms[roomCode];
        
        if (room && room.gameStarted) {
            const currentPlayer = room.players[room.currentPlayerIndex];
            
            if (currentPlayer.id === socket.id) {
                const correctWord = room.words[socket.id];
                
                if (data.guess === correctWord) {
                    // 猜测正确，游戏结束
                    io.to(roomCode).emit('gameOver', {
                        winner: socket.playerName
                    });
                    
                    // 清理房间
                    delete rooms[roomCode];
                } else {
                    // 猜测错误，轮到下一个玩家
                    room.currentPlayerIndex = (room.currentPlayerIndex + 1) % room.players.length;
                    updateGameState(roomCode);
                }
            }
        }
    });
    
    // 断开连接
    socket.on('disconnect', () => {
        const roomCode = socket.roomCode;
        
        if (roomCode && rooms[roomCode]) {
            const room = rooms[roomCode];
            const playerIndex = room.players.findIndex(p => p.id === socket.id);
            
            if (playerIndex !== -1) {
                console.log(`${socket.playerName} 离开房间 ${roomCode}`);
                room.players.splice(playerIndex, 1);
                
                if (room.players.length === 0) {
                    // 房间为空，删除房间
                    delete rooms[roomCode];
                } else {
                    // 更新当前玩家索引
                    if (room.currentPlayerIndex >= room.players.length) {
                        room.currentPlayerIndex = 0;
                    }
                    
                    // 通知房间内其他玩家
                    io.to(roomCode).emit('updatePlayers', {
                        players: room.players
                    });
                }
            }
        }
        
        console.log('用户断开连接:', socket.id);
    });
});

// 开始游戏
function startGame(roomCode) {
    const room = rooms[roomCode];
    if (room) {
        room.gameStarted = true;
        
        // 为每个玩家分配词语
        room.players.forEach(player => {
            room.words[player.id] = getRandomWord();
        });
        
        // 设置第一个玩家为当前玩家
        room.players[0].isCurrent = true;
        
        // 通知所有玩家游戏开始
        room.players.forEach(player => {
            // 准备该玩家能看到的词语（不包括自己的）
            const visibleWords = room.players
                .filter(p => p.id !== player.id)
                .map(p => ({
                    player: p.name,
                    word: room.words[p.id]
                }));
            
            io.to(player.id).emit('enterGameRoom', {
                roomCode,
                players: room.players,
                words: visibleWords,
                status: `游戏开始！当前轮到 ${room.players[0].name} 猜测`
            });
        });
        
        console.log(`房间 ${roomCode} 游戏开始`);
    }
}

// 更新游戏状态
function updateGameState(roomCode) {
    const room = rooms[roomCode];
    if (room) {
        // 重置所有玩家的当前状态
        room.players.forEach(player => {
            player.isCurrent = false;
        });
        
        // 设置当前玩家
        const currentPlayer = room.players[room.currentPlayerIndex];
        currentPlayer.isCurrent = true;
        
        // 通知所有玩家
        room.players.forEach(player => {
            // 准备该玩家能看到的词语（不包括自己的）
            const visibleWords = room.players
                .filter(p => p.id !== player.id)
                .map(p => ({
                    player: p.name,
                    word: room.words[p.id]
                }));
            
            io.to(player.id).emit('updatePlayers', {
                players: room.players
            });
            
            io.to(player.id).emit('updateWords', {
                words: visibleWords
            });
            
            io.to(player.id).emit('updateGameStatus', {
                status: `当前轮到 ${currentPlayer.name} 猜测`
            });
        });
    }
}

// 启动服务器
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`服务器运行在端口 ${PORT}`);
});