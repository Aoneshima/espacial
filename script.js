let scoreText = 0;
let score = 0;

class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene'); // Важно указать ключ сцены
    }

    preload() {
        resize();
        addEventListener('resize', resize);

        this.load.image('fondo', 'assets/fondo.png');
        this.load.image('player0', 'assets/car0.png');
        this.load.image('player1', 'assets/car1.png');
        this.load.image('player2', 'assets/car2.png');
        this.load.image('player3', 'assets/car3.png');
        this.load.image('leftbtn', 'assets/arrowUp.png');

        this.load.json('carda', 'carda.json');
    }

    create() {
        const carda = this.cache.json.get('carda');
        const center = this.matter.add.sprite(180, 308, 'center', null, { shape: carda.center });
        const radius = this.matter.add.sprite(158, 350, 'radius', null, { shape: carda.radius, isStatic: true });

        this.add.image(180, 320, 'fondo');

        this.coordenadasPlayers = [
            { x: 90, y: 200, leftbtn: { x: 30, y: 30, rotacion: 45, }, rightbtn: { x: 30, y: 90 } },
            { x: 90, y: 200, leftbtn: { x: 330, y: 540, rotacion: -45, }, rightbtn: { x: 330, y: 600 } },
            { x: 90, y: 200, leftbtn: { x: 330, y: 30, rotacion: -45, }, rightbtn: { x: 330, y: 90 } },
            { x: 90, y: 200, leftbtn: { x: 30, y: 540, rotacion: 45, }, rightbtn: { x: 30, y: 600 } },
        ];
        this.player = [];
        this.n_jugadores = 2;
        this.creaPlayers();

        // Создание текстовых элементов (только ОДИН раз!)
        this.marcadorCoche1 = this.add.text(185, 170, '0', { fontFamily: 'Golos Text', fontSize: 32, color: '#ff0000ff' });
        this.marcadorCoche2 = this.add.text(210, 200, '0', { fontFamily: 'Golos Text', fontSize: 32, color: '#ff0000ff' });
        // this.marcadorCoche3 = this.add.text(130, 315, '0', { fontFamily: 'Golos Text', fontSize: 32, color: '#ff0000ff' });
        // this.marcadorCoche4 = this.add.text(210, 315, '0', { fontFamily: 'Golos Text', fontSize: 32, color: '#ff0000ff' });
        this.add.text(150, 175, 'P1: ', { fontFamily: 'Golos Text', fontSize: 24, color: '#ad00adff' });
        this.add.text(180, 205, 'P2: ', { fontFamily: 'Golos Text', fontSize: 24, color: '#ad00adff' });
        // this.add.text(100, 315, 'P3: ', { fontFamily: 'Golos Text', fontSize: 24, color: '#ad00adff' });
        // this.add.text(180, 315, 'P4: ', { fontFamily: 'Golos Text', fontSize: 24, color: '#ad00adff' });
        this.marcadorCocheText = [this.marcadorCoche1, this.marcadorCoche2, this.marcadorCoche3, this.marcadorCoche4]

        // Вызов контролов для каждого игрока
        for (let i = 0; i < this.n_jugadores; i++) {
            this.controlesVisual(i);
        }

        this.cursor = this.input.keyboard.createCursorKeys();

        //создаем платформу при пересекании которой игроки получают по баллу
        const objeeto = this.matter.add.rectangle(75, 500, 200, 25, {
            isSensor: true,
            marker: 1,
            angle: -Math.PI / 4
        });

        this.matter.add.rectangle(175, 90, 25, 140, {isSensor: true, marker: 2});
        this.matter.add.rectangle(285, 150, 140, 25, {isSensor: true, marker: 3});
        this.matter.add.rectangle(285, 350, 140, 25, {isSensor: true, marker: 4});
        
        console.log(objeeto);

        //отслеживание касания игроков и линии финиша
        this.matter.world.on('collisionstart', this.handleCollision, this);
    }

    handleCollision(event) {
    let pairs = event.pairs;
    for (let i = 0; i < pairs.length; i++) {
        let bodyA = pairs[i].bodyA;
        let bodyB = pairs[i].bodyB;

        if (pairs[i].isSensor) {
            let zone;
            let playerBody;

            if (bodyA.isSensor) {
                zone = bodyA;
                playerBody = bodyB;
                console.log(bodyA)
            } else if (bodyB.isSensor) {
                zone = bodyB;
                playerBody = bodyA;
                console.log(bodyB)
            }

            if (playerBody && playerBody.gameObject) {
                const playerSprite = playerBody.gameObject;
                const playerKey = playerSprite.texture.key;
                const playerIndex = parseInt(playerKey.substr(-1));

                // Получаем текущее значение marcador и marker
                let marcador = playerSprite.getData('marcador') || 0;
                let marker = playerSprite.getData('marker') || 1; // Инициализация marker, если он не существует

                if (marker === zone.marker) {
                    // Если игрок проходит ожидаемую зону
                    if (zone.marker === 4) {
                        marcador++; // Увеличиваем счетчик, если это зона 4 (последняя в последовательности)
                        marker = 1; // Сбрасываем последовательность на 1
                        // Обновляем соответствующий текст marcadorCoche
                        if (this.marcadorCocheText[playerIndex]) {
                            this.marcadorCocheText[playerIndex].setText(marcador);
                        } else {
                            console.warn(`No marcadorCocheText found for playerIndex ${playerIndex}`);
                        }
                    } else {
                        marker = zone.marker + 1; // Переходим к следующей ожидаемой зоне
                    }
                }

                // Обновляем данные игрока
                playerSprite.setData('marcador', marcador);
                playerSprite.setData('marker', marker);

            } else {
                console.warn("No gameObject found for body");
            }
        }
    }
}

creaPlayers() {
    for (let i = 0; i < this.n_jugadores; i++) {
        this.player[i] = this.matter.add.sprite(this.coordenadasPlayers[i].x, this.coordenadasPlayers[i].y, 'player' + i).setScale(0.08);
        this.player[i].setData('marcador', 0); // Важно: инициализация данных marcador
        this.player[i].setData('marker', 1);  // Инициализируем свойство marker (ожидаем зону 1)
        this.player[i].setFrictionAir(0.1); // Пример: установите трение воздуха, чтобы замедлить вращение
    }

}


    update() {
        for (let i = 0; i < this.n_jugadores; i++) {
            this.player[i].thrust(0.003);
        }

        //добавлние управления
        for (let i = 0; i < this.n_jugadores; i++) {
            this.player[i].thrust(0.0005);
            if (this.cursor.left.isDown || this.player[i].getData('direccionHorizontal') === -1)
                this.player[i].setAngularVelocity(-0.045);
            else if (this.cursor.right.isDown || this.player[i].getData('direccionHorizontal') === 1)
                this.player[i].setAngularVelocity(0.045)
        }
    }

    controlesVisual(n) {
        this.player[n].setData('direccionHorizontal', 0);
        const leftbtn = this.add.sprite(this.coordenadasPlayers[n].leftbtn.x, this.coordenadasPlayers[n].leftbtn.y, 'leftbtn').setInteractive();
        const rightbtn = this.add.sprite(this.coordenadasPlayers[n].rightbtn.x, this.coordenadasPlayers[n].rightbtn.y, 'leftbtn').setInteractive();
        rightbtn.flipY = true;
        const self = this; // Захватываем контекст сцены
        rightbtn.on('pointerdown', function () {
            self.player[n].setData('direccionHorizontal', 1);
        });
        leftbtn.on('pointerdown', function () {
            self.player[n].setData('direccionHorizontal', -1);
        });
        rightbtn.on('pointerup', function () {
            self.player[n].setData('direccionHorizontal', 0);
        });
        leftbtn.on('pointerup', function () {
            self.player[n].setData('direccionHorizontal', 0);
        });
    }
}

let config = {
    type: Phaser.AUTO,
    width: 360,
    height: 640,
    scene: GameScene, // Передаем класс сцены
    physics: {
        default: 'matter',
        matter: {
            gravity: {
                y: 0,
            },
            debug: true,
        }
    }
}

let game = new Phaser.Game(config);

function resize() {
    const canvas = document.querySelector('canvas');
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    canvas.style.width = windowWidth + 'px';
    canvas.style.height = windowHeight + 'px';
}