// 电子宠物游戏主逻辑
class VirtualPetGame {
    constructor() {
        // 宠物数据
        this.pet = {
            name: '小可爱',
            type: 'cat',
            health: 90,
            maxHealth: 100,
            hunger: 60,
            maxHunger: 100,
            happiness: 80,
            maxHappiness: 100,
            cleanliness: 70,
            maxCleanliness: 100,
            affection: 50,
            level: 1,
            exp: 0,
            expToNextLevel: 100,
            mood: '开心',
            stage: 'baby',  // baby, child, teen, adult, elder
            // 已装备的装饰
            outfit: null,
            beauty: null,
            accessory: null
        };

        // 玩家数据
        this.player = {
            coins: 100,
            days: 1,
            achievements: 0,
            inventory: {}  // 已购买物品 {物品id: 数量}
        };

        // 每日任务
        this.tasks = [
            { id: 1, name: '完成每日登录', description: '每天登录游戏', reward: 10, completed: false },
            { id: 2, name: '喂食宠物', description: '给宠物喂食一次', reward: 15, completed: false },
            { id: 3, name: '与宠物玩耍', description: '和宠物玩耍5分钟', reward: 20, completed: false },
            { id: 4, name: '清洁宠物', description: '给宠物洗澡', reward: 12, completed: false },
            { id: 5, name: '完成训练', description: '训练宠物新技能', reward: 25, completed: false }
        ];

        // 商店物品
        this.shopItems = [
            { id: 1, name: '宠物饼干', price: 10, effect: { hunger: 20 }, icon: '🍪' },
            { id: 2, name: '营养狗粮', price: 20, effect: { hunger: 30, health: 5 }, icon: '🥩' },
            { id: 3, name: '玩具球', price: 15, effect: { happiness: 15 }, icon: '⚽' },
            { id: 4, name: '洗澡香波', price: 12, effect: { cleanliness: 25 }, icon: '🧴' },
            { id: 5, name: '医疗包', price: 30, effect: { health: 20 }, icon: '💊' },
            { id: 6, name: '高级零食', price: 25, effect: { hunger: 15, happiness: 10 }, icon: '🍬' }
        ];

        // 服装物品
        this.clothesItems = [
            { id: 101, name: '红色领结', price: 50, icon: '🎀', type: 'outfit' },
            { id: 102, name: '蓝色小背心', price: 80, icon: '🎽', type: 'outfit' },
            { id: 103, name: '可爱围兜', price: 60, icon: '🧣', type: 'outfit' },
            { id: 104, name: '公主裙', price: 120, icon: '👗', type: 'outfit' },
            { id: 105, name: '超级英雄披风', price: 150, icon: '🦸', type: 'outfit' }
        ];

        // 美容造型
        this.beautyItems = [
            { id: 201, name: '可爱蝴蝶结', price: 40, icon: '🎀', type: 'beauty' },
            { id: 202, name: '酷酷墨镜', price: 60, icon: '🕶️', type: 'beauty' },
            { id: 203, name: '皇冠造型', price: 100, icon: '👑', type: 'beauty' },
            { id: 204, name: '圣诞风格', price: 80, icon: '🎄', type: 'beauty' },
            { id: 205, name: '万圣节妆容', price: 90, icon: '🎃', type: 'beauty' }
        ];

        // 配饰物品
        this.accessoriesItems = [
            { id: 301, name: '金色铃铛', price: 70, icon: '🔔', type: 'accessory' },
            { id: 302, name: '彩虹项圈', price: 50, icon: '🌈', type: 'accessory' },
            { id: 303, name: '星星发卡', price: 45, icon: '⭐', type: 'accessory' },
            { id: 304, name: '爱心手环', price: 55, icon: '💖', type: 'accessory' },
            { id: 305, name: '小背包', price: 100, icon: '🎒', type: 'accessory' }
        ];

        this.init();
    }

    init() {
        this.loadGame();
        this.setupEventListeners();
        this.render();
        this.renderPet();
        this.startGameLoop();

        // 显示宠物选择模态框
        if (!localStorage.getItem('petGameStarted')) {
            setTimeout(() => {
                this.showPetSelection();
            }, 1000);
        }
    }

    setupEventListeners() {
        // 互动按钮
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                this.handleAction(action);
            });
        });

        // 宠物选择
        document.querySelectorAll('.pet-option').forEach(option => {
            option.addEventListener('click', (e) => {
                document.querySelectorAll('.pet-option').forEach(opt => opt.classList.remove('selected'));
                e.currentTarget.classList.add('selected');
                this.selectedPetType = e.currentTarget.dataset.pet;
            });
        });

        // 确认宠物选择
        document.getElementById('confirm-pet').addEventListener('click', () => {
            if (this.selectedPetType) {
                this.pet.type = this.selectedPetType;
                this.pet.name = this.getPetNameByType(this.selectedPetType);
                this.hidePetSelection();
                this.saveGame();
                this.renderPet();
                this.showMessage(`欢迎${this.pet.name}加入我们的大家庭！`);
            }
        });

        // 关闭模态框
        document.getElementById('pet-select-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.hidePetSelection();
            }
        });

        // 时尚标签切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.tab;
                this.switchTab(tab);
            });
        });

        // 背包按钮
        document.getElementById('inventory-btn').addEventListener('click', () => {
            this.showInventory();
        });

        // 关闭背包
        document.getElementById('close-inventory').addEventListener('click', () => {
            this.hideInventory();
        });

        document.getElementById('inventory-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.hideInventory();
            }
        });

        // 背包内切换标签
        document.querySelectorAll('.inventory-tabs .tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.inv;
                this.switchInventoryTab(tab);
            });
        });
    }

    showInventory() {
        document.getElementById('inventory-modal').classList.add('active');
        this.renderInventory('food');
    }

    hideInventory() {
        document.getElementById('inventory-modal').classList.remove('active');
    }

    switchInventoryTab(tab) {
        document.querySelectorAll('.inventory-tabs .tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.inv === tab) btn.classList.add('active');
        });
        this.renderInventory(tab);
    }

    renderInventory(tab) {
        const list = document.getElementById('inventory-list');
        list.innerHTML = '';

        let items = [];

        if (tab === 'food') {
            // 食物类物品
            this.shopItems.forEach(item => {
                const count = this.player.inventory[item.id] || 0;
                if (count > 0) {
                    items.push({ ...item, count, type: 'food' });
                }
            });
        } else if (tab === 'fashion') {
            // 服饰类物品
            [...this.clothesItems, ...this.beautyItems, ...this.accessoriesItems].forEach(item => {
                const owned = this.player.inventory['f_' + item.id];
                if (owned) {
                    items.push({ ...item, count: owned, type: 'fashion' });
                }
            });
        } else {
            // 其他物品（暂时为空）
        }

        if (items.length === 0) {
            list.innerHTML = '<div class="inventory-empty">背包空空如也，快去商店选购吧！</div>';
            return;
        }

        items.forEach(item => {
            const el = document.createElement('div');
            el.className = 'inventory-item';
            el.innerHTML = `
                <div class="item-icon">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-count">x${item.count}</div>
                ${item.type === 'food' ? `<button class="use-btn" data-id="${item.id}">使用</button>` : ''}
            `;
            list.appendChild(el);

            if (item.type === 'food') {
                el.querySelector('.use-btn').addEventListener('click', () => {
                    this.useItem(item.id);
                    this.renderInventory(tab);
                });
            }
        });
    }

    switchTab(tabName) {
        // 切换按钮状态
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tabName) btn.classList.add('active');
        });

        // 切换面板显示
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`${tabName}-panel`).classList.add('active');
    }

    // 生成SVG宠物
    getPetSVG(type, stage) {
        const size = stage === 'baby' ? 80 : stage === 'child' ? 100 : stage === 'teen' ? 120 : stage === 'adult' ? 140 : 150;

        const svgs = {
            cat: this.getCatSVG(size),
            dog: this.getDogSVG(size),
            rabbit: this.getRabbitSVG(size)
        };

        return svgs[type] || svgs.cat;
    }

    getCatSVG(size) {
        return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <!-- 身体 -->
            <ellipse cx="100" cy="130" rx="55" ry="45" fill="#FFB6C1"/>
            <!-- 头部 -->
            <circle cx="100" cy="80" r="50" fill="#FFB6C1"/>
            <!-- 耳朵 -->
            <polygon points="55,50 70,90 40,60" fill="#FFB6C1"/>
            <polygon points="145,50 130,90 160,60" fill="#FFB6C1"/>
            <polygon points="58,55 68,80 48,62" fill="#FF69B4"/>
            <polygon points="142,55 132,80 152,62" fill="#FF69B4"/>
            <!-- 眼睛 -->
            <ellipse cx="80" cy="75" rx="10" ry="12" fill="#333"/>
            <ellipse cx="120" cy="75" rx="10" ry="12" fill="#333"/>
            <circle cx="83" cy="72" r="3" fill="white"/>
            <circle cx="123" cy="72" r="3" fill="white"/>
            <!-- 鼻子 -->
            <ellipse cx="100" cy="90" rx="5" ry="4" fill="#FF69B4"/>
            <!-- 嘴巴 -->
            <path d="M90,95 Q100,105 110,95" stroke="#333" stroke-width="2" fill="none"/>
            <!-- 腮红 -->
            <circle cx="65" cy="90" r="8" fill="#FFB6C1" opacity="0.5"/>
            <circle cx="135" cy="90" r="8" fill="#FFB6C1" opacity="0.5"/>
            <!-- 尾巴 -->
            <path d="M150,130 Q180,110 170,80" stroke="#FFB6C1" stroke-width="15" fill="none" stroke-linecap="round"/>
        </svg>`;
    }

    getDogSVG(size) {
        return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <!-- 身体 -->
            <ellipse cx="100" cy="130" rx="60" ry="50" fill="#D2691E"/>
            <!-- 头部 -->
            <circle cx="100" cy="80" r="50" fill="#D2691E"/>
            <!-- 耳朵 -->
            <ellipse cx="50" cy="70" rx="20" ry="35" fill="#8B4513"/>
            <ellipse cx="150" cy="70" rx="20" ry="35" fill="#8B4513"/>
            <!-- 眼睛 -->
            <circle cx="80" cy="75" r="12" fill="white"/>
            <circle cx="120" cy="75" r="12" fill="white"/>
            <circle cx="80" cy="75" r="6" fill="#333"/>
            <circle cx="120" cy="75" r="6" fill="#333"/>
            <circle cx="82" cy="73" r="2" fill="white"/>
            <circle cx="122" cy="73" r="2" fill="white"/>
            <!-- 鼻子 -->
            <ellipse cx="100" cy="92" rx="10" ry="8" fill="#333"/>
            <!-- 舌头 -->
            <ellipse cx="100" cy="105" rx="6" ry="10" fill="#FF69B4"/>
            <!-- 尾巴 -->
            <path d="M160,130 Q190,120 180,90" stroke="#D2691E" stroke-width="15" fill="none" stroke-linecap="round"/>
            <!-- 斑点 -->
            <circle cx="70" cy="140" r="8" fill="#8B4513" opacity="0.3"/>
            <circle cx="130" cy="150" r="6" fill="#8B4513" opacity="0.3"/>
        </svg>`;
    }

    getRabbitSVG(size) {
        return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <!-- 身体 -->
            <ellipse cx="100" cy="130" rx="45" ry="40" fill="#F5F5F5"/>
            <!-- 头部 -->
            <circle cx="100" cy="80" r="45" fill="#F5F5F5"/>
            <!-- 耳朵 -->
            <ellipse cx="70" cy="30" rx="12" ry="40" fill="#F5F5F5"/>
            <ellipse cx="130" cy="30" rx="12" ry="40" fill="#F5F5F5"/>
            <ellipse cx="70" cy="30" rx="6" ry="30" fill="#FFB6C1"/>
            <ellipse cx="130" cy="30" rx="6" ry="30" fill="#FFB6C1"/>
            <!-- 眼睛 -->
            <ellipse cx="80" cy="75" rx="10" ry="12" fill="#333"/>
            <ellipse cx="120" cy="75" rx="10" ry="12" fill="#333"/>
            <circle cx="83" cy="72" r="3" fill="white"/>
            <circle cx="123" cy="72" r="3" fill="white"/>
            <!-- 鼻子 -->
            <circle cx="100" cy="90" r="5" fill="#FFB6C1"/>
            <!-- 嘴巴 -->
            <path d="M92,95 L100,100 L108,95" stroke="#333" stroke-width="2" fill="none"/>
            <!-- 腮红 -->
            <circle cx="60" cy="90" r="10" fill="#FFB6C1" opacity="0.4"/>
            <circle cx="140" cy="90" r="10" fill="#FFB6C1" opacity="0.4"/>
            <!-- 尾巴 -->
            <circle cx="100" cy="170" r="15" fill="#F5F5F5"/>
        </svg>`;
    }

    // 获取成长阶段
    getPetStage() {
        const level = this.pet.level;
        if (level < 3) return 'baby';
        if (level < 6) return 'child';
        if (level < 10) return 'teen';
        if (level < 20) return 'adult';
        return 'elder';
    }

    getStageName() {
        const stages = {
            baby: '幼年期',
            child: '成长期',
            teen: '少年期',
            adult: '成年期',
            elder: '老年期'
        };
        return stages[this.pet.stage] || '幼年期';
    }

    // 获取装饰的SVG
    getAccessorySVG(type, item) {
        if (!item) return '';

        const accessories = {
            outfit: {
                101: { x: 85, y: 110, size: 30, content: '🎀' },
                102: { x: 70, y: 115, size: 35, content: '🎽' },
                103: { x: 80, y: 120, size: 35, content: '🧣' },
                104: { x: 60, y: 90, size: 50, content: '👗' },
                105: { x: 40, y: 70, size: 60, content: '🦸' }
            },
            beauty: {
                201: { x: 85, y: 25, size: 25, content: '🎀' },
                202: { x: 70, y: 65, size: 35, content: '🕶️' },
                203: { x: 80, y: 15, size: 40, content: '👑' },
                204: { x: 80, y: 20, size: 35, content: '🎄' },
                205: { x: 70, y: 55, size: 40, content: '🎃' }
            },
            accessory: {
                301: { x: 90, y: 105, size: 20, content: '🔔' },
                302: { x: 85, y: 105, size: 25, content: '🌈' },
                303: { x: 100, y: 25, size: 20, content: '⭐' },
                304: { x: 60, y: 100, size: 20, content: '💖' },
                305: { x: 40, y: 100, size: 30, content: '🎒' }
            }
        };

        const acc = accessories[type]?.[item.id];
        if (!acc) return '';

        return `<div style="position: absolute; left: ${acc.x}px; top: ${acc.y}px; font-size: ${acc.size}px;">${acc.content}</div>`;
    }

    renderPet() {
        const petElement = document.getElementById('pet');
        const accessoriesElement = document.getElementById('pet-accessories');

        // 更新宠物阶段
        this.pet.stage = this.getPetStage();

        // 移除旧的阶段类
        petElement.className = 'pet';
        petElement.classList.add(`stage-${this.pet.stage}`);

        // 根据心情添加动画类
        if (this.pet.happiness >= 80) {
            petElement.classList.add('happy');
        } else if (this.pet.happiness < 30) {
            petElement.classList.add('sad');
        }

        // 渲染宠物SVG
        petElement.innerHTML = this.getPetSVG(this.pet.type, this.pet.stage);

        // 渲染装饰
        let accessoriesHTML = '';
        accessoriesHTML += this.getAccessorySVG('beauty', this.pet.beauty);
        accessoriesHTML += this.getAccessorySVG('outfit', this.pet.outfit);
        accessoriesHTML += this.getAccessorySVG('accessory', this.pet.accessory);
        accessoriesElement.innerHTML = accessoriesHTML;

        // 更新宠物信息
        document.getElementById('pet-age').textContent = this.getStageName();
    }

    getPetNameByType(type) {
        const names = {
            cat: '咪咪',
            dog: '旺财',
            rabbit: '小白'
        };
        return names[type] || '小可爱';
    }

    showPetSelection() {
        document.getElementById('pet-select-modal').classList.add('active');
    }

    hidePetSelection() {
        document.getElementById('pet-select-modal').classList.remove('active');
        localStorage.setItem('petGameStarted', 'true');
    }

    handleAction(action) {
        const petElement = document.getElementById('pet');
        petElement.classList.remove('bounce', 'shake');

        switch(action) {
            case 'feed':
                this.feedPet();
                petElement.classList.add('bounce');
                break;
            case 'play':
                this.playWithPet();
                petElement.classList.add('bounce');
                break;
            case 'clean':
                this.cleanPet();
                petElement.classList.add('shake');
                break;
            case 'heal':
                this.healPet();
                petElement.classList.add('bounce');
                break;
            case 'sleep':
                this.putPetToSleep();
                break;
            case 'train':
                this.trainPet();
                petElement.classList.add('bounce');
                break;
        }

        this.updatePetMood();
        this.pet.stage = this.getPetStage();
        this.saveGame();
        this.render();
        this.renderPet();
    }

    feedPet() {
        if (this.pet.hunger < 80) {
            this.pet.hunger += 20;
            this.pet.happiness += 5;
            this.pet.affection += 2;
            this.addExp(5);
            this.showMessage(`${this.pet.name}吃得很开心！饱食度增加了。`);
            this.completeTask(2);
        } else {
            this.showMessage(`${this.pet.name}已经吃饱了！`);
        }
    }

    playWithPet() {
        if (this.pet.happiness < 90) {
            this.pet.happiness += 15;
            this.pet.hunger -= 5;
            this.pet.affection += 5;
            this.addExp(8);
            this.showMessage(`和${this.pet.name}玩得很开心！快乐度增加了。`);
            this.completeTask(3);
        } else {
            this.showMessage(`${this.pet.name}已经玩得很开心了！`);
        }
    }

    cleanPet() {
        if (this.pet.cleanliness < 90) {
            this.pet.cleanliness += 25;
            this.pet.happiness += 5;
            this.pet.affection += 3;
            this.addExp(4);
            this.showMessage(`${this.pet.name}洗得干干净净！清洁度提高了。`);
            this.completeTask(4);
        } else {
            this.showMessage(`${this.pet.name}已经很干净了！`);
        }
    }

    healPet() {
        if (this.pet.health < 90) {
            this.pet.health += 20;
            this.pet.happiness += 5;
            this.addExp(3);
            this.showMessage(`${this.pet.name}感觉好多了！生命值恢复了。`);
        } else {
            this.showMessage(`${this.pet.name}很健康，不需要治疗！`);
        }
    }

    putPetToSleep() {
        this.pet.health = Math.min(this.pet.health + 10, this.pet.maxHealth);
        this.pet.hunger -= 10;
        this.showMessage(`${this.pet.name}正在睡觉休息...`);

        setTimeout(() => {
            this.showMessage(`${this.pet.name}睡醒了，精神焕发！`);
            this.render();
            this.renderPet();
        }, 2000);
    }

    trainPet() {
        if (this.pet.happiness > 30) {
            this.pet.happiness -= 10;
            this.pet.hunger -= 10;
            this.addExp(15);
            this.pet.affection += 3;
            this.showMessage(`${this.pet.name}学会了新技能！经验值增加了。`);
            this.completeTask(5);
        } else {
            this.showMessage(`${this.pet.name}现在不想训练，先让它开心起来吧！`);
        }
    }

    completeTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task && !task.completed) {
            task.completed = true;
            this.player.coins += task.reward;
            this.addExp(task.reward / 2);
            this.showMessage(`完成任务：${task.name}！获得${task.reward}金币。`);

            if (taskId === 1) {
                this.player.days++;
            }
        }
    }

    addExp(amount) {
        this.pet.exp += amount;

        while (this.pet.exp >= this.pet.expToNextLevel) {
            this.pet.exp -= this.pet.expToNextLevel;
            this.pet.level++;
            this.pet.expToNextLevel = Math.floor(this.pet.expToNextLevel * 1.5);
            this.player.achievements++;
            this.showMessage(`恭喜！${this.pet.name}升级到${this.pet.level}级！`);

            // 更新宠物外观
            this.pet.stage = this.getPetStage();
            this.renderPet();
        }
    }

    updatePetMood() {
        const avg = (this.pet.happiness + this.pet.health/2 + this.pet.cleanliness/2) / 2;

        if (avg >= 80) {
            this.pet.mood = '非常开心';
        } else if (avg >= 60) {
            this.pet.mood = '开心';
        } else if (avg >= 40) {
            this.pet.mood = '一般';
        } else if (avg >= 20) {
            this.pet.mood = '不开心';
        } else {
            this.pet.mood = '非常不开心';
        }
    }

    buyItem(itemId) {
        const item = this.shopItems.find(i => i.id === itemId);
        if (!item) return false;

        if (this.player.coins >= item.price) {
            this.player.coins -= item.price;

            // 添加到背包
            this.player.inventory[itemId] = (this.player.inventory[itemId] || 0) + 1;

            this.showMessage(`购买了${item.name} x1！已放入背包`);
            this.saveGame();
            this.render();
            return true;
        } else {
            this.showMessage('金币不足，无法购买！');
            return false;
        }
    }

    // 使用背包中的物品
    useItem(itemId) {
        const item = this.shopItems.find(i => i.id === itemId);
        if (!item) return false;

        const count = this.player.inventory[itemId] || 0;
        if (count <= 0) {
            this.showMessage('背包中没有这个物品！');
            return false;
        }

        // 使用物品效果
        if (item.effect.hunger) {
            this.pet.hunger = Math.min(100, this.pet.hunger + item.effect.hunger);
        }
        if (item.effect.health) {
            this.pet.health = Math.min(this.pet.maxHealth, this.pet.health + item.effect.health);
        }
        if (item.effect.happiness) {
            this.pet.happiness = Math.min(this.pet.maxHappiness, this.pet.happiness + item.effect.happiness);
        }
        if (item.effect.cleanliness) {
            this.pet.cleanliness = Math.min(this.pet.maxCleanliness, this.pet.cleanliness + item.effect.cleanliness);
        }

        // 减少物品数量
        this.player.inventory[itemId]--;

        this.showMessage(`使用了${item.name}！${this.pet.name}很喜欢！`);
        this.saveGame();
        this.render();
        return true;
    }

    // 购买服装/美容/配饰
    buyFashionItem(itemId) {
        const allItems = [...this.clothesItems, ...this.beautyItems, ...this.accessoriesItems];
        const item = allItems.find(i => i.id === itemId);

        if (!item) return false;

        // 检查是否已经购买
        const owned = this.player.inventory.find(i => i.id === itemId);
        if (owned) {
            this.showMessage('你已经拥有这个物品了！');
            return false;
        }

        if (this.player.coins >= item.price) {
            this.player.coins -= item.price;
            this.player.inventory.push(item);
            this.showMessage(`购买了${item.name}！`);
            this.saveGame();
            this.renderFashion();
            return true;
        } else {
            this.showMessage('金币不足，无法购买！');
            return false;
        }
    }

    // 装备物品
    equipItem(itemId) {
        const allItems = [...this.clothesItems, ...this.beautyItems, ...this.accessoriesItems];
        const item = allItems.find(i => i.id === itemId);

        if (!item) return false;

        // 检查是否已购买
        const owned = this.player.inventory.find(i => i.id === itemId);
        if (!owned) {
            this.showMessage('请先购买这个物品！');
            return false;
        }

        // 根据类型装备
        if (item.type === 'outfit') {
            this.pet.outfit = this.pet.outfit?.id === itemId ? null : item;
        } else if (item.type === 'beauty') {
            this.pet.beauty = this.pet.beauty?.id === itemId ? null : item;
        } else if (item.type === 'accessory') {
            this.pet.accessory = this.pet.accessory?.id === itemId ? null : item;
        }

        this.showMessage(item.type === this.pet.outfit?.type || item.type === this.pet.beauty?.type || item.type === this.pet.accessory?.type ? '取下了装备' : `装备了${item.name}！`);
        this.saveGame();
        this.renderPet();
        this.renderFashion();
    }

    showMessage(text) {
        const messageElement = document.getElementById('message');
        const messageText = messageElement.querySelector('span');

        messageText.textContent = text;
        messageElement.style.display = 'flex';

        setTimeout(() => {
            messageElement.style.display = 'none';
        }, 3000);
    }

    render() {
        document.getElementById('pet-name').textContent = this.pet.name;
        document.getElementById('pet-mood').textContent = this.pet.mood;

        this.updateBar('health', this.pet.health);
        this.updateBar('hunger', this.pet.hunger);
        this.updateBar('happiness', this.pet.happiness);
        this.updateBar('cleanliness', this.pet.cleanliness);

        document.getElementById('coins').textContent = this.player.coins;
        document.getElementById('level').textContent = this.pet.level;
        document.getElementById('days').textContent = this.player.days;
        document.getElementById('achievements').textContent = this.player.achievements;
        document.getElementById('affection').textContent = this.pet.affection;
        document.getElementById('exp').textContent = `${Math.floor(this.pet.exp)}/${this.pet.expToNextLevel}`;

        // this.renderTasks(); // 已移至左侧
        this.renderMiniTasks();
        this.renderQuickItems();
        this.renderQuickShop();
        this.renderShop();
        this.renderFashion();
    }

    // 渲染快速购买（在商店上方）
    renderQuickShop() {
        const container = document.getElementById('quick-shop-items');
        container.innerHTML = '';

        // 只显示前3个热门商品
        this.shopItems.slice(0, 3).forEach(item => {
            const el = document.createElement('div');
            el.className = 'quick-shop-item';
            el.innerHTML = `
                <div class="item-icon">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-price">${item.price}金币</div>
            `;

            el.addEventListener('click', () => {
                if (this.buyItem(item.id)) {
                    this.render();
                }
            });

            container.appendChild(el);
        });
    }

    // 渲染迷你任务（左侧）
    renderMiniTasks() {
        const container = document.getElementById('mini-tasks-list');
        container.innerHTML = '';

        // 只显示前3个任务
        this.tasks.slice(0, 3).forEach(task => {
            const el = document.createElement('div');
            el.className = `mini-task-item ${task.completed ? 'completed' : ''}`;
            el.innerHTML = `
                <span class="task-name">${task.name}</span>
                <button class="task-btn ${task.completed ? 'completed' : ''}"
                        data-task-id="${task.id}"
                        ${task.completed ? 'disabled' : ''}>
                    ${task.completed ? '✓' : '领'}
                </button>
            `;

            if (!task.completed) {
                el.querySelector('.task-btn').addEventListener('click', () => {
                    this.completeTask(task.id);
                    this.render();
                });
            }

            container.appendChild(el);
        });
    }

    // 渲染道具展架
    renderQuickItems() {
        const container = document.getElementById('quick-items');
        container.innerHTML = '';

        // 筛选背包中有库存的物品，最多显示6个
        const ownedItems = this.shopItems.filter(item => {
            return (this.player.inventory[item.id] || 0) > 0;
        }).slice(0, 6);

        if (ownedItems.length === 0) {
            container.innerHTML = '<div class="empty-hint">背包空空，快去商店购买吧！</div>';
            return;
        }

        ownedItems.forEach(item => {
            const count = this.player.inventory[item.id] || 0;
            const el = document.createElement('div');
            el.className = 'quick-item';
            el.innerHTML = `
                <div class="item-icon">${item.icon}</div>
                <span class="item-count">${count}</span>
                <span class="item-name">${item.name.slice(0, 2)}</span>
            `;

            el.addEventListener('click', () => {
                this.useItem(item.id);
                this.renderQuickItems();
            });

            container.appendChild(el);
        });
    }

    updateBar(type, value) {
        const bar = document.getElementById(`${type}-bar`);
        const valueElement = document.getElementById(`${type}-value`);

        const percentage = (value / 100) * 100;
        bar.style.width = `${percentage}%`;
        valueElement.textContent = `${value}/100`;

        if (value < 30) {
            bar.style.background = 'linear-gradient(90deg, #ff6b6b, #ff9a9e)';
        } else if (value < 60) {
            bar.style.background = 'linear-gradient(90deg, #ffd166, #ff9a00)';
        } else {
            bar.style.background = 'linear-gradient(90deg, #4cd964, #5ac8fa)';
        }
    }

    renderTasks() {
        const tasksList = document.getElementById('tasks-list');
        tasksList.innerHTML = '';

        this.tasks.forEach(task => {
            const taskElement = document.createElement('div');
            taskElement.className = 'task-item';

            taskElement.innerHTML = `
                <div class="task-info">
                    <h4>${task.name}</h4>
                    <p>${task.description}</p>
                </div>
                <div class="task-reward">
                    <span>+${task.reward}金币</span>
                    <button class="task-btn ${task.completed ? 'completed' : ''}"
                            data-task-id="${task.id}"
                            ${task.completed ? 'disabled' : ''}>
                        ${task.completed ? '已完成' : '领取'}
                    </button>
                </div>
            `;

            const taskBtn = taskElement.querySelector('.task-btn');
            if (!task.completed) {
                taskBtn.addEventListener('click', () => {
                    this.completeTask(task.id);
                    this.render();
                });
            }

            tasksList.appendChild(taskElement);
        });
    }

    renderShop() {
        const shopItems = document.getElementById('shop-items');
        shopItems.innerHTML = '';

        this.shopItems.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'shop-item';

            itemElement.innerHTML = `
                <div class="item-icon">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-price">${item.price}金币</div>
                <button class="buy-btn" data-item-id="${item.id}">
                    购买
                </button>
            `;

            const buyBtn = itemElement.querySelector('.buy-btn');
            if (this.player.coins < item.price) {
                buyBtn.disabled = true;
                buyBtn.textContent = '金币不足';
            }

            buyBtn.addEventListener('click', () => {
                if (this.buyItem(item.id)) {
                    this.render();
                }
            });

            shopItems.appendChild(itemElement);
        });
    }

    renderFashion() {
        // 渲染服装
        this.renderFashionItems('clothes', this.clothesItems, 'outfit');
        // 渲染美容
        this.renderFashionItems('beauty', this.beautyItems, 'beauty');
        // 渲染配饰
        this.renderFashionItems('accessories', this.accessoriesItems, 'accessory');
    }

    renderFashionItems(panelId, items, type) {
        const container = document.getElementById(`${panelId}-items`);
        container.innerHTML = '';

        items.forEach(item => {
            const owned = this.player.inventory.find(i => i.id === item.id);
            let equipped = false;

            if (type === 'outfit') equipped = this.pet.outfit?.id === item.id;
            else if (type === 'beauty') equipped = this.pet.beauty?.id === item.id;
            else if (type === 'accessory') equipped = this.pet.accessory?.id === item.id;

            const itemElement = document.createElement('div');
            itemElement.className = `fashion-item ${equipped ? 'equipped' : ''}`;

            const buttonText = owned
                ? (equipped ? '取下' : '穿戴')
                : (this.player.coins >= item.price ? '购买' : '金币不足');

            const buttonClass = owned ? 'equip-btn' : 'wear-btn';

            itemElement.innerHTML = `
                <div class="item-icon">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-price">${owned ? '已拥有' : item.price + '金币'}</div>
                <button class="${buttonClass} ${equipped ? 'equipped' : ''}"
                        data-item-id="${item.id}"
                        ${!owned && this.player.coins < item.price ? 'disabled' : ''}>
                    ${buttonText}
                </button>
            `;

            const btn = itemElement.querySelector('button');
            btn.addEventListener('click', () => {
                if (owned) {
                    this.equipItem(item.id);
                } else {
                    this.buyFashionItem(item.id);
                }
            });

            container.appendChild(itemElement);
        });
    }

    startGameLoop() {
        setInterval(() => {
            this.pet.hunger = Math.max(0, this.pet.hunger - 2);
            this.pet.happiness = Math.max(0, this.pet.happiness - 1);
            this.pet.cleanliness = Math.max(0, this.pet.cleanliness - 1);

            if (this.pet.hunger < 20) {
                this.pet.health = Math.max(0, this.pet.health - 1);
            }

            if (this.pet.cleanliness < 20) {
                this.pet.health = Math.max(0, this.pet.health - 1);
            }

            this.updatePetMood();
            this.pet.stage = this.getPetStage();
            this.saveGame();
            this.render();
            this.renderPet();
            this.checkPetStatus();

        }, 30000);
    }

    checkPetStatus() {
        if (this.pet.hunger < 20) {
            this.showMessage(`${this.pet.name}饿了，快喂它吃点东西吧！`);
        } else if (this.pet.happiness < 30) {
            this.showMessage(`${this.pet.name}不开心，陪它玩一会儿吧！`);
        } else if (this.pet.cleanliness < 30) {
            this.showMessage(`${this.pet.name}脏了，需要洗个澡！`);
        } else if (this.pet.health < 30) {
            this.showMessage(`${this.pet.name}生病了，需要治疗！`);
        }
    }

    saveGame() {
        const gameData = {
            pet: this.pet,
            player: this.player,
            tasks: this.tasks,
            lastSave: Date.now()
        };

        localStorage.setItem('virtualPetGame', JSON.stringify(gameData));
    }

    loadGame() {
        const savedData = localStorage.getItem('virtualPetGame');
        if (savedData) {
            try {
                const gameData = JSON.parse(savedData);
                const hoursSinceSave = (Date.now() - gameData.lastSave) / (1000 * 60 * 60);

                if (hoursSinceSave > 24) {
                    this.tasks.forEach(task => {
                        if (task.id !== 1) {
                            task.completed = false;
                        }
                    });
                } else {
                    this.pet = { ...this.pet, ...gameData.pet };
                    this.player = { ...this.player, ...gameData.player };
                    this.tasks = gameData.tasks || this.tasks;
                }
            } catch (e) {
                console.error('加载游戏数据失败:', e);
            }
        }
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    window.game = new VirtualPetGame();
});