const config = {
    type: Phaser.AUTO,
    width: 320,
    height: 500,
    parent: "game",
    physics: {
        default: "arcade",
        arcade: {
            debug: false
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
}

const game = new Phaser.Game(config)
let running = false
let counter = 3
let score = 0
let paddleSpeed = 200
let ballSpeed = 200
let ball
let player
let blocks
let cursors

function preload() {
    const ballGraphics = this.make.graphics({ x: 0, y: 0, add: false })
    ballGraphics.fillStyle(0xe0e0e0, 1)    
    ballGraphics.fillCircle(10, 10, 10)
    ballGraphics.lineStyle(1, 0xbdbdbd, 1)
    ballGraphics.strokeCircle(10, 10, 9)
    ballGraphics.generateTexture("ball", 20, 20)
    ballGraphics.destroy()
    const paddleGraphics = this.make.graphics({ x: 0, y: 0, add: false })
    paddleGraphics.fillStyle(0x2196f3, 1)
    paddleGraphics.fillRoundedRect(0, 0, 100, 20, 5)
    paddleGraphics.lineStyle(2, 0x1565c0, 1)
    paddleGraphics.strokeRoundedRect(0, 0, 100, 20, 5)
    paddleGraphics.generateTexture("paddle", 100, 20)
    paddleGraphics.destroy()
    const blockGraphics = this.make.graphics({ x: 0, y: 0, add: false })
    blockGraphics.fillStyle(0x2196f3, 1)
    blockGraphics.fillRect(0, 0, 32, 32)
    blockGraphics.lineStyle(2, 0x1565c0, 1)
    blockGraphics.strokeRect(0, 0, 32, 32)
    blockGraphics.generateTexture("blueSquare", 32, 32)
    blockGraphics.destroy()
}

function create() {
    const startDirection = Phaser.Math.RND.between(0, 1)    
    blocks = this.physics.add.staticGroup()
    let xPos = 0
    let yPos = 0
    for(let i = 0; i < 50; i++) {
        const block = this.add.sprite(xPos, yPos, "blueSquare").setOrigin(0, 0)
        blocks.add(block)
        xPos += 32
        if((i + 1) % 10 === 0) {
            yPos += 32
            xPos = 0
        }
    }
    ball = this.physics.add.sprite((game.config.width - 20) / 2, 160, "ball").setOrigin(0, 0)
    ball.body.setSize(20, 20)
    ball.body.setCollideWorldBounds(true)
    ball.body.setAllowGravity(false)
    player = this.physics.add.sprite((game.config.width - 100) / 2, 482, "paddle").setOrigin(0, 0)
    player.body.setSize(100, 20)
    player.body.setAllowGravity(false)
    player.setCollideWorldBounds(true)
    cursors = this.input.keyboard.createCursorKeys()
    this.physics.add.overlap(player, ball, onCollidePaddle)
    this.physics.add.collider(ball, blocks, onCollideBlocks)
    if(startDirection === 0) {
        ball.moveRight = true
    }
    else {
        ball.moveRight = false
    }
    ball.moveDown = true
    this.timedEvent = this.time.addEvent({ delay: 1000, callback: onEvent, callbackScope: this, loop: true })
    createBlockIcon.call(this)
}

function createBlockIcon() {
    const texture = this.textures.get("blueSquare")
    const source = texture.getSourceImage()
    const canvas = document.querySelector("#blockIcon")
    const ctx = canvas.getContext("2d")
    ctx.drawImage(source, 0, 0, 32, 32)
}

function update() {
    if(running) {
        if(ball.moveRight) {
            if(ball.x < (game.config.width - ball.width)) {
                ball.setVelocityX(ballSpeed)
            }
            else {
                ball.moveRight = false
            }
        }
        else {
            if(ball.x > 0) {
                ball.setVelocityX(-ballSpeed)
            }
            else {
                ball.moveRight = true
            }
        }
        if(ball.moveDown) {
            if((ball.y + (ball.height + 1)) < game.config.height) {
                ball.setVelocityY(ballSpeed)
            }
            else {
                updateStatus("gameover")
            }
        }
        else {
            if(ball.y > 0) {
                ball.setVelocityY(-ballSpeed)
            }
            else {
                ball.moveDown = true
            }
        }
        if(cursors.left.isDown) {
            player.setVelocityX(-paddleSpeed)
        }
        else if(cursors.right.isDown) {
            player.setVelocityX(paddleSpeed)
        }
        else {
            player.setVelocityX(0)
        }
    }
}

function onCollidePaddle(player, ball) {
    const velocity = player.body.velocity.x
    if(ball.moveDown) {
        ball.moveDown = false
    }
    if(velocity > 0) {
        ball.moveRight = true
    }
    else if(velocity < 0) {
        ball.moveRight = false
    }
}

function onCollideBlocks(ball, block) {
    if(!ball.moveDown) {
        ball.moveDown = true
    }
    else {
        ball.moveDown = false
    }
    block.destroy()
    ballSpeed += 2
    score += 100
    const quantity = blocks.countActive(true)
    document.querySelector("#score").textContent = score
    document.querySelector("#speed").textContent = ballSpeed
    document.querySelector("#blocks").textContent = quantity
    if(quantity === 0) {
        updateStatus("win")
    }
}

function updateStatus(message) {
    ball.destroy()
    running = false
    player.body.moves = false
    const status = document.querySelector("#status")
    if(message === "win") {
        status.style.color = "#0f0"
        status.textContent = "YOU WON!"
    }
    else {
        status.style.color = "#f00"
        status.textContent = "GAME OVER!"
    }
}

function onEvent() {
    counter--
    const status = document.querySelector("#status")
    status.textContent = counter
    if(counter === 0) {
        status.textContent = "GO!"
        running = true
        this.timedEvent.remove(false)
    }
}