const REVEAL_OFFSET = 80;
const NAV_OFFSET = 40;
const FALL_ROUND = 2;
const FALL_SHIFT = 3;
const FIRST_INTEREST = 'lingkungan';
const ARC_STEP = 23;
const ARC_STEP_SMALL = 19;
const SMALL_SCREEN = 800;
const TABLET_SCREEN = 1100;
const TAG_GAP = 38;
const GLOBE_TURN = 3;
const ARC_SPACE_SMALL = 50;
const ARC_SPACE = 70;
const AVATAR_DELAY = 0.08;
const RESTART_DELAY = 10;

const AVATAR_COLOR = {
    'DS': '#1f7a5a',
    'RA': '#2f4fb5',
    'MK': '#8a5a2b',
    'YT': '#d9412b',
    'BW': '#1b1b1f',
    'LH': '#c46a1b',
    'HG': '#2f4fb5',
    'SM': '#1f7a5a',
    'AW': '#6b6862',
    'FN': '#d9412b',
};

const fallPeople = [
    ['DS', 'Dimas Saputra', 'Pengelola bank sampah', 'Jakarta', '0812 3345 1100', 'lingkungan', 'paperCard'],
    ['RA', 'Rina Anggraini', 'Penyuluh kesehatan gigi', 'Jakarta', '0813 2210 4477', 'kesehatan', 'blueCard'],
    ['MK', 'Michael Kurniawan', 'Pengrajin kemasan daur ulang', 'Surabaya', '0811 3030 5521', 'umkm lokal', 'paperCard'],
    ['YT', 'Yuliana Tan', 'Pendiri taman baca warga', 'Bandung', '0822 1100 9087', 'edukasi', 'inkCard'],
    ['BW', 'Bagus Wicaksono', 'Pemilik katering pangan lokal', 'Yogyakarta', '0857 4412 3001', 'umkm lokal', 'paperCard'],
    ['LH', 'Lestari Hapsari', 'Mentor literasi digital', 'Tangerang', '0878 6650 2234', 'teknologi', 'redCard'],
    ['HG', 'Hendra Gunawan', 'Koordinator relawan bencana', 'Bandung', '0812 9090 1212', 'relawan', 'paperCard'],
    ['SM', 'Sinta Maharani', 'Desainer konten edukasi', 'Jakarta', '0819 4545 7788', 'kreatif', 'blueCard'],
    ['AW', 'Andreas Wijaya', 'Fisioterapis komunitas lansia', 'Semarang', '0815 7788 3321', 'kesehatan', 'paperCard'],
    ['FN', 'Fajar Nugroho', 'Inisiator kebun kota', 'Malang', '0813 1122 6655', 'lingkungan', 'inkCard'],
];

const interestData = {
    'lingkungan': {
        name: 'Lingkungan',
        people: ['DS', 'FN', 'MK'],
        text: 'Rekan untuk program pilah sampah, kompos sekolah, atau kebun kota.',
    },
    'edukasi': {
        name: 'Edukasi',
        people: ['YT', 'LH', 'SM'],
        text: 'Cocok diajak mengisi kelas literasi, taman baca, dan bimbingan pelajar.',
    },
    'umkm': {
        name: 'UMKM Lokal',
        people: ['MK', 'BW', 'YT'],
        text: 'Pelaku usaha mikro yang saling mendukung kemasan dan pemasaran lokal.',
    },
    'kesehatan': {
        name: 'Kesehatan',
        people: ['RA', 'AW'],
        text: 'Narasumber penyuluhan gizi, kesehatan remaja, dan bakti sosial warga.',
    },
    'teknologi': {
        name: 'Teknologi',
        people: ['LH', 'DS', 'SM'],
        text: 'Pendamping digitalisasi UMKM, keamanan data, dan pembuatan web komunitas.',
    },
    'relawan': {
        name: 'Relawan',
        people: ['HG', 'YT', 'DS', 'FN'],
        text: 'Jaringan cepat saat sekolah atau warga butuh tenaga aksi sosial.',
    },
    'kreatif': {
        name: 'Kreatif',
        people: ['SM', 'BW', 'MK'],
        text: 'Membantu dokumentasi, desain poster kampanye, dan cerita visual lokal.',
    },
};

let lastFallColumns = 0;

function startWebsite() {
    const allScrollButton = document.querySelectorAll('[data-target]');
    for (let index = 0; index < allScrollButton.length; index++) {
        allScrollButton[index].addEventListener('click', scrollToSection);
    }

    document.querySelector('.menuButton').addEventListener('click', toggleMenu);
    document.addEventListener('keydown', pressEscapeLanding);
    window.addEventListener('scroll', revealOnScroll);
    window.addEventListener('scroll', shadeNav);
    window.addEventListener('resize', handleResize);
    window.addEventListener('load', placeArc);

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(placeArc);
    }

    makeFall();
    watchHeroVisibility();
    makeArcTag();
    pickInterest(FIRST_INTEREST);
    revealOnScroll();
}

function scrollToSection(event) {
    const target = event.currentTarget.getAttribute('data-target');
    const targetEl = document.getElementById(target);
    closeMobileMenu();
    if (targetEl !== null) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
    }
}

function toggleMenu() {
    const menu = document.querySelector('.mobileMenu');
    const button = document.querySelector('.menuButton');
    const isOpen = menu.classList.toggle('openMenu');
    button.setAttribute('aria-expanded', String(isOpen));
}

function closeMobileMenu() {
    const menu = document.querySelector('.mobileMenu');
    const button = document.querySelector('.menuButton');
    menu.classList.remove('openMenu');
    button.setAttribute('aria-expanded', 'false');
}

function pressEscapeLanding(event) {
    if (event.key === 'Escape') {
        closeMobileMenu();
    }
}

function getColumnCount() {
    if (window.innerWidth <= SMALL_SCREEN) {
        return 2;
    }
    if (window.innerWidth <= TABLET_SCREEN) {
        return 4;
    }
    return 6;
}

function handleResize() {
    placeArc();
    if (getColumnCount() !== lastFallColumns) {
        makeFall();
    }
}

function makeFall() {
    const fallDiv = document.querySelector('.fallDiv');
    const totalColumns = getColumnCount();
    lastFallColumns = totalColumns;
    fallDiv.innerHTML = '';

    for (let index = 0; index < totalColumns; index++) {
        const fallColumn = document.createElement('div');
        const fallTrack = document.createElement('div');

        fallColumn.classList.add('fallColumn');
        fallTrack.classList.add('fallTrack');

        for (let round = 0; round < FALL_ROUND; round++) {
            for (let i = 0; i < fallPeople.length; i++) {
                fallTrack.appendChild(makeFallCard(fallPeople[(i + index * FALL_SHIFT) % fallPeople.length]));
            }
        }

        fallColumn.appendChild(fallTrack);
        fallDiv.appendChild(fallColumn);
    }
}

function watchHeroVisibility() {
    const heroSection = document.getElementById('heroSection');
    const fallDiv = document.querySelector('.fallDiv');
    if (typeof IntersectionObserver === 'undefined' || heroSection === null) {
        return;
    }

    const observer = new IntersectionObserver(function(entries) {
        for (let i = 0; i < entries.length; i++) {
            fallDiv.classList.toggle('pausedFall', !entries[i].isIntersecting);
        }
    }, { threshold: 0.05 });

    observer.observe(heroSection);
}

function makeFallCard(person) {
    const fallCard = document.createElement('div');
    const cardTop = document.createElement('div');
    const fallAvatar = document.createElement('span');
    const fallTag = document.createElement('span');
    const fallName = document.createElement('div');
    const fallJob = document.createElement('div');
    const cardBottom = document.createElement('div');
    const fallPhone = document.createElement('span');
    const fallCity = document.createElement('span');

    fallCard.classList.add('fallCard');
    fallCard.classList.add(person[6]);
    cardTop.classList.add('cardTop');
    fallAvatar.classList.add('fallAvatar');
    fallAvatar.textContent = person[0];
    fallAvatar.style.backgroundColor = AVATAR_COLOR[person[0]] || '#1b1b1f';
    fallTag.classList.add('fallTag');
    fallTag.textContent = person[5];
    fallName.classList.add('fallName');
    fallName.textContent = person[1];
    fallJob.classList.add('fallJob');
    fallJob.textContent = person[2];
    cardBottom.classList.add('cardBottom');
    fallPhone.textContent = person[4];
    fallCity.textContent = person[3];

    cardTop.appendChild(fallAvatar);
    cardTop.appendChild(fallTag);
    cardBottom.appendChild(fallPhone);
    cardBottom.appendChild(fallCity);
    fallCard.appendChild(cardTop);
    fallCard.appendChild(fallName);
    fallCard.appendChild(fallJob);
    fallCard.appendChild(cardBottom);
    return fallCard;
}

function shadeNav() {
    const frameNav = document.querySelector('.frameNav');

    if (window.scrollY > NAV_OFFSET) {
        frameNav.classList.add('scrolledNav');
    }
    else {
        frameNav.classList.remove('scrolledNav');
    }
}

function revealOnScroll() {
    const allRevealItem = document.querySelectorAll('.revealItem');

    for (let index = 0; index < allRevealItem.length; index++) {
        const itemTop = allRevealItem[index].getBoundingClientRect().top;

        if (itemTop < window.innerHeight - REVEAL_OFFSET) {
            allRevealItem[index].classList.add('showItem');
        }
    }
}

function makeArcTag() {
    const arcTagDiv = document.querySelector('.arcTagDiv');
    const allName = Object.keys(interestData);

    for (let index = 0; index < allName.length; index++) {
        const arcTag = document.createElement('button');

        arcTag.type = 'button';
        arcTag.classList.add('arcTag');
        arcTag.textContent = interestData[allName[index]].name;
        arcTag.setAttribute('data-interest', allName[index]);
        arcTag.setAttribute('data-index', index);
        arcTag.addEventListener('click', chooseInterest);
        arcTagDiv.appendChild(arcTag);
    }

    placeArc();
}

function placeArc() {
    const outerLine = document.querySelector('.outerLine');
    if (outerLine === null) {
        return;
    }

    const outerSize = outerLine.offsetWidth;
    const allArcTag = document.querySelectorAll('.arcTag');
    const tagRadius = outerSize / 2 + TAG_GAP;
    const smallScreen = window.innerWidth <= SMALL_SCREEN;
    let arcStep = ARC_STEP;

    if (smallScreen) {
        arcStep = ARC_STEP_SMALL;
    }

    for (let index = 0; index < allArcTag.length; index++) {
        const angle = (index - (allArcTag.length - 1) / 2) * arcStep;
        allArcTag[index].setAttribute('data-angle', angle);

        if (smallScreen) {
            allArcTag[index].style.transform = '';
        }
        else {
            allArcTag[index].style.transform = `translate(-50%, -50%) rotate(${angle}deg) translateY(-${tagRadius}px)`;
        }
    }

    if (smallScreen) {
        const tagHeight = document.querySelector('.arcTagDiv').offsetHeight;
        document.querySelector('.arcDiv').style.height = `${outerSize / 2 + tagHeight + ARC_SPACE_SMALL}px`;
    }
    else {
        document.querySelector('.arcDiv').style.height = `${tagRadius + ARC_SPACE}px`;
    }
    moveDot();
}

function moveDot() {
    const outerSize = document.querySelector('.outerLine').offsetWidth;
    const activeTag = document.querySelector('.activeArc');
    let angle = 0;

    if (activeTag !== null) {
        angle = Number(activeTag.getAttribute('data-angle')) || 0;
    }

    document.querySelector('.arcDot').style.transform = `translate(-50%, -50%) rotate(${angle}deg) translateY(-${outerSize / 2}px)`;
    document.querySelector('.globeImage').style.transform = `scale(1.06) rotate(${-angle * GLOBE_TURN}deg)`;
}

function chooseInterest(event) {
    pickInterest(event.currentTarget.getAttribute('data-interest'));
}

function pickInterest(interestName) {
    const interest = interestData[interestName];
    if (interest === undefined) {
        return;
    }

    const allArcTag = document.querySelectorAll('.arcTag');
    const avatarDiv = document.querySelector('.avatarDiv');

    for (let index = 0; index < allArcTag.length; index++) {
        const isCurrent = allArcTag[index].getAttribute('data-interest') === interestName;
        allArcTag[index].classList.toggle('activeArc', isCurrent);
        allArcTag[index].setAttribute('aria-pressed', String(isCurrent));
    }

    document.querySelector('.pilihName').textContent = interest.name;
    document.querySelector('.pilihCount').textContent = `${interest.people.length} orang di jaringanmu`;
    document.querySelector('.pilihText').textContent = interest.text;

    avatarDiv.innerHTML = '';
    for (let index = 0; index < interest.people.length; index++) {
        const code = interest.people[index];
        const avatar = document.createElement('span');
        avatar.classList.add('avatarCircle');
        avatar.textContent = code;
        avatar.style.backgroundColor = AVATAR_COLOR[code] || '#1b1b1f';
        avatar.style.animationDelay = `${index * AVATAR_DELAY}s`;
        avatarDiv.appendChild(avatar);
    }

    const pilihInfo = document.querySelector('.pilihInfo');
    pilihInfo.classList.remove('changeInfo');
    setTimeout(function() {
        pilihInfo.classList.add('changeInfo');
    }, RESTART_DELAY);

    moveDot();
}

startWebsite();
