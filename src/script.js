console.log("Hecho por Simón Rinaudo ^_____^");

const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// --- NAV ---
const navbar = document.querySelector('.navbar');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

const setMenu = (open) => {
    navLinks.classList.toggle('open', open);
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
};

menuToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
document.querySelectorAll('.nav-link, .logo').forEach((a) => a.addEventListener('click', () => setMenu(false)));

const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 30);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// --- ACTIVE LINK ---
const navItems = document.querySelectorAll('.nav-link');
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navItems.forEach((item) => {
            item.classList.toggle('active', item.getAttribute('href') === `#${entry.target.id}`);
        });
    });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => sectionObserver.observe(s));

// --- REVEAL (con escalonado entre hermanos) ---
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('in');
        obs.unobserve(el);
        // Quitar el retardo para que los hover respondan al instante
        setTimeout(() => el.style.removeProperty('--d'), 1400);
    });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

// Índice de cascada para los hijos de grillas
document.querySelectorAll('.stagger').forEach((grid) => {
    [...grid.children].forEach((child, i) => child.style.setProperty('--i', i));
});

revealEls.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    el.style.setProperty('--d', `${Math.min(siblings.indexOf(el), 5) * 0.08}s`);
    revealObserver.observe(el);
});

// --- CONTADORES ---
const counterObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        obs.unobserve(entry.target);
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        const duration = 1600;
        const start = performance.now();
        const tick = (now) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 4);
            el.textContent = `${prefix}${(target * eased).toFixed(decimals)}${suffix}`;
            if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    });
}, { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach((el) => counterObserver.observe(el));

// --- EFECTOS DE PUNTERO (solo escritorio) ---
if (finePointer) {
    const glow = document.querySelector('.cursor-glow');
    window.addEventListener('pointermove', (e) => {
        document.body.classList.add('has-cursor');
        glow.style.left = `${e.clientX}px`;
        glow.style.top = `${e.clientY}px`;
    }, { passive: true });

    // Brillo que sigue el cursor en las tarjetas
    document.querySelectorAll('.card').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    });

    // Inclinación 3D de la foto
    const tilt = document.querySelector('.tilt');
    if (tilt) {
        tilt.addEventListener('pointermove', (e) => {
            const r = tilt.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            tilt.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
        });
        tilt.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
    }

    // Botones magnéticos
    document.querySelectorAll('.magnetic').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
            const r = btn.getBoundingClientRect();
            const x = e.clientX - r.left - r.width / 2;
            const y = e.clientY - r.top - r.height / 2;
            btn.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`;
        });
        btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
}

// --- REELS: miniatura liviana, el video carga recién al hacer click ---
const track = document.querySelector('.reels-track');
const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');

document.querySelectorAll('.reel').forEach((reel) => {
    const id = reel.dataset.id;
    reel.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
    reel.innerHTML = '<span class="play"><i class="fas fa-play"></i></span>';
    reel.addEventListener('click', () => {
        if (reel.classList.contains('playing')) return;
        reel.classList.add('playing');
        reel.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0" title="Reel de Simón Rinaudo"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    });
});

if (track) {
    const step = () => {
        const first = track.querySelector('.reel');
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        return first ? first.getBoundingClientRect().width + gap : track.clientWidth;
    };
    const updateButtons = () => {
        prevBtn.disabled = track.scrollLeft <= 4;
        nextBtn.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    prevBtn.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    nextBtn.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons);
    updateButtons();
}
