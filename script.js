const canvas = document.getElementById("pvGraph");
const ctx = canvas.getContext("2d");

const slider = document.getElementById("volumeSlider");

const piston = document.getElementById("piston");
const gas = document.getElementById("gas");
const cylinder = document.getElementById("cylinder");

const pressureText = document.getElementById("pressure");
const temperatureText = document.getElementById("temperature");
const volumeText = document.getElementById("volumeValue");

const V0 = 5;
const P0 = 5;
const T0 = 300;

const gamma = 1.4;

const Kadiabatic = P0 * Math.pow(V0, gamma);

const Kcold = 15;
const Khot = 35;

function resizeCanvas(){

    const width = canvas.parentElement.clientWidth - 20;

    canvas.width = width;
    canvas.height = width * 0.7;

    drawGraph(parseFloat(slider.value));
}

window.addEventListener("resize", resizeCanvas);

function map(value,a,b,c,d){
    return c+(value-a)*(d-c)/(b-a);
}

function getColor(temp){

    const minT=220;
    const maxT=420;

    let t=(temp-minT)/(maxT-minT);

    t=Math.max(0,Math.min(1,t));

    const r=Math.floor(255*t);
    const b=Math.floor(255*(1-t));

    return `rgb(${r},0,${b})`;
}

function drawGraph(volume){

    const w=canvas.width;
    const h=canvas.height;

    ctx.clearRect(0,0,w,h);

    const left=60;
    const bottom=h-50;
    const width=w-120;
    const height=h-100;

    ctx.beginPath();
    ctx.moveTo(left,40);
    ctx.lineTo(left,bottom);
    ctx.lineTo(left+width,bottom);
    ctx.strokeStyle="black";
    ctx.lineWidth=2;
    ctx.stroke();

    ctx.font=`${Math.max(12,w*0.02)}px Arial`;

    ctx.fillText("Pressure",10,30);
    ctx.fillText("Volume",w-90,h-15);

    ctx.beginPath();
    ctx.setLineDash([6,6]);

    for(let V=2;V<=10;V+=0.05){

        let P=Kcold/V;

        let x=map(V,2,10,left,left+width);
        let y=map(P,1,12,bottom,50);

        if(V===2) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
    }

    ctx.strokeStyle="blue";
    ctx.stroke();

    ctx.beginPath();

    for(let V=2;V<=10;V+=0.05){

        let P=Khot/V;

        let x=map(V,2,10,left,left+width);
        let y=map(P,1,12,bottom,50);

        if(V===2) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
    }

    ctx.strokeStyle="red";
    ctx.stroke();

    ctx.setLineDash([]);

    ctx.beginPath();

    for(let V=2;V<=10;V+=0.05){

        let P=Kadiabatic/Math.pow(V,gamma);

        let x=map(V,2,10,left,left+width);
        let y=map(P,1,12,bottom,50);

        if(V===2) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
    }

    ctx.strokeStyle="green";
    ctx.lineWidth=3;
    ctx.stroke();

    const Pcurrent=Kadiabatic/Math.pow(volume,gamma);

    const xDot=map(volume,2,10,left,left+width);
    const yDot=map(Pcurrent,1,12,bottom,50);

    ctx.beginPath();
    ctx.arc(xDot,yDot,8,0,Math.PI*2);
    ctx.fillStyle="black";
    ctx.fill();

    // ===== 200 K label on blue isotherm =====

    {
        const Vlabel = 7.5;

        const P = Kcold / Vlabel;

        const x = map(Vlabel,2,10,left,left+width);
        const y = map(P,1,12,bottom,50);

        const dPdV = -Kcold/(Vlabel*Vlabel);

        const x2 = map(Vlabel+0.1,2,10,left,left+width);
        const y2 = map(
            P + dPdV*0.1,
            1,
            12,
            bottom,
            50
        );

        const angle = Math.atan2(
            y2-y,
            x2-x
        );

        ctx.save();

        ctx.translate(x,y);

        ctx.rotate(angle);

        ctx.fillStyle="blue";
        ctx.font=`${Math.max(12,w*0.02)}px Arial`;
        ctx.fillText("200 K",10,-5);

        ctx.restore();
    }

    // ===== 500 K label on red isotherm =====

    {
        const Vlabel = 6.5;

        const P = Khot / Vlabel;

        const x = map(Vlabel,2,10,left,left+width);
        const y = map(P,1,12,bottom,50);

        const dPdV = -Khot/(Vlabel*Vlabel);

        const x2 = map(Vlabel+0.1,2,10,left,left+width);
        const y2 = map(
            P + dPdV*0.1,
            1,
            12,
            bottom,
            50
        );

        const angle = Math.atan2(
            y2-y,
            x2-x
        );

        ctx.save();

        ctx.translate(x,y);

        ctx.rotate(angle);

        ctx.fillStyle="red";
        ctx.font=`${Math.max(12,w*0.02)}px Arial`;
        ctx.fillText("500 K",10,-5);

        ctx.restore();
    }

    // ===== Adiabatic label =====

    // ===== Adiabatic label rotated along curve =====

    {
        const Vlabel = 6.0;

        const P = Kadiabatic / Math.pow(Vlabel, gamma);

        const x = map(Vlabel,2,10,left,left+width);
        const y = map(P,1,12,bottom,50);

        // derivative of PV^γ = constant
        const dPdV =
            -gamma * Kadiabatic /
            Math.pow(Vlabel, gamma + 1);

        const x2 = map(
            Vlabel + 0.1,
            2,
            10,
            left,
            left + width
        );

        const y2 = map(
            P + dPdV * 0.1,
            1,
            12,
            bottom,
            50
        );

        const angle = Math.atan2(
            y2 - y,
            x2 - x
        );

        ctx.save();

        ctx.translate(x,y);

        ctx.rotate(angle);

        ctx.fillStyle = "green";
        ctx.font = `${Math.max(12,w*0.02)}px Arial`;

        ctx.fillText("Adiabatic",10,-5);

        ctx.restore();
    }
}

function updateSimulation(){

    const V=parseFloat(slider.value);

    const P=Kadiabatic/Math.pow(V,gamma);

    const T=T0*Math.pow(V0/V,gamma-1);

    volumeText.textContent=V.toFixed(1);
    pressureText.textContent=P.toFixed(2);
    temperatureText.textContent=T.toFixed(0);

    drawGraph(V);

    const pistonY=map(
        V,
        2,
        10,
        250,
        50
    );

    piston.style.top=pistonY+"px";

    const cylinderHeight=cylinder.clientHeight;
    const pistonHeight=piston.offsetHeight;

    const gasHeight=
        cylinderHeight-pistonY-pistonHeight;

    gas.style.height=gasHeight+"px";

    gas.style.background=getColor(T);
}

slider.addEventListener("input",updateSimulation);

let dragging=false;

function startDrag(e){

    dragging=true;
    e.preventDefault();
}

function stopDrag(){
    dragging=false;
}

function moveDrag(e){

    if(!dragging) return;

    const rect=cylinder.getBoundingClientRect();

    const clientY=
        e.touches ?
        e.touches[0].clientY :
        e.clientY;

    let y=clientY-rect.top;

    y=Math.max(50,Math.min(250,y));

    const volume=map(
        y,
        250,
        50,
        2,
        10
    );

    slider.value=volume.toFixed(1);

    updateSimulation();
}

piston.addEventListener("mousedown",startDrag);
window.addEventListener("mousemove",moveDrag);
window.addEventListener("mouseup",stopDrag);

piston.addEventListener("touchstart",startDrag);
window.addEventListener("touchmove",moveDrag);
window.addEventListener("touchend",stopDrag);

resizeCanvas();
updateSimulation();