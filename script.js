const maxCarIndex = 30;
let carPosition = maxCarIndex;

const player = document.getElementById("game-area");
const playerImg = document.getElementById("player");
let posX = player.offsetLeft;
let posY = player.offsetTop;
let IMGstate = 0;
let cptframe = 0;
let hasjumped = false;
let isJumping = false;

const key = new Set();

update();
createEvent();

document.addEventListener('keydown', (event) =>{
    // const key = event.key;
    key.add(event.key);
    //console.log(key);
    if (key.has("*") || key.has("-")) {
        // Mettre à jour la position
        if (key.has("*")) {
            carPosition = (carPosition === 0) ? maxCarIndex : carPosition - 1;
        } else {
            carPosition = (carPosition === maxCarIndex) ? 0 : carPosition + 1;
        }

        // Construire le titre
        const titleArray = Array.from({length: maxCarIndex + 1}, (_, i) => i === carPosition ? "🏍" : "_");
        document.title = titleArray.join('');
    }
});

function update(){
    const step = 5;
    let isMoving = false;

    // Déplacements (haut/bas/gauche/droite)
    if (key.has("8")) { posY = Math.max(0, posY - step); isMoving = true; }
    if (key.has("5")) { posY = Math.min(window.innerHeight - player.clientHeight - 10, posY + step); isMoving = true; }
    if (key.has("4")) { posX = Math.max(0, posX - step); playerImg.style.transform = "scaleX(-1)"; isMoving = true; }
    if (key.has("6")) { posX = Math.min(window.innerWidth - player.clientWidth - 10, posX + step); playerImg.style.transform = "scaleX(1)"; isMoving = true; }

    // Déclenchement du saut une seule fois
    if (key.has(" ") && !isJumping) {
        IMGstate = 3;
        isJumping = true;
        console.log("Jump");
    }

    // Mise à jour position
    player.style.left = posX + "px";
    player.style.top = posY + "px";

    // Gestion des états
    switch (IMGstate) {
        case 0: // Idle
            playerImg.src = "Flex.png";
            if (isMoving) IMGstate = 1; // Si on bouge → commencer cycle marche
        break;

        case 1: // Marche pied droit
            playerImg.src = "FlexRightFoot.png";
            if (cptframe < 10) { cptframe++; break; }
            IMGstate = 2; cptframe = 0;
        break;

        case 2: // Marche pied gauche
            playerImg.src = "FlexLeftFoot.png";
            if (cptframe < 10) { cptframe++; break; }
            IMGstate = 1; cptframe = 0;
        break;

        case 3: // Saut
            playerImg.src = "FlexJump.png";
            if (cptframe < 15) { cptframe++; break; }
            IMGstate = 0; // Retour au repos après saut
            cptframe = 0;
            hasjumped = true;   // signal clic
            isJumping = false;  // libère nouveau saut
            while (key.has(" ")) key.delete(" "); // évite rebonds
        break;
    }

    if (!isMoving && IMGstate !== 3) {
        IMGstate = 0;
    }

    createEvent();
    requestAnimationFrame(update);
}


document.addEventListener("keyup", (event) => {
    key.delete(event.key);
});

const select = document.getElementById('cursus');
select.addEventListener('change', function(event) {
    const selectedValue = event.target.value;
    const elBac = document.querySelector(".bac");
    const elDUT = document.querySelector(".dut");
    if (selectedValue === "bac"){
        elBac.style.display = "block";
        elDUT.style.display = "none";
    }
    else if (selectedValue === "none"){
        elBac.style.display = "none";
        elDUT.style.display = "none";
    }
    else if (selectedValue === "dut"){
        elDUT.style.display = "block";
        elBac.style.display = "none";
    }
});

function createEvent(){
    let playerBottom = posY + player.clientHeight;
    let playerCenterX = posX + player.clientWidth / 2;
    let target = document.elementFromPoint(playerCenterX, playerBottom);
    //console.log(target);
    let event = new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        view: window
    });

    let openEvent = new KeyboardEvent("keydown", {
                bubbles: true,
                cancelable: true,
                key: "ArrowDown",
                code: "ArrowDown"
            });
    if ((target !== null) && (target !== player)) {
        //console.log("Collision avec:", target);

        target.focus();
        if (hasjumped === true){
            hasjumped = false;
            key.clear();
            if (target.tagName === "SELECT"){
                target.dispatchEvent(openEvent);
                console.log("Open select");
            }
            else{
                target.dispatchEvent(event);
            }
        }
    }
}