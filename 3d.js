const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let playerX = 300, playerY = 300, player_speed = 1;

function drawPlayer(){
    ctx.beginPath();
    ctx.rect(playerX, playerY, 10, 10);
    ctx.fillStyle = "#FFD400";
    ctx.fill();
    ctx.closePath();
}

let mapX = 8, mapY = 8;
let map = [
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 1, 0, 1, 0, 1],
    [1, 0, 0, 1, 0, 1, 0, 1],
    [1, 1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 1, 0, 1, 0, 1],
    [1, 0, 0, 1, 0, 1, 1, 1],
    [1, 0, 0, 1, 0, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1]
]

function drawMap(){
    for(let i = 0; i < mapX; i++){
        for(let j = 0; j < mapY; j++){
            if(map[i][j] == 1) ctx.fillStyle = "#000000";
            else ctx.fillStyle = "#999999";
            
            ctx.beginPath();
            ctx.rect(j * 64 - 1, i * 64 - 1, 64 - 1, 64 - 1);
            ctx.fill();
            ctx.closePath();
        }
    }
}

let mouseX = 0, mouseY = 0;



function drawSight(){
    let d = Math.atan2(mouseY - playerY, mouseX - playerX);
    
    let look_x = Math.cos(d);
    let look_y = Math.sin(d);

    ctx.beginPath();
    ctx.lineWidth = 1;
    ctx.moveTo(playerX + 5, playerY + 5);
    ctx.lineTo(playerX + look_x * 100, playerY + look_y * 100);
    ctx.closePath();
    ctx.strokeStyle = 'yellow';
    ctx.stroke();
}

document.querySelector("#canvas").addEventListener('mousemove', (event) => {
   mouseX = event.offsetX;
   mouseY = event.offsetY; 
});

let PI = Math.PI;
let radian = PI / 180;
function dist(x1, y1, x2, y2){
    return (x2-x1)*(x2-x1) + (y2-y1)*(y2-y1);
}
function raycast(){
    let de = Math.atan2(mouseY - playerY, mouseX - playerX);
    let i = 0;
    for(let s = de - 20*radian; s <= de+20*radian; s+=radian){
        let d = s;
        if(d < -PI) d += 2*PI; 
        else if(d > PI) d -= 2 * PI;


        let tan = Math.tan(d);
        let lookX, lookY, plusX, plusY;

        if(0 < d && d < PI){ // 아래
            lookY = ((playerY >> 6) << 6) + 64 + 0.001;
            lookX = (lookY - playerY) / tan + playerX;
            plusY = 64;
            plusX = 64 / tan;
        }
        else if(-PI < d && d < 0){ // 위
            lookY = ((playerY >> 6) << 6) - 0.001;
            lookX = (lookY - playerY) / tan + playerX;
            plusY = -64
            plusX = -64 / tan;
        }
        else if(d == 0 || d == PI){
            lookY = playerY + 5;
            lookX = playerX + 5;
            plusY = 0;
            if(d == 0) plusX = 64;
            else plusX = -64;
        }
        let rayX = lookX, rayY = lookY;
        for(let i = 0; i < 8; i++){
            let rayBlockX = (rayX) >> 6;
            let rayBlockY = (rayY) >> 6;
            if(rayBlockX < 0 || rayBlockX >= mapX) break;
            if(rayBlockY < 0 || rayBlockY >= mapY) break;
            if(map[rayBlockY][rayBlockX] == 1){
                break;
            }
            rayX += plusX;
            rayY += plusY;
        }

        let dist1 = dist(playerX, playerY, rayX, rayY);

        if(d < -PI/2 || PI/2 < d){ // 왼쪽
            lookX = ((playerX >> 6) << 6) - 0.001;
            lookY = (lookX - playerX) * tan + playerY;
            plusX = -64;
            plusY = -64 * tan;
        }
        else if(-PI/2 < d && d < PI/2){ // 오른쪽
            lookX = ((playerX >> 6) << 6) + 64 + 0.001
            lookY = (lookX - playerX) * tan + playerY;
            plusX = 64;
            plusY = 64 * tan;
        }
        else if(d == PI/2 || d == -PI/2){
            lookY = playerY + 5;
            lookX = playerX + 5;
            plusX = 0;
            if(d == PI/2) plusY = 64;
            else plusY = -64;
        }
        let rayX2 = lookX, rayY2 = lookY;
        for(let i = 0; i < 8; i++){
            let rayBlockX = (rayX2) >> 6;
            let rayBlockY = (rayY2) >> 6;
            if(rayBlockX < 0 || rayBlockX >= mapX) break;
            if(rayBlockY < 0 || rayBlockY >= mapY) break;
            if(map[rayBlockY][rayBlockX] == 1){
                break;
            }
            rayX2 += plusX;
            rayY2 += plusY;
        }
        let dist2 = dist(playerX, playerY, rayX2, rayY2);
        let rayPointX, rayPointY;
        if(dist1 < dist2) {
            rayPointX = rayX; rayPointY = rayY;
        }
        else{ 
            rayPointX = rayX2; rayPointY = rayY2;
        }

        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.moveTo(playerX + 5, playerY + 5);
        ctx.lineTo(rayPointX, rayPointY);
        ctx.closePath();
        ctx.strokeStyle = 'yellow';
        ctx.stroke();

        // 3d 만들기
        let di;
        if(dist1 < dist2){
            di = dist1;
        }
        else {
            di = dist2;
        }
        di = Math.sqrt(di);

        let h = 400;

        let WallDist = di * Math.cos(s - de);

        let lineHeight = h / WallDist * 100;

        let lineStart = -lineHeight/2 + h/2;
        if(lineStart < 10) lineStart = 10;

        let lineEnd = lineHeight/2 + h/2;
        if(lineEnd >= h) lineEnd = h - 1;
        
        ctx.beginPath();
        ctx.lineWidth = 10;
        ctx.moveTo(1024 - (20 - i) * 15, lineStart);
        ctx.lineTo(1024 - (20 - i) * 15, lineEnd);
        ctx.closePath();
        ctx.strokeStyle = "rgb(" + (255-di) + "," + (255-di) + "," + (255-di) + ")";
        ctx.stroke();
        i++;


    }
    
}



function draw(){
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.height);
    drawMap();
    //drawSight();
    drawPlayer();
    raycast();
    

    requestAnimationFrame(draw);
}

draw();

document.addEventListener('keydown', (event) => {
    if(event.code === 'KeyA'){
        playerX -= player_speed;
    }
    else if(event.code === 'KeyD'){
        playerX += player_speed;
    }
    else if(event.code === 'KeyW'){
        playerY -= player_speed;
    }
    else if(event.code === 'KeyS'){
        playerY += player_speed;
    }
});
