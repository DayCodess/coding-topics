let scene, camera, renderer, clock;
let targetRotationX = 0.2, targetRotationY = 0;
let isMouseDown = false;
let lastMouseX = 0, lastMouseY = 0;

init();

function init() {
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.1);

    camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 2, 8);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    document.body.appendChild(renderer.domElement);

    clock = new THREE.Clock();

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.1));

    const spotLight = new THREE.SpotLight(0xffffff, 1);
    spotLight.position.set(5, 10, 5);
    spotLight.castShadow = true;
    scene.add(spotLight);

    createEnvironment();
    createTree();
    createSnow();

    window.addEventListener("resize", onWindowResize);
    document.addEventListener("mousedown", () => isMouseDown = true);
    document.addEventListener("mouseup", () => isMouseDown = false);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("wheel", onMouseWheel);

    animate();
}

function createEnvironment() {
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 20),
        new THREE.MeshStandardMaterial({
            color: 0x1a0f0a,
            roughness: 0.1
        })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
}

function createTree() {
    const tree = new THREE.Group();

    // Trunk
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.2, 0.8, 12),
        new THREE.MeshStandardMaterial({ color: 0x2d1b0d })
    );
    trunk.position.y = 0.4;
    trunk.castShadow = true;
    tree.add(trunk);

    // Needles
    const count = 15000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
        const h = Math.random();
        const radius = (1 - h) * 1.5;
        const angle = Math.random() * Math.PI * 2;

        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = h * 4 + 0.5;
        positions[i * 3 + 2] = Math.sin(angle) * radius;

        const g = 0.1 + Math.random() * 0.2;
        colors.set([g * 0.4, g, g * 0.2], i * 3);
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const needles = new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
            size: 0.03,
            vertexColors: true,
            opacity: 0.8,
            transparent: true
        })
    );

    tree.add(needles);

    // Lights
    const colorsArr = [0xff0000, 0xffd700, 0x00ff00, 0x0088ff, 0xffffff];

    for (let i = 0; i < 100; i++) {
        const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.04, 8, 8),
            new THREE.MeshBasicMaterial({
                color: colorsArr[Math.floor(Math.random() * colorsArr.length)]
            })
        );

        const h = Math.random();
        const r = (1 - h) * 1.4;
        const a = Math.random() * Math.PI * 2;

        bulb.position.set(
            Math.cos(a) * r,
            h * 3.8 + 0.6,
            Math.sin(a) * r
        );

        if (i % 10 === 0) {
            bulb.add(new THREE.PointLight(bulb.material.color, 0.5, 2));
        }

        tree.add(bulb);
    }

    // Star
    const star = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffffaa })
    );
    star.position.y = 4.5;
    star.add(new THREE.PointLight(0xffffaa, 2, 5));
    tree.add(star);

    scene.add(tree);
    window.tree = tree;
}

function createSnow() {
    const geo = new THREE.BufferGeometry();
    const count = 2000;
    const pos = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 20;
        pos[i * 3 + 1] = Math.random() * 10;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const snow = new THREE.Points(
        geo,
        new THREE.PointsMaterial({ color: 0xffffff, size: 0.02 })
    );

    scene.add(snow);
    window.snow = snow;
}

function onMouseMove(e) {
    if (isMouseDown) {
        targetRotationY += (e.clientX - lastMouseX) * 0.01;
        targetRotationX += (e.clientY - lastMouseY) * 0.01;
    }
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
}

function onMouseWheel(e) {
    camera.position.z += e.deltaY * 0.01;
    camera.position.z = Math.max(3, Math.min(15, camera.position.z));
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    tree.rotation.y += (targetRotationY - tree.rotation.y) * 0.05;
    tree.rotation.x += (targetRotationX - tree.rotation.x) * 0.05;

    const snowPos = snow.geometry.attributes.position.array;
    for (let i = 0; i < snowPos.length; i += 3) {
        snowPos[i + 1] -= 0.02;
        if (snowPos[i + 1] < 0) snowPos[i + 1] = 10;
    }
    snow.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
}
