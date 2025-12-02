document.addEventListener('DOMContentLoaded', function() {

    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // --- EFEK MENGETIK (DIPERHALUS) ---
    const roles = ["seorang siswa dari SMK Wikrama Bogor", "junior web developer", "penggemar teknologi"];
    let roleIndex = 0;
    const typingElement = document.querySelector('.typing-effect');

    if (typingElement) {
        const TYPING_SPEED = 60; 
        const ERASING_SPEED = 30; 
        const PAUSE_AFTER_TYPE = 1500; 
        const PAUSE_AFTER_ERASE = 500; 

        function typeRole(text, callback) {
            let i = 0;
            typingElement.textContent = '';
            (function typing() {
                if (i < text.length) {
                    typingElement.textContent += text.charAt(i++);
                    setTimeout(typing, TYPING_SPEED);
                } else {
                    setTimeout(callback, PAUSE_AFTER_TYPE);
                }
            })();
        }
        function eraseRole(callback) {
            (function erasing() {
                if (typingElement.textContent.length > 0) {
                    typingElement.textContent = typingElement.textContent.slice(0, -1);
                    setTimeout(erasing, ERASING_SPEED);
                } else {
                    setTimeout(callback, PAUSE_AFTER_ERASE);
                }
            })();
        }
        (function startTyping() {
            typeRole(roles[roleIndex], function() {
                eraseRole(function() {
                    roleIndex = (roleIndex + 1) % roles.length;
                    startTyping();
                });
            });
        })();
    }

    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');
    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => mainNav.classList.toggle('active'));
        mainNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mainNav.classList.remove('active')));
    }

    // --- EFEK PARALLAX KARTU PROFIL (LEBIH HEBOH) ---
    (function initTilt() {
        const shell = document.querySelector('.pc-card-shell');
        const wrap = document.querySelector('.pc-card-wrapper');
        const card = document.querySelector('.pc-card');
        if (!shell || !wrap || !card) return;

        let running = false, lastTs = 0, currentX = 0, currentY = 0, targetX = 0, targetY = 0;
        const TAU = 0.04; // Sangat kecil untuk respons yang agresif
        const clamp = (v, a=0, b=100) => Math.min(Math.max(v, a), b);

        function setVarsFromXY(x,y) {
            const width = shell.clientWidth || 1;
            const height = shell.clientHeight || 1;
            const percentX = clamp((100/width) * x);
            const percentY = clamp((100/height) * y);
            const centerX = percentX - 50;
            const centerY = percentY - 50;
            const rotateX = -(centerX/5); // Rotasi lebih besar
            const rotateY = centerY/5; // Rotasi lebih besar
            wrap.style.setProperty('--pointer-x', `${percentX}%`);
            wrap.style.setProperty('--pointer-y', `${percentY}%`);
            wrap.style.setProperty('--rotate-x', `${rotateX.toFixed(2)}deg`);
            wrap.style.setProperty('--rotate-y', `${rotateY.toFixed(2)}deg`);
            card.style.transform = `translateZ(0) rotateX(${rotateY.toFixed(2)}deg) rotateY(${rotateX.toFixed(2)}deg)`;
        }

        function step(ts) {
            if (!running) return;
            const k = 1 - Math.exp(-((ts - lastTs) / 1000) / TAU);
            lastTs = ts;
            currentX += (targetX - currentX) * k;
            currentY += (targetY - currentY) * k;
            setVarsFromXY(currentX, currentY);
            const stillFar = Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1;
            if (stillFar) requestAnimationFrame(step);
            else running = false;
        }

        function start() {
            if (running) return;
            running = true;
            lastTs = performance.now();
            requestAnimationFrame(step);
        }

        function toCenter() {
            targetX = shell.clientWidth / 2;
            targetY = shell.clientHeight / 2;
            start();
        }

        shell.addEventListener('mousemove', e => {
            const rect = shell.getBoundingClientRect();
            targetX = e.clientX - rect.left;
            targetY = e.clientY - rect.top;
            start();
        });

        shell.addEventListener('mouseenter', e => {
            const rect = shell.getBoundingClientRect();
            currentX = targetX = e.clientX - rect.left;
            currentY = targetY = e.clientY - rect.top;
            wrap.style.setProperty('--card-opacity', '1');
            start();
        });

        shell.addEventListener('mouseleave', () => {
            toCenter();
            wrap.style.setProperty('--card-opacity','0');
            setTimeout(() => {
                card.style.transform = `translateZ(0) rotateX(0deg) rotateY(0deg)`;
            }, 80); 
        });

        toCenter(); 
    })();

    // --- EFEK SCROLL STACK PROYEK (DIPERHALUS) ---
    (function initScrollStack() {
        const scrollStackSection = document.getElementById('projects');
        const cardsStack = document.querySelectorAll('.scroll-stack-card');
        const stackEndSpacer = document.querySelector('.stack-end-spacer');
        if (!scrollStackSection || cardsStack.length === 0 || !stackEndSpacer) return;

        const itemStackDistance = 30;
        const itemScale = 0.05;
        const baseScale = 0.9;
        const totalCards = cardsStack.length;
        let animationFrameStack = null;
        const scrollPerCard = window.innerHeight * 0.8 || 800; // Mengurangi scroll per card 

        stackEndSpacer.style.height = `${scrollPerCard * totalCards}px`;
        const easeOutQuad = t => t * (2 - t); // Easing function (t^2, melambat di akhir)

        function update() {
            const sectionRect = scrollStackSection.getBoundingClientRect();
            const scrollProgress = -sectionRect.top;

            cardsStack.forEach((card, i) => {
                const startScroll = i * scrollPerCard;
                const endScroll = startScroll + scrollPerCard;
                let translateY = 0;
                let currentScale = 1;

                if (scrollProgress < startScroll) {
                    translateY = 0;
                    currentScale = 1;
                } else if (scrollProgress >= startScroll && scrollProgress < endScroll) {
                    const cardScroll = scrollProgress - startScroll;
                    let pinFraction = cardScroll / scrollPerCard;
                    
                    pinFraction = easeOutQuad(pinFraction); // Menerapkan easing

                    currentScale = 1 - pinFraction * itemScale;
                    currentScale = Math.max(baseScale, currentScale);
                    const stackOffset = i * itemStackDistance;
                    translateY = cardScroll - stackOffset;
                } else {
                    const finalScale = 1 - totalCards * itemScale;
                    currentScale = Math.max(baseScale, finalScale);
                    const finalTranslateY = scrollPerCard - i * itemStackDistance;
                    const releaseScroll = scrollProgress - endScroll;
                    translateY = finalTranslateY + releaseScroll;
                }

                card.style.transform = `translateY(${translateY.toFixed(2)}px) scale(${currentScale.toFixed(3)})`;
                card.style.zIndex = totalCards - i;
            });

            animationFrameStack = requestAnimationFrame(update);
        }

        function startStack() {
            if (!animationFrameStack) update();
        }

        let scrollTimeout;
        window.addEventListener('scroll', () => {
            if (!animationFrameStack) startStack();
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                if (animationFrameStack) cancelAnimationFrame(animationFrameStack);
                animationFrameStack = null;
            }, 120);
        }, { passive: true });

        window.addEventListener('resize', () => {
            if (animationFrameStack) cancelAnimationFrame(animationFrameStack);
            animationFrameStack = null;
            startStack();
        });

        startStack();
    })();

    // --- EFEK SOCIAL LOOP (DIPERHALUS) ---
    (function initSocialLoop() {
        const track = document.querySelector('.logoloop__track');
        if (!track) return;
        const list = track.querySelector('.logoloop__list');
        if (!list) return;

        const computedGap = parseInt(getComputedStyle(list).gap || 0, 10);
        const GAP = isNaN(computedGap) ? 80 : Math.max(40, computedGap);

        const clone = list.cloneNode(true);
        track.appendChild(clone);

        let listWidth = list.scrollWidth + GAP;

        let pos = 0;
        const speed = 0.7; // Kecepatan lebih rendah untuk pergerakan yang mulus

        function recalc() {
            listWidth = list.scrollWidth + GAP;
        }
        window.addEventListener('resize', recalc);

        function loop() {
            pos -= speed;

            if (Math.abs(pos) >= listWidth) {
                pos = 0;
            }

            track.style.transform = `translateX(${pos}px)`;
            requestAnimationFrame(loop);
        }

        recalc();
        requestAnimationFrame(loop);
    })();

});