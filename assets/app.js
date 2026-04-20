const player = (name, character, points) => ({
    name,
    character,
    points
})

const characters = [
    'cocci',
    'jockey',
    'link',
    'luigi',
    'mario',
    'orc',
    'pika',
    'prince',
    'princess',
    'skull',
    'soccerman',
    'turtle',
    'wolf',
    'zelda',
    'zen'
]

const DEFAULT_CONFIG = {
    players: [
        player('Damien',
            'skull',
            0
            ),
        player('Ines',
            'cocci',
            0
        ),
        player('Aurelien',
            'wolf',
            0
        ),
        player('François',
            'zen',
            0
        ),
        player('Matthieu',
            'soccerman',
            0
        ),
    ],
    goal: 10
}

const playerScoreTemplate = document.getElementById("player-score-template")
const playerCardTemplate = document.getElementById("player-card-template")
const playerScoreList = document.getElementById("player-score-list")
const raceZone = document.getElementById("race-zone")
const resultChoices = document.getElementById("result-choices")
const animationOverlay = document.getElementById("animation-overlay")
const victoryOverlay = document.getElementById("victory-overlay")
const victoryPicture = document.getElementById("victory-picture")

// ----- Forms ------
const shareArea = document.getElementById("player-share-area")


// ----- Buttons -----
const notThisTimeButton = document.getElementById("not-this-time-button")
const addScoreButton = document.getElementById("add-score-button")
const goButton = document.getElementById("go-button")
const victoryButton = document.getElementById("victory-button")
const importButton = document.getElementById("import-button")
const exportButton = document.getElementById("export-button")
const shareCancelButton = document.getElementById("share-cancel-button")

const menuReset = document.getElementById("menu-btn-reset")
const menuAddUser = document.getElementById("menu-btn-add-user")
const menuShare = document.getElementById("menu-btn-share")
const menuEdit = document.getElementById("menu-btn-edit")

// ----- Add Player Overlay -----
const addPlayerOverlay = document.getElementById("add-player-overlay")
const addPlayerPreview = document.getElementById("add-player-preview")
const addPlayerName = document.getElementById("add-player-name")
const addPlayerCancel = document.getElementById("add-player-cancel")
const addPlayerConfirm = document.getElementById("add-player-confirm")
const addPlayerTitle = document.getElementById("add-player-title")
const skinGrid = document.getElementById("skin-grid")


const sound = new Audio('./assets/sounds/drum-roll.mp3')
const horseSound = new Audio('./assets/sounds/horse.mp3')
const victorySound = new Audio('./assets/sounds/win.mp3')

const game = {
    config: {},
    playerCards: [],
    pickedPlayer: null,


    selectedSkin: null,
    editingPlayer: null,

    init() {
        this.loadFromLocalStorage()
        this.initPlayerScores()
        this.initPlayerCards()
        this.initEventListeners()
        this.initActionTriggers()
        this.saveInLocalStorage()
        this.initShareZone()
        this.initSkinGrid()
    },

    initShareZone(){
        shareArea.value = JSON.stringify(this.config)
    },


    initActionTriggers(){
        const actionTriggers = Array.from(document.querySelectorAll('[data-action]'));
        actionTriggers.forEach( element => this.initAction(element) )
    },

    initAction(element){
        const params = element.dataset.action.split(':')
        if( params.length !== 2 ){
            console.error(`${element.dataset.action} is invalid`)
            return false
        }
        element.addEventListener(params[0], event => this[params[1]](event) )
    },

    initEventListeners() {
        goButton.addEventListener("click", this.playRandomPick.bind(this))
        addScoreButton.addEventListener("click", this.onAddPoint.bind(this))
        notThisTimeButton.addEventListener("click", this.onNotThisTime.bind(this))
        menuReset.addEventListener("click", this.onReset.bind(this) )
        victoryButton.addEventListener("click", this.onReset.bind(this) )
        menuEdit.addEventListener("click", this.toggleEditMode.bind(this) )
        importButton.addEventListener("click", this.importData.bind(this))
        exportButton.addEventListener("click", this.exportData.bind(this) )
        shareCancelButton.addEventListener('click', this.toggleShareMode.bind(this) )
        menuShare.addEventListener('click', this.toggleShareMode.bind(this) )
        menuAddUser.addEventListener('click', this.showAddPlayerOverlay.bind(this) )
        addPlayerCancel.addEventListener('click', this.hideAddPlayerOverlay.bind(this) )
        addPlayerConfirm.addEventListener('click', this.onConfirmAddPlayer.bind(this) )
    },

    importData(){
        let data = null
        try{
            data = JSON.parse(shareArea.value)
        }catch(err){
            alert('Json Incorrect')
        }
        if( !data ){
            return
        }

        this.config = data
        this.saveInLocalStorage()
        location.reload()
    },

    exportData(){
        this.initShareZone()
        navigator.clipboard.writeText(shareArea.value);
        exportButton.textContent = "Copied"
        setTimeout(()=>{
            exportButton.textContent = "Export"
        }, 2000)
    },

    toggleShareMode(){
        document.querySelector('.score-view').classList.toggle('d-none')
        document.querySelector('.share-view').classList.toggle('d-none')
        this.initShareZone()
    },

    addPoint(event){
        const playerName = event.currentTarget.closest('.list-group-item').id.replace('player_score_', '')
        this.config.players = this.config.players.map(p => {
            if( p.name.toLowerCase() === playerName ){
                p.points++
                this.updatePlayerScore(p)
                this.updatePlayerPosition(p)
            }
            return p
        } )
        this.saveInLocalStorage()
    },

    removePoint(event){
        const playerName = event.currentTarget.closest('.list-group-item').id.replace('player_score_', '')
        this.config.players = this.config.players.map(p => {
            if( p.name.toLowerCase() === playerName ){
                p.points--
                this.updatePlayerScore(p)
                this.updatePlayerPosition(p)
            }
            return p
        } )
        this.saveInLocalStorage()
    },

    initPlayerScores() {
        this.config.players.forEach((player) => {
            this.addPlayerScore(player)
        })
    },

    initPlayerCards() {
        this.config.players.forEach((player, index) => {
            this.addPlayerCard(player, index)
        })
    },

    playRandomPick() {
        animationOverlay.classList.remove("d-none")
        sound.currentTime = 0
        sound.play()
        setTimeout(() => {
            this.playConfettiAnimation(6)
        }, 4700)
        this.playRandomPickAnimation(4500 / 50, this.config.players)
    },

    playConfettiAnimation(times) {
        if (times === 0) {
            return
        }
        confetti()
        setTimeout(() => this.playConfettiAnimation(times - 1), 200)
    },

    playRandomPickAnimation(times, players) {


        if (times === 0) {
            this.pickedPlayer = this.getRandomPlayer( this.config.players )
            animationOverlay.querySelector(".player-animation-card").style.backgroundImage = `url("./assets/images/${this.pickedPlayer.character}.png")`
            animationOverlay.querySelector(".player-animation-name").textContent = `${this.pickedPlayer.name}`
            this.showScoreResultChoice()
            return
        }

        const player = this.getRandomPlayer(players)
        animationOverlay.querySelector(".player-animation-card").style.backgroundImage = `url("./assets/images/${player.character}.png")`
        animationOverlay.querySelector(".player-animation-name").textContent = `${player.name}`
        setTimeout(() => this.playRandomPickAnimation(times - 1, this.config.players.filter(p => p.name !== player.name)), 50)
    },

    updatePlayerPosition(player){
        const playerCardElement = raceZone.querySelector("#player_card_"+player.name.toLowerCase().replace(' ', '_'))
        if( !playerCardElement ){
            return
        }
        playerCardElement.classList.add("walk-animation")
        playerCardElement.style.bottom = `calc( 10px + ${player.points / this.config.goal * 87}%)`
        setTimeout(() => {
            playerCardElement.classList.remove("walk-animation")
        }, 2000)
    },

    updatePlayerScore(player){
        playerScoreList.querySelector("#player_score_"+player.name.toLowerCase().replace(' ', '_')+" .points").textContent =`${player.points}`
    },

    showScoreResultChoice() {
        resultChoices.classList.remove("d-none")
    },

    hideScoreResultChoice() {
        resultChoices.classList.add("d-none")
    },

    getRandomPlayer(players) {
        const randomIndex = Math.floor(Math.random() * players.length)
        return players[randomIndex]
    },

    addPlayerScore(player) {
        const playerScore = playerScoreTemplate.content.cloneNode(true)
        playerScore.querySelector('.list-group-item').id = 'player_score_' + player.name.toLowerCase().replace(' ', '_')
        playerScore.querySelector('.player-name').textContent = player.name
        playerScore.querySelector('.avatar').style.backgroundImage = `url("./assets/images/${player.character}.png")`
        playerScore.querySelector('.points').textContent = `${player.points}`
        playerScoreList.append(playerScore)
    },

    addPlayerCard(player, position) {
        const playerCard = playerCardTemplate.content.cloneNode(true)
        const playerElement = playerCard.querySelector('.player-card')
        playerElement.id = 'player_card_' + player.name.toLowerCase().replace(' ', '_')
        playerElement.style.left = `${position * 100}px`
        playerElement.style.bottom = `calc( 10px + ${player.points / this.config.goal * 87}%)`
        playerCard.querySelector('.character').style.backgroundImage = `url("./assets/images/${player.character}.png")`
        playerCard.querySelector('.player-name').textContent = player.name
        raceZone.appendChild(playerCard)
    },

    saveInLocalStorage() {
        localStorage.setItem('config', JSON.stringify(this.config))
    },

    loadFromLocalStorage() {
        const data = localStorage.getItem('config')
        if (data) {
            try{
                this.config = JSON.parse(data)
                return

            }catch(error){
                alert('Bad data in localStorage, game reset')
            }
        }
        this.config = DEFAULT_CONFIG
    },

    onNotThisTime() {
        animationOverlay.classList.add("d-none")
        this.hideScoreResultChoice()
    },

    onReset(){
        this.config = DEFAULT_CONFIG
        this.saveInLocalStorage()
        window.location.reload()
    },

    showVictory(){
        victoryOverlay.classList.remove("d-none")
    },

    hideVictory(){
        victoryOverlay.classList.add("d-none")
    },

    toggleEditMode() {
        playerScoreList.classList.toggle('edit-mode')
    },

    // --- Add Player ---
    initSkinGrid() {
        skinGrid.innerHTML = ''
        characters.forEach(skin => {
            const btn = document.createElement('button')
            btn.type = 'button'
            btn.className = 'skin-option'
            btn.dataset.skin = skin
            btn.style.backgroundImage = `url("./assets/images/${skin}.png")`
            btn.addEventListener('click', () => this.selectSkin(skin))
            skinGrid.appendChild(btn)
        })
    },

    selectSkin(skin) {
        this.selectedSkin = skin
        addPlayerPreview.src = `./assets/images/${skin}.png`
        skinGrid.querySelectorAll('.skin-option').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.skin === skin)
        })
    },

    showAddPlayerOverlay() {
        this.editingPlayer = null
        this.selectedSkin = null
        addPlayerTitle.innerHTML = '<i class="fas fa-user-plus me-2"></i>Nouveau joueur'
        addPlayerConfirm.innerHTML = '<i class="fas fa-plus me-1"></i>Ajouter'
        addPlayerName.value = ''
        addPlayerPreview.src = './assets/images/cocci.png'
        skinGrid.querySelectorAll('.skin-option').forEach(btn => btn.classList.remove('selected'))
        addPlayerOverlay.classList.remove('d-none')
        addPlayerName.focus()
    },

    showEditPlayerOverlay(playerData) {
        this.editingPlayer = playerData
        addPlayerTitle.innerHTML = '<i class="fas fa-user-pen me-2"></i>Modifier le joueur'
        addPlayerConfirm.innerHTML = '<i class="fas fa-check me-1"></i>Enregistrer'
        addPlayerName.value = playerData.name
        this.selectSkin(playerData.character)
        addPlayerOverlay.classList.remove('d-none')
        addPlayerName.focus()
    },

    hideAddPlayerOverlay() {
        addPlayerOverlay.classList.add('d-none')
        this.editingPlayer = null
    },

    onConfirmAddPlayer() {
        const name = addPlayerName.value.trim()
        if (!name) {
            addPlayerName.classList.add('is-invalid')
            setTimeout(() => addPlayerName.classList.remove('is-invalid'), 1500)
            return
        }
        const duplicate = this.config.players.some(p =>
            p.name.toLowerCase() === name.toLowerCase() && p !== this.editingPlayer
        )
        if (duplicate) {
            alert('Ce joueur existe déjà !')
            return
        }
        const skin = this.selectedSkin || characters[Math.floor(Math.random() * characters.length)]

        if (this.editingPlayer) {
            const oldName = this.editingPlayer.name
            this.editingPlayer.name = name
            this.editingPlayer.character = skin
            this.updatePlayerElements(oldName, this.editingPlayer)
        } else {
            const newPlayer = player(name, skin, 0)
            this.config.players.push(newPlayer)
            this.addPlayerScore(newPlayer)
            this.addPlayerCard(newPlayer, this.config.players.length - 1)
            this.initActionTriggers()
        }
        this.saveInLocalStorage()
        this.hideAddPlayerOverlay()
    },

    updatePlayerElements(oldName, playerData) {
        const oldId = oldName.toLowerCase().replace(' ', '_')
        const newId = playerData.name.toLowerCase().replace(' ', '_')
        const imageUrl = `url("./assets/images/${playerData.character}.png")`

        const scoreEl = document.getElementById('player_score_' + oldId)
        if (scoreEl) {
            scoreEl.id = 'player_score_' + newId
            scoreEl.querySelector('.player-name').textContent = playerData.name
            scoreEl.querySelector('.avatar').style.backgroundImage = imageUrl
        }

        const cardEl = document.getElementById('player_card_' + oldId)
        if (cardEl) {
            cardEl.id = 'player_card_' + newId
            cardEl.querySelector('.character').style.backgroundImage = imageUrl
            cardEl.querySelector('.player-name').textContent = playerData.name
        }
    },

    onEditPlayer(event) {
        const listItem = event.currentTarget.closest('.list-group-item')
        const playerName = listItem.id.replace('player_score_', '')
        const playerData = this.config.players.find(p => p.name.toLowerCase().replace(' ', '_') === playerName)
        if (!playerData) return
        this.showEditPlayerOverlay(playerData)
    },

    // --- Remove Player ---
    onRemovePlayer(event) {
        const listItem = event.currentTarget.closest('.list-group-item')
        const playerName = listItem.id.replace('player_score_', '')
        const playerData = this.config.players.find(p => p.name.toLowerCase().replace(' ', '_') === playerName)
        if (!playerData) return

        if (!confirm(`Supprimer ${playerData.name} de la course ?`)) return

        this.config.players = this.config.players.filter(p => p.name !== playerData.name)
        listItem.remove()

        const card = raceZone.querySelector('#player_card_' + playerName)
        if (card) card.remove()

        this.saveInLocalStorage()
    },

    onAddPoint() {
        this.hideScoreResultChoice()
        animationOverlay.classList.add("d-none")

        if (!this.pickedPlayer) {
            return false
        }
        this.pickedPlayer.points++
        this.config.players = this.config.players.map(
            (player) => {
                if (player.name === this.pickedPlayer.name) {
                    return this.pickedPlayer
                }
                return player;
            }
        )
        this.saveInLocalStorage()
        horseSound.currentTime = 0;
        horseSound.play()
        setTimeout(() => {
            horseSound.stop()
        }, 1200)
        this.updatePlayerPosition(this.pickedPlayer)
        this.updatePlayerScore(this.pickedPlayer)
        const character = this.pickedPlayer.character
        if( this.pickedPlayer.points >= this.config.goal ){
            setTimeout(() => {
                victoryPicture.src = victoryPicture.src.replace('__CHAR__', character)
                this.showVictory()
                victorySound.play()
                this.playConfettiAnimation(15)
            }, 2500)
        }

        this.pickedPlayer = null
    },

    test(times = 250){
        const results = {}
        const winner = {
            player: null,
            score: 0,
        }
        for( let i = 0; i < times; i++ ){
            const player = game.getRandomPlayer(game.config.players)
            if( !results[player.name] ){
                results[player.name] = 0;
            }
            results[player.name] ++
            if( results[player.name] > winner.score  ){
                winner.score = results[player.name]
                winner.player = player.name
            }

        }
        console.table(results)
        console.log(`Winner: ${winner.player} - ${winner.score} points`)
    }
}

game.init()

