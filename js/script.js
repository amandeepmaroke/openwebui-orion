import * as THREE from 'three';
import gsap from 'gsap';

const config = {
    starCount: 3000,
    constellationScale: 10,
    cameraZ: 150,
    animationDuration: 6
};

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.0008);

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    2000
);
camera.position.z = config.cameraZ;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

function createStarTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.9)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.5)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);

    return new THREE.CanvasTexture(canvas);
}

function createGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(77, 184, 255, 1)');
    gradient.addColorStop(0.1, 'rgba(77, 184, 255, 0.9)');
    gradient.addColorStop(0.3, 'rgba(77, 184, 255, 0.5)');
    gradient.addColorStop(0.6, 'rgba(77, 184, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(77, 184, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);

    return new THREE.CanvasTexture(canvas);
}

const starTexture = createStarTexture();
const glowTexture = createGlowTexture();

const starGeo = new THREE.BufferGeometry();
const starPos = [];
const starSizes = [];

for (let i = 0; i < config.starCount; i++) {
    const x = (Math.random() - 0.5) * 2000;
    const y = (Math.random() - 0.5) * 2000;
    const z = (Math.random() - 0.5) * 2000;
    starPos.push(x, y, z);
    starSizes.push(Math.random() * 1.5 + 1);
}

starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
starGeo.setAttribute('size', new THREE.Float32BufferAttribute(starSizes, 1));

const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 3,
    map: starTexture,
    transparent: true,
    opacity: 0.9,
    alphaTest: 0.1,
    depthWrite: false,
    blending: THREE.AdditiveBlending
});

const starField = new THREE.Points(starGeo, starMat);
scene.add(starField);

const orionStars = [
    { name: "Club1",      x: -4, y: 6,    z: 0 },
    { name: "Club2",      x: -5, y: 8,    z: 0 },
    { name: "Club3",      x: -4, y: 9,    z: 0 },
    { name: "Club4",      x: -4, y: 11,   z: 0 },
    { name: "Club5",      x: -3, y: 11.5, z: 0 },
    { name: "Shoulder1",  x: -3, y: 4,    z: 0 },
    { name: "Shoulder2",  x: 0,  y: 6,    z: 0 },
    { name: "Shoulder3",  x: 2,  y: 5,    z: 0 },
    { name: "Belt1",      x: -1, y: -3,   z: 0 },
    { name: "Belt2",      x: 0,  y: -2,   z: 0 },
    { name: "Belt3",      x: 1,  y: -1,   z: 0 },
    { name: "Foot1",      x: -2, y: -8,   z: 0 },
    { name: "Foot2",      x: 3,  y: -7,   z: 0 },
    { name: "Bow1",       x: 4,  y: 6,    z: 0 },
    { name: "Bow2",       x: 5,  y: 5,    z: 0 },
    { name: "Bow3",       x: 5,  y: 4,    z: 0 },
    { name: "Bow4",       x: 5,  y: 3,    z: 0 },
    { name: "Bow5",       x: 5,  y: 2,    z: 0 },
    { name: "Bow6",       x: 4,  y: 1,    z: 0 }
];

const constGeo = new THREE.BufferGeometry();
const constPos = [];

orionStars.forEach(star => {
    constPos.push(
        star.x * config.constellationScale,
        star.y * config.constellationScale,
        star.z * config.constellationScale
    );
});

constGeo.setAttribute('position', new THREE.Float32BufferAttribute(constPos, 3));

const constMat = new THREE.PointsMaterial({
    color: 0x4db8ff,
    size: 10,
    map: glowTexture,
    transparent: true,
    opacity: 0,
    alphaTest: 0.1,
    depthWrite: false,
    blending: THREE.AdditiveBlending
});

const constellationPoints = new THREE.Points(constGeo, constMat);
scene.add(constellationPoints);

const linesGeo = new THREE.BufferGeometry();
const lineConnections = [
    [5, 6], [6, 7], [7, 10], [10, 12], [12, 11], [11, 8], [8, 5],
    [8, 9], [9, 10],
    [5, 0], [0, 1], [1, 2], [2, 4], [1, 3],
    [7, 15],
    [13, 14], [14, 15], [15, 16], [16, 17], [17, 18]
];

const linePos = [];

lineConnections.forEach(pair => {
    const s1 = orionStars[pair[0]];
    const s2 = orionStars[pair[1]];
    linePos.push(
        s1.x * config.constellationScale,
        s1.y * config.constellationScale,
        s1.z * config.constellationScale,
        s2.x * config.constellationScale,
        s2.y * config.constellationScale,
        s2.z * config.constellationScale
    );
});

linesGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));

const lineMat = new THREE.LineBasicMaterial({
    color: 0x4db8ff,
    transparent: true,
    opacity: 0,
    linewidth: 2
});

const constellationLines = new THREE.LineSegments(linesGeo, lineMat);
scene.add(constellationLines);

const uiLayer = document.getElementById('ui-layer');
const orionSilhouette = document.getElementById('orion-silhouette');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function animateIntro() {
    if (prefersReducedMotion) {
        camera.position.z = config.cameraZ;
        constellationPoints.material.opacity = 1;
        constellationLines.material.opacity = 0.7;
        uiLayer.classList.add('visible');
        orionSilhouette.classList.add('visible');
        return;
    }

    gsap.fromTo(
        camera.position,
        { z: 1000 },
        { z: config.cameraZ, duration: 3, ease: "power2.inOut" }
    );

    gsap.to(constellationPoints.material, {
        opacity: 1,
        duration: 1.5,
        delay: 2.5,
        ease: "power1.out"
    });

    gsap.to(constellationLines.material, {
        opacity: 0.7,
        duration: 1.5,
        delay: 3.5,
        ease: "power1.out"
    });

    gsap.to(orionSilhouette.style, {
        opacity: 1,
        duration: 1.5,
        delay: 4.5,
        ease: "power1.out",
        onComplete: () => {
            orionSilhouette.classList.add('visible');
        }
    });

    setTimeout(() => {
        uiLayer.classList.add('visible');
    }, 6000);
}

let time = 0;

function animate() {
    requestAnimationFrame(animate);
    time += 0.01;

    starField.rotation.z += 0.0003;
    constellationPoints.rotation.z += 0.0001;
    constellationLines.rotation.z += 0.0001;

    constellationPoints.material.size = 10 + Math.sin(time * 2) * 1.5;

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

document.getElementById('enter-btn').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.location.href = 'https://orion.maroke.ca';
    }
});

animateIntro();
animate();
