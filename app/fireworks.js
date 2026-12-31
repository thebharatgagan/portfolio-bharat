(() => {
    const banner = document.querySelector('.celebration');
    const canvas = banner.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const crack = new Audio('firework.wav');
    crack.volume = .65;
    let audible = false;
    let visible = false;

    function pop() {
        crack.currentTime = 0;
        crack.play().catch(error => {
            if (error.name !== 'AbortError') audible = false;
        });
    }

    banner.addEventListener('click', () => {
        if (reduced.matches) return;
        audible = !audible;
        if (audible) pop();
        else crack.pause();
    });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const gold = '#ffbb52';
    const random = (min, max) => min + Math.random() * (max - min);
    let width, height, stars, shells, frame, start;

    function shell(side, y, delay, color) {
        const radius = Math.min(height * .46, width * .16);
        const x = width * (side < 0 ? .19 : .81) + random(-.45, .45) * radius;
        const sparks = Array.from({length: 110}, (_, i) => {
            const angle = i * 2.4 + random(-.05, .05);
            // Project a spherical burst onto the canvas.
            const speed = radius * Math.sqrt(1 - random(-1, 1) ** 2) * random(.8, 1.15);
            return {
                dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed,
                life: random(.7, 1.55), phase: random(0, 6.28),
                color: i % 4 ? color : gold
            };
        });
        return {x, y: height * y, delay, sparks, side, color};
    }

    function glow(x, y, size, color) {
        const light = ctx.createRadialGradient(x, y, 0, x, y, size);
        light.addColorStop(0, color);
        light.addColorStop(1, color + '00');
        ctx.fillStyle = light;
        ctx.fillRect(x - size, y - size, size * 2, size * 2);
    }

    function trail(x, y, endX, endY, color, thickness) {
        ctx.strokeStyle = color;
        ctx.lineWidth = thickness;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
    }

    function drawShell(burst, time) {
        const {x, y, delay, sparks, side, color} = burst;
        const age = time - delay;
        if (age < 0 || age > 1.55 + .6) return;
        const t = age - .6;
        if (t < 0) {
            for (let i = 0; i < 24; i++) {
                const u = (age - i * .009) / .6;
                const px = x - side * 38 * (1 - u);
                const py = y + (height - y) * (1 - u) ** 1.6;
                ctx.globalAlpha = (1 - i / 24) ** 2;
                glow(px, py, i ? 3 : 9, gold);
                ctx.fillStyle = '#fff5cb';
                ctx.fillRect(px + Math.sin(i * 17) * i * .14, py, 1.5, 2);
            }
            return;
        }
        if (!burst.exploded) {
            burst.exploded = true;
            if (audible && t < .15) pop();
        }
        ctx.globalAlpha = .38 * Math.exp(-5 * t);
        glow(x, y, 76, color);
        glow(x, y, 18, '#ffffff');
        // Air resistance slows the expansion while gravity bends the trails.
        const distance = 1 - Math.exp(-3.5 * t);
        const prev = Math.max(0, t - .095);
        const tail = 1 - Math.exp(-3.5 * prev);
        for (const spark of sparks) {
            if (t >= spark.life) continue;
            const {dx, dy, life, phase} = spark;
            const px = x + dx * distance;
            const py = y + dy * distance + 34 * t * t;
            ctx.globalAlpha = (1 - t / life) * (.78 + .22 * Math.sin(32 * t + phase));
            trail(x + dx * tail, y + dy * tail + 34 * prev * prev, px, py, spark.color, 1.2);
            ctx.fillStyle = '#fff6da';
            ctx.fillRect(px - .8, py - .8, 1.6, 1.6);
        }
    }

    function render(time) {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = '#fff5db';
        for (const [x, y, size] of stars) {
            ctx.globalAlpha = size * .45;
            ctx.fillRect(x, y, size, size);
        }
        ctx.globalCompositeOperation = 'lighter';
        for (const burst of shells) drawShell(burst, time);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
    }

    function tick(now) {
        const time = (now - start) / 1000;
        render(time);
        if (time >= 4.95) play();
        else frame = requestAnimationFrame(tick);
    }

    function play() {
        cancelAnimationFrame(frame);
        crack.pause();
        if (!visible || document.hidden) return;
        shells = [
            shell(-1, .4, 0, gold), shell(1, .42, .28, '#65ceff'),
            shell(-1, .54, 1.12, '#ff698e'), shell(1, .32, 1.6, '#cd90ff'),
            shell(-1, .36, 2.55, gold), shell(1, .48, 2.75, gold)
        ];
        if (reduced.matches) return render(1.24);
        start = performance.now();
        frame = requestAnimationFrame(tick);
    }

    new ResizeObserver(() => {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        const scale = Math.min(devicePixelRatio, 2);
        canvas.width = width * scale;
        canvas.height = height * scale;
        ctx.scale(scale, scale);
        stars = Array.from({length: Math.ceil(width / 4)}, () =>
            [random(0, width), random(0, height), random(.5, 1.6)]);
        play();
    }).observe(banner);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        play();
    }).observe(banner);
    document.addEventListener('visibilitychange', play);
    reduced.addEventListener('change', play);
})();
