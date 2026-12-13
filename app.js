const STORAGE_KEY = 'simpulDataV2';
const LEGACY_STORAGE_KEY = 'simpulData';
const SCHEMA_VERSION = 2;
const MAX_REMINDER = 40;
const DIAL_STEP = 24;
const DIAL_RADIUS_DESKTOP = 136;
const DIAL_RADIUS_MOBILE = 118;
const DIAL_MOBILE_BREAKPOINT = 420;
const DIAL_WAIT = 450;
const SWIPE_DISTANCE = 30;
const TAG_SCORE = 3;
const NOTE_SCORE = 2;
const NAME_SCORE = 2;
const JOURNAL_SCORE = 1;
const JOB_SCORE = 1;
const NEVER_DAYS = 999;
const DAY_MS = 86400000;
const WEEK_DAYS = 7;
const MIN_PHONE_DIGITS = 8;
const COUNTRY_CODE = '62';
const QUICK_JOURNAL = 'Sudah disapa kembali.';

const CLOSE_TEXT = ['', 'Baru kenal', 'Kenal baik', 'Dekat'];
const CLOSE_REMIND = { 1: 60, 2: 30, 3: 14 };
const DAY_NAME = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const FULL_MONTH = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const MONTH_NAME = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const TAG_COLOR = ['#1f7a5a', '#2f4fb5', '#d9412b', '#1b1b1f', '#8a5a2b', '#c46a1b', '#6b6862'];
const STATUS_TEXT = {
    'baru': 'Kenalan baru',
    'diskusi': 'Sedang diskusi',
    'mitra': 'Rekan kolaborasi',
};
const LEGACY_STATUS_MAP = {
    'prospek': 'baru',
    'tertarik': 'diskusi',
    'klien': 'mitra',
};

let appData = null;
let storageAvailable = true;
let currentTag = '';
let searchText = '';
let currentStatus = '';
let currentMode = 'list';
let openedContact = '';
let editingContact = '';
let chosenColor = TAG_COLOR[0];
let currentView = 'kenalan';
let dialBusy = false;
let touchStartX = 0;
let suggestIndex = 0;

function makeSampleData() {
    return {
        schemaVersion: SCHEMA_VERSION,
        tags: [
            { id: 'tLingkungan', name: 'lingkungan', color: '#1f7a5a' },
            { id: 'tEdukasi', name: 'edukasi', color: '#2f4fb5' },
            { id: 'tUmkm', name: 'umkm lokal', color: '#8a5a2b' },
            { id: 'tKesehatan', name: 'kesehatan', color: '#d9412b' },
            { id: 'tTeknologi', name: 'teknologi', color: '#1b1b1f' },
            { id: 'tRelawan', name: 'relawan', color: '#c46a1b' },
            { id: 'tKreatif', name: 'kreatif', color: '#6b6862' },
        ],
        contacts: [
            {
                id: 'k1', name: 'Dimas Saputra', job: 'Pengelola bank sampah', city: 'Jakarta', phone: '0812 3345 1100',
                photo: '', via: '', closeness: 3, status: 'mitra', tags: ['tLingkungan', 'tRelawan', 'tTeknologi'],
                notes: 'Koordinator bank sampah RW 05. Rutin mengadakan pelatihan kompos untuk sekolah dan karang taruna tiap akhir pekan.',
                journal: [{ date: daysAgoText(4), text: 'Diskusi rencana kerja sama edukasi pilah sampah di sekolah.' }],
            },
            {
                id: 'k2', name: 'Rina Anggraini', job: 'Penyuluh kesehatan gigi', city: 'Jakarta', phone: '0813 2210 4477',
                photo: '', via: 'k1', closeness: 2, status: 'diskusi', tags: ['tKesehatan', 'tEdukasi'],
                notes: 'Aktif membuat materi penyuluhan kesehatan remaja dan pemeriksaan gratis untuk pelajar.',
                journal: [{ date: daysAgoText(38), text: 'Kenalan saat kegiatan bakti sosial bersama Dimas.' }],
            },
            {
                id: 'k3', name: 'Michael Kurniawan', job: 'Pengrajin kemasan daur ulang', city: 'Surabaya', phone: '0811 3030 5521',
                photo: '', via: '', closeness: 2, status: 'mitra', tags: ['tUmkm', 'tLingkungan', 'tKreatif'],
                notes: 'Memproduksi kemasan kertas daur ulang untuk pelaku UMKM kuliner lokal agar mengurangi plastik sekali pakai.',
                journal: [{ date: daysAgoText(12), text: 'Berbagi sampel kemasan ramah lingkungan untuk bazar siswa.' }],
            },
            {
                id: 'k4', name: 'Yuliana Tan', job: 'Pendiri taman baca warga', city: 'Bandung', phone: '0822 1100 9087',
                photo: '', via: 'k2', closeness: 3, status: 'mitra', tags: ['tEdukasi', 'tRelawan', 'tUmkm'],
                notes: 'Mengelola taman baca gratis dan kelas menulis untuk anak-anak sekitar. Terbuka menerima donasi buku dan relawan pengajar.',
                journal: [{ date: daysAgoText(18), text: 'Koordinasi jadwal donasi buku dan kelas membaca akhir bulan.' }],
            },
            {
                id: 'k5', name: 'Bagus Wicaksono', job: 'Pemilik katering pangan lokal', city: 'Yogyakarta', phone: '0857 4412 3001',
                photo: '', via: 'k3', closeness: 1, status: 'baru', tags: ['tUmkm', 'tKreatif'],
                notes: 'Mengolah bahan pangan dari petani lokal. Sedang mencari mitra kemasan ramah lingkungan dan promosi digital.',
                journal: [{ date: daysAgoText(65), text: 'Bertemu di festival UMKM dan berbagi kontak pemasok bahan.' }],
            },
            {
                id: 'k6', name: 'Lestari Hapsari', job: 'Mentor literasi digital', city: 'Tangerang', phone: '0878 6650 2234',
                photo: '', via: 'k1', closeness: 2, status: 'diskusi', tags: ['tTeknologi', 'tEdukasi'],
                notes: 'Sering melatih pelajar dan pelaku UMKM tentang keamanan data, privasi digital, dan pembuatan web sederhana.',
                journal: [{ date: daysAgoText(15), text: 'Membahas silabus lokakarya keamanan privasi untuk remaja.' }],
            },
            {
                id: 'k7', name: 'Hendra Gunawan', job: 'Koordinator relawan bencana', city: 'Bandung', phone: '0812 9090 1212',
                photo: '', via: 'k4', closeness: 1, status: 'baru', tags: ['tRelawan', 'tKesehatan'],
                notes: 'Memimpin pelatihan tanggap darurat dan penggalangan logistik warga. Lebih cepat dihubungi lewat WhatsApp.',
                journal: [{ date: daysAgoText(70), text: 'Dikenalkan Yuliana saat penggalangan buku dan logistik warga.' }],
            },
            {
                id: 'k8', name: 'Sinta Maharani', job: 'Desainer konten edukasi', city: 'Jakarta', phone: '0819 4545 7788',
                photo: '', via: 'k6', closeness: 2, status: 'diskusi', tags: ['tKreatif', 'tEdukasi', 'tTeknologi'],
                notes: 'Membuat infografis kampanye lingkungan dan literasi digital yang mudah dipahami siswa SMP dan SMA.',
                journal: [{ date: daysAgoText(9), text: 'Diskusi ide poster edukasi pengurangan sampah plastik.' }],
            },
            {
                id: 'k9', name: 'Andreas Wijaya', job: 'Fisioterapis komunitas lansia', city: 'Semarang', phone: '0815 7788 3321',
                photo: '', via: 'k2', closeness: 2, status: 'baru', tags: ['tKesehatan', 'tRelawan'],
                notes: 'Mengadakan kelas senam kebugaran dan konsultasi postur gratis bagi warga dan pelajar.',
                journal: [{ date: daysAgoText(36), text: 'Ngobrol singkat di seminar kesehatan masyarakat.' }],
            },
            {
                id: 'k10', name: 'Fajar Nugroho', job: 'Inisiator kebun kota', city: 'Malang', phone: '0813 1122 6655',
                photo: '', via: 'k3', closeness: 3, status: 'mitra', tags: ['tLingkungan', 'tRelawan'],
                notes: 'Membangun kebun hidroponik warga di lahan sempit. Siap berbagi bibit dan panduan berkebun untuk sekolah.',
                journal: [{ date: daysAgoText(20), text: 'Berdiskusi soal sistem irigasi hemat air untuk kebun sekolah.' }],
            },
        ],
    };
}

function startApp() {
    loadData();

    document.querySelector('.searchInput').addEventListener('input', typeSearch);
    document.querySelector('.clearSearchButton').addEventListener('click', clearSearch);
    document.querySelector('.openContactButton').addEventListener('click', openNewContact);
    document.querySelector('.openTagButton').addEventListener('click', openTagModal);
    document.querySelector('.contactForm').addEventListener('submit', saveContact);
    document.querySelector('.tagForm').addEventListener('submit', addTagFromManager);
    document.querySelector('.newTagButton').addEventListener('click', addTagFromForm);
    document.querySelector('.newTagInput').addEventListener('keydown', pressEnterNewTag);
    document.querySelector('.exportButton').addEventListener('click', exportData);
    document.querySelector('.importButton').addEventListener('click', chooseImportFile);
    document.querySelector('.importInput').addEventListener('change', importData);
    document.querySelector('.resetDemoButton').addEventListener('click', resetDemoData);
    document.querySelector('.detailBackground').addEventListener('click', closeDetail);
    document.addEventListener('keydown', pressEscape);
    document.addEventListener('keydown', pressArrow);
    document.querySelector('.sparkStat').addEventListener('click', openSapaView);
    document.querySelector('.dialNav').addEventListener('wheel', scrollDial, { passive: false });
    document.querySelector('.dialNav').addEventListener('touchstart', startSwipe, { passive: true });
    document.querySelector('.dialNav').addEventListener('touchend', endSwipe, { passive: true });
    document.querySelector('.prevDialButton').addEventListener('click', stepDialPrev);
    document.querySelector('.nextDialButton').addEventListener('click', stepDialNext);
    window.addEventListener('resize', updateDialLayout);

    const allStatusTab = document.querySelectorAll('.statusTab');
    for (let index = 0; index < allStatusTab.length; index++) {
        allStatusTab[index].addEventListener('click', chooseStatus);
    }

    const allModeButton = document.querySelectorAll('.modeButton');
    for (let index = 0; index < allModeButton.length; index++) {
        allModeButton[index].addEventListener('click', chooseMode);
    }

    const allModal = document.querySelectorAll('.modalBackground');
    for (let index = 0; index < allModal.length; index++) {
        allModal[index].addEventListener('click', closeModal);
    }

    makeColorChoice();
    makeDial();
    showEverything();
}

function showStorageNotice(message) {
    const notice = document.querySelector('.storageNotice');
    if (notice === null) {
        return;
    }
    notice.textContent = message;
    notice.style.display = message === '' ? 'none' : 'block';
}

function loadData() {
    let savedData = null;

    try {
        savedData = localStorage.getItem(STORAGE_KEY);
        if (savedData === null) {
            savedData = localStorage.getItem(LEGACY_STORAGE_KEY);
        }
    }
    catch (err) {
        storageAvailable = false;
        showStorageNotice('Penyimpanan browser sedang dibatasi (mode privat). Perubahan aktif selama tab ini terbuka—gunakan menu Data untuk ekspor JSON.');
    }

    if (savedData === null) {
        appData = makeSampleData();
    }
    else {
        try {
            appData = JSON.parse(savedData);
        }
        catch (err) {
            appData = makeSampleData();
            showStorageNotice('Data lama tidak terbaca sehingga dikembalikan ke data contoh.');
        }
    }

    appData = sanitizeAppData(appData);
    saveData();
}

function sanitizeAppData(raw) {
    if (raw === null || typeof raw !== 'object' || !Array.isArray(raw.contacts) || !Array.isArray(raw.tags)) {
        return makeSampleData();
    }

    const cleanTags = [];
    const tagIdMap = {};

    for (let i = 0; i < raw.tags.length; i++) {
        const t = raw.tags[i];
        if (!t || typeof t !== 'object') {
            continue;
        }
        const id = typeof t.id === 'string' && t.id.trim() !== '' ? t.id.trim() : makeId('t');
        const name = typeof t.name === 'string' ? t.name.trim().toLowerCase() : '';
        if (name === '' || tagIdMap[id]) {
            continue;
        }
        const color = typeof t.color === 'string' && /^#[0-9a-fA-F]{3,6}$/.test(t.color.trim())
            ? t.color.trim()
            : TAG_COLOR[cleanTags.length % TAG_COLOR.length];
        cleanTags.push({ id: id, name: name, color: color });
        tagIdMap[id] = true;
    }

    const cleanContacts = [];
    const contactIdMap = {};

    for (let i = 0; i < raw.contacts.length; i++) {
        const c = raw.contacts[i];
        if (!c || typeof c !== 'object') {
            continue;
        }
        const name = typeof c.name === 'string' ? c.name.trim() : '';
        if (name === '') {
            continue;
        }
        const id = typeof c.id === 'string' && c.id.trim() !== '' && !contactIdMap[c.id.trim()]
            ? c.id.trim()
            : makeId('k');
        contactIdMap[id] = true;

        let status = typeof c.status === 'string' ? c.status.trim() : 'baru';
        if (LEGACY_STATUS_MAP[status] !== undefined) {
            status = LEGACY_STATUS_MAP[status];
        }
        if (STATUS_TEXT[status] === undefined) {
            status = 'baru';
        }

        let closeness = Number(c.closeness);
        if (closeness !== 1 && closeness !== 2 && closeness !== 3) {
            closeness = 2;
        }

        const photo = typeof c.photo === 'string' && isValidPhotoUrl(c.photo.trim()) ? c.photo.trim() : '';
        const tags = [];
        if (Array.isArray(c.tags)) {
            for (let j = 0; j < c.tags.length; j++) {
                if (typeof c.tags[j] === 'string' && tagIdMap[c.tags[j]] && tags.indexOf(c.tags[j]) === -1) {
                    tags.push(c.tags[j]);
                }
            }
        }

        const journal = [];
        if (Array.isArray(c.journal)) {
            for (let j = 0; j < c.journal.length; j++) {
                const entry = c.journal[j];
                if (entry && typeof entry.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) && typeof entry.text === 'string' && entry.text.trim() !== '') {
                    journal.push({ date: entry.date, text: entry.text.trim() });
                }
            }
        }

        cleanContacts.push({
            id: id,
            name: name,
            job: typeof c.job === 'string' ? c.job.trim() : '',
            city: typeof c.city === 'string' ? c.city.trim() : '',
            phone: typeof c.phone === 'string' ? c.phone.trim() : '',
            photo: photo,
            via: typeof c.via === 'string' ? c.via.trim() : '',
            closeness: closeness,
            status: status,
            tags: tags,
            notes: typeof c.notes === 'string' ? c.notes.trim() : '',
            journal: journal,
        });
    }

    for (let i = 0; i < cleanContacts.length; i++) {
        if (cleanContacts[i].via !== '' && (!contactIdMap[cleanContacts[i].via] || cleanContacts[i].via === cleanContacts[i].id)) {
            cleanContacts[i].via = '';
        }
    }

    return {
        schemaVersion: SCHEMA_VERSION,
        tags: cleanTags,
        contacts: cleanContacts,
    };
}

function saveData() {
    if (!storageAvailable) {
        updateStorageInfo();
        return;
    }

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
        showStorageNotice('');
    }
    catch (err) {
        storageAvailable = false;
        showStorageNotice('Penyimpanan browser penuh atau dibatasi. Silakan ekspor cadangan JSON di menu Data.');
    }
    updateStorageInfo();
}

function updateStorageInfo() {
    const info = document.querySelector('.storageInfo');
    if (info === null) {
        return;
    }
    const bytes = JSON.stringify(appData).length * 2;
    const kb = Math.max(1, Math.round(bytes / 1024));
    info.textContent = `Tersimpan ${appData.contacts.length} kontak dan ${appData.tags.length} tag (sekitar ${kb} KB di penyimpanan browser).`;
}

function makeId(prefix) {
    return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

function makeElement(tagName, className, text) {
    const element = document.createElement(tagName);

    if (className !== '') {
        element.className = className;
    }
    if (text !== undefined) {
        element.textContent = text;
    }
    return element;
}

function todayText() {
    return daysAgoText(0);
}

function daysAgoText(totalDays) {
    const date = new Date(Date.now() - totalDays * DAY_MS);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}

function daysSince(dateText) {
    const parts = dateText.split('-');
    if (parts.length !== 3) {
        return NEVER_DAYS;
    }
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((today - date) / DAY_MS);
}

function formatDate(dateText) {
    const part = dateText.split('-');
    if (part.length !== 3) {
        return dateText;
    }
    return `${Number(part[2])} ${MONTH_NAME[Number(part[1]) - 1] || ''} ${part[0]}`;
}

function formatMeta(contact) {
    const parts = [];
    if (contact.job !== '') {
        parts.push(contact.job);
    }
    if (contact.city !== '') {
        parts.push(contact.city);
    }
    return parts.join(' · ');
}

function getInitial(name) {
    const words = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
        return '?';
    }
    if (words.length === 1) {
        return words[0].substring(0, 2).toUpperCase();
    }
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

function getAvatarColor(name) {
    let hash = 0;
    const text = String(name || '');
    for (let i = 0; i < text.length; i++) {
        hash = (hash * 31 + text.charCodeAt(i)) % TAG_COLOR.length;
    }
    return TAG_COLOR[Math.abs(hash) % TAG_COLOR.length];
}

function makeAvatar(tagName, className, contact) {
    const avatar = makeElement(tagName, className, getInitial(contact.name));
    avatar.style.backgroundColor = getAvatarColor(contact.name);

    if (contact.photo !== '') {
        const avatarImage = makeElement('img', 'avatarImage');
        avatarImage.src = contact.photo;
        avatarImage.alt = contact.name;
        avatarImage.addEventListener('error', removePhoto);
        avatar.appendChild(avatarImage);
    }
    return avatar;
}

function removePhoto(event) {
    event.currentTarget.remove();
}

function isValidPhotoUrl(url) {
    if (url === '') {
        return true;
    }
    if (/^https?:\/\/\S+$/i.test(url)) {
        return true;
    }
    if (/^[a-zA-Z0-9._/-]+\.(png|jpg|jpeg|webp|svg)$/i.test(url)) {
        return true;
    }
    return false;
}

function cleanPhoneNumber(phone) {
    let digits = String(phone || '').replace(/[^0-9]/g, '');
    if (digits.length < MIN_PHONE_DIGITS) {
        return '';
    }
    if (digits.startsWith('0')) {
        digits = COUNTRY_CODE + digits.slice(1);
    }
    return digits;
}

function findContact(contactId) {
    for (let index = 0; index < appData.contacts.length; index++) {
        if (appData.contacts[index].id === contactId) {
            return appData.contacts[index];
        }
    }
    return null;
}

function findTag(tagId) {
    for (let index = 0; index < appData.tags.length; index++) {
        if (appData.tags[index].id === tagId) {
            return appData.tags[index];
        }
    }
    return null;
}

function countTag(tagId) {
    let total = 0;
    for (let index = 0; index < appData.contacts.length; index++) {
        if (appData.contacts[index].tags.indexOf(tagId) !== -1) {
            total++;
        }
    }
    return total;
}

function getRemindLimit(contact) {
    return CLOSE_REMIND[contact.closeness] || 30;
}

function lastContactDate(contact) {
    let lastDate = '';
    for (let index = 0; index < contact.journal.length; index++) {
        if (contact.journal[index].date > lastDate) {
            lastDate = contact.journal[index].date;
        }
    }
    return lastDate;
}

function getUrgencyRatio(contact) {
    const lastDate = lastContactDate(contact);
    const limit = getRemindLimit(contact);
    if (lastDate === '') {
        return NEVER_DAYS / limit;
    }
    const totalDays = Math.max(0, daysSince(lastDate));
    return totalDays / limit;
}

function lastContactText(contact) {
    const lastDate = lastContactDate(contact);
    if (lastDate === '') {
        return 'Belum ada jurnal';
    }
    const totalDays = daysSince(lastDate);
    if (totalDays <= 0) {
        return 'Disapa hari ini';
    }
    return `Disapa ${totalDays} hari lalu`;
}

function getReminderList() {
    const reminderList = [];

    for (let index = 0; index < appData.contacts.length; index++) {
        const contact = appData.contacts[index];
        const lastDate = lastContactDate(contact);
        const limit = getRemindLimit(contact);
        const totalDays = lastDate === '' ? NEVER_DAYS : daysSince(lastDate);
        const urgency = totalDays / limit;

        if (totalDays > limit) {
            reminderList.push({
                contact: contact,
                totalDays: totalDays,
                limit: limit,
                urgency: urgency,
            });
        }
    }

    reminderList.sort(function(a, b) {
        return b.urgency - a.urgency;
    });
    return reminderList;
}

function getScore(contact) {
    if (currentTag !== '' && contact.tags.indexOf(currentTag) === -1) {
        return 0;
    }
    if (currentStatus !== '' && contact.status !== currentStatus) {
        return 0;
    }
    if (searchText === '') {
        return 1;
    }

    const allWord = searchText.toLowerCase().split(/\s+/);
    let score = 0;

    for (let index = 0; index < allWord.length; index++) {
        const word = allWord[index];
        if (word === '') {
            continue;
        }

        let wordScore = 0;
        for (let i = 0; i < contact.tags.length; i++) {
            const tag = findTag(contact.tags[i]);
            if (tag !== null && tag.name.toLowerCase().indexOf(word) !== -1) {
                wordScore += TAG_SCORE;
            }
        }
        if (contact.notes.toLowerCase().indexOf(word) !== -1) {
            wordScore += NOTE_SCORE;
        }
        for (let i = 0; i < contact.journal.length; i++) {
            if (contact.journal[i].text.toLowerCase().indexOf(word) !== -1) {
                wordScore += JOURNAL_SCORE;
            }
        }
        if (contact.name.toLowerCase().indexOf(word) !== -1) {
            wordScore += NAME_SCORE;
        }
        if (`${contact.job} ${contact.city}`.toLowerCase().indexOf(word) !== -1) {
            wordScore += JOB_SCORE;
        }

        if (wordScore === 0) {
            return 0;
        }
        score += wordScore;
    }
    return score;
}

function getMatchList() {
    const matchList = [];

    for (let index = 0; index < appData.contacts.length; index++) {
        const score = getScore(appData.contacts[index]);
        if (score > 0) {
            matchList.push({ contact: appData.contacts[index], score: score });
        }
    }

    matchList.sort(function(a, b) {
        return b.score - a.score;
    });
    return matchList;
}

function showEverything() {
    const reminderList = getReminderList();
    const matchList = getMatchList();

    showTagFilter();
    showReminder(reminderList);
    showStats(reminderList.length);
    showDate();
    showSuggest();
    showActiveFilter();
    showResultInfo(matchList.length);
    showList(matchList);
    showNetworkGraph(matchList);
    showDialCenter(matchList.length, reminderList.length);
    updateStorageInfo();
}

function showFilteredOnly() {
    const matchList = getMatchList();
    const reminderCount = getReminderList().length;

    showActiveFilter();
    showResultInfo(matchList.length);
    showList(matchList);
    showNetworkGraph(matchList);
    showDialCenter(matchList.length, reminderCount);
}

function showStats(reminderCount) {
    let totalAktif = 0;
    let totalMitra = 0;

    for (let index = 0; index < appData.contacts.length; index++) {
        if (appData.contacts[index].status === 'mitra') {
            totalMitra++;
        }
        else {
            totalAktif++;
        }
    }

    document.querySelector('.totalStat').textContent = appData.contacts.length;
    document.querySelector('.aktifStat').textContent = totalAktif;
    document.querySelector('.mitraStat').textContent = totalMitra;
    document.querySelector('.sapaStat').textContent = reminderCount;
}

function showDate() {
    const today = new Date();
    document.querySelector('.dateText').textContent = `${DAY_NAME[today.getDay()]}, ${today.getDate()} ${FULL_MONTH[today.getMonth()]} ${today.getFullYear()}`;
}

function makeWeekText() {
    let totalWeek = 0;

    for (let index = 0; index < appData.contacts.length; index++) {
        const lastDate = lastContactDate(appData.contacts[index]);
        if (lastDate !== '') {
            const diff = daysSince(lastDate);
            if (diff >= 0 && diff < WEEK_DAYS) {
                totalWeek++;
            }
        }
    }

    if (totalWeek === 0) {
        return 'Minggu ini belum ada yang disapa. Mulai dari satu orang saja.';
    }
    return `Minggu ini kamu sudah menyapa ${totalWeek} orang. Klik nama untuk lihat catatannya.`;
}

function getSuggestList() {
    const suggestList = [];

    for (let index = 0; index < appData.contacts.length; index++) {
        const contact = appData.contacts[index];
        const lastDate = lastContactDate(contact);
        const totalDays = lastDate === '' ? NEVER_DAYS : daysSince(lastDate);
        suggestList.push({
            contact: contact,
            totalDays: totalDays,
            urgency: totalDays / getRemindLimit(contact),
        });
    }

    suggestList.sort(function(a, b) {
        return b.urgency - a.urgency;
    });
    return suggestList;
}

function showSuggest() {
    const suggestCard = document.querySelector('.suggestCard');
    const suggestList = getSuggestList();
    suggestCard.innerHTML = '';

    if (suggestList.length === 0) {
        suggestCard.style.display = 'none';
        return;
    }
    suggestCard.style.display = '';

    if (suggestIndex >= suggestList.length) {
        suggestIndex = 0;
    }

    const item = suggestList[suggestIndex];
    const contact = item.contact;
    const totalDays = item.totalDays;
    const limit = getRemindLimit(contact);
    const suggestPerson = makeElement('div', 'suggestPerson', '');
    const suggestNameDiv = makeElement('div', '', '');
    const suggestAction = makeElement('div', 'suggestAction', '');
    const openButton = makeElement('button', 'textLink', 'Lihat catatan');
    const nextButton = makeElement('button', 'textLink', 'Orang lain ↻');
    let dayText = `${totalDays} hari belum ada kabar (batas ${limit} hari).`;

    if (totalDays === NEVER_DAYS) {
        dayText = 'Belum pernah ada jurnal interaksi.';
    }
    else if (totalDays <= 0) {
        dayText = 'Sudah disapa hari ini.';
    }
    else if (totalDays <= limit) {
        dayText = `Terakhir disapa ${totalDays} hari lalu.`;
    }

    openButton.type = 'button';
    nextButton.type = 'button';

    suggestNameDiv.appendChild(makeElement('div', 'suggestName', contact.name));
    const meta = formatMeta(contact);
    if (meta !== '') {
        suggestNameDiv.appendChild(makeElement('div', 'suggestJob', meta));
    }
    suggestPerson.appendChild(makeAvatar('span', 'suggestInitial', contact));
    suggestPerson.appendChild(suggestNameDiv);

    const validPhone = cleanPhoneNumber(contact.phone);
    if (validPhone !== '') {
        const contactLinks = makeContactLink(contact.phone);
        const whatsappLink = contactLinks.querySelector('.whatsappLink');
        if (whatsappLink !== null) {
            whatsappLink.textContent = 'WhatsApp';
            suggestAction.appendChild(whatsappLink);
        }
    }

    openButton.setAttribute('data-contact', contact.id);
    openButton.addEventListener('click', clickContact);
    nextButton.addEventListener('click', showNextSuggest);
    suggestAction.appendChild(openButton);
    suggestAction.appendChild(nextButton);

    suggestCard.appendChild(makeElement('div', 'suggestLabel', 'Coba sapa hari ini'));
    suggestCard.appendChild(suggestPerson);
    suggestCard.appendChild(makeElement('p', 'suggestDays', dayText));
    suggestCard.appendChild(suggestAction);
}

function showNextSuggest() {
    suggestIndex++;
    showSuggest();
    const card = document.querySelector('.suggestCard');
    card.classList.remove('flipCard');
    setTimeout(function() {
        card.classList.add('flipCard');
    }, 10);
}

function showActiveFilter() {
    const activeFilterDiv = document.querySelector('.activeFilterDiv');
    activeFilterDiv.innerHTML = '';

    const tag = findTag(currentTag);
    if (tag === null) {
        return;
    }

    const chip = makeElement('button', 'activeFilterPill', '');
    chip.type = 'button';
    const dot = makeElement('span', 'tagDot', '');
    dot.style.backgroundColor = tag.color;
    chip.appendChild(dot);
    chip.appendChild(makeElement('span', '', `Tag aktif: ${tag.name}`));
    chip.appendChild(makeElement('span', 'filterCloseX', '✕ Lepas'));
    chip.addEventListener('click', clearTagFilter);
    activeFilterDiv.appendChild(chip);
}

function clearTagFilter() {
    currentTag = '';
    showEverything();
}

function showTagFilter() {
    const tagFilterDiv = document.querySelector('.tagFilterDiv');
    tagFilterDiv.innerHTML = '';

    const allButton = makeElement('button', 'tagFilter', '');
    allButton.type = 'button';
    allButton.setAttribute('data-tag', '');
    allButton.appendChild(makeElement('span', 'tagFilterName', 'Semua orang'));
    allButton.appendChild(makeElement('span', 'tagFilterCount', appData.contacts.length));
    allButton.addEventListener('click', chooseTag);
    if (currentTag === '') {
        allButton.classList.add('activeTag');
    }
    tagFilterDiv.appendChild(allButton);

    for (let index = 0; index < appData.tags.length; index++) {
        const tag = appData.tags[index];
        const tagButton = makeElement('button', 'tagFilter', '');
        const tagDot = makeElement('span', 'tagDot', '');

        tagButton.type = 'button';
        tagDot.style.backgroundColor = tag.color;
        tagButton.setAttribute('data-tag', tag.id);
        tagButton.appendChild(tagDot);
        tagButton.appendChild(makeElement('span', 'tagFilterName', tag.name));
        tagButton.appendChild(makeElement('span', 'tagFilterCount', countTag(tag.id)));
        tagButton.addEventListener('click', chooseTag);

        if (currentTag === tag.id) {
            tagButton.classList.add('activeTag');
        }
        tagFilterDiv.appendChild(tagButton);
    }
}

function showReminder(reminderList) {
    const reminderDiv = document.querySelector('.reminderDiv');
    reminderDiv.innerHTML = '';

    if (reminderList.length === 0) {
        reminderDiv.appendChild(makeElement('p', 'emptyText', 'Semua kenalan masih terjaga sesuai batas kedekatannya.'));
        return;
    }

    const showTotal = Math.min(reminderList.length, MAX_REMINDER);
    for (let index = 0; index < showTotal; index++) {
        const item = reminderList[index];
        const contact = item.contact;
        const reminderItem = makeElement('button', 'reminderItem', '');
        const nameWrap = makeElement('span', 'reminderNameWrap', '');
        const dayText = item.totalDays === NEVER_DAYS
            ? 'belum pernah'
            : `${item.totalDays} hari`;

        reminderItem.type = 'button';
        reminderItem.setAttribute('data-contact', contact.id);
        nameWrap.appendChild(makeElement('span', 'reminderName', contact.name));
        nameWrap.appendChild(makeElement('span', 'reminderSub', `${CLOSE_TEXT[contact.closeness]} · batas ${item.limit} hari`));

        reminderItem.appendChild(makeAvatar('span', 'miniInitial', contact));
        reminderItem.appendChild(nameWrap);
        reminderItem.appendChild(makeElement('span', 'reminderDays', dayText));
        reminderItem.addEventListener('click', clickContact);
        reminderDiv.appendChild(reminderItem);
    }

    if (reminderList.length > MAX_REMINDER) {
        reminderDiv.appendChild(makeElement('p', 'emptyText', `Menampilkan ${MAX_REMINDER} prioritas tertinggi dari total ${reminderList.length} kenalan.`));
    }
}

function showResultInfo(totalMatch) {
    const resultInfo = document.querySelector('.resultInfo');
    const tag = findTag(currentTag);
    let filterText = '';

    if (currentStatus !== '') {
        filterText += ` berstatus ${STATUS_TEXT[currentStatus].toLowerCase()}`;
    }

    if (searchText !== '' && tag !== null) {
        filterText += ` cocok dengan "${searchText}" di tag ${tag.name}`;
    }
    else if (searchText !== '') {
        filterText += ` cocok dengan "${searchText}"`;
    }
    else if (tag !== null) {
        filterText += ` dengan tag ${tag.name}`;
    }

    if (filterText === '') {
        resultInfo.textContent = makeWeekText();
    }
    else {
        resultInfo.textContent = `${totalMatch} orang${filterText}.`;
    }
}

function showList(matchList) {
    const listDiv = document.querySelector('.listDiv');
    listDiv.innerHTML = '';

    if (matchList.length === 0) {
        listDiv.appendChild(makeElement('p', 'emptyText bigEmpty', 'Belum ada orang yang cocok. Coba kata lain, lepas filter, atau tambahkan kenalan baru.'));
        return;
    }

    for (let index = 0; index < matchList.length; index++) {
        const contact = matchList[index].contact;
        const viaContact = findContact(contact.via);
        const contactRow = makeElement('button', 'contactRow', '');
        const rowPerson = makeElement('div', 'rowPerson', '');
        const rowNameDiv = makeElement('div', 'rowNameDiv', '');
        const rowLast = makeElement('div', 'rowLast', '');
        const metaText = formatMeta(contact);

        contactRow.type = 'button';
        rowNameDiv.appendChild(makeElement('div', 'rowName', contact.name));
        if (metaText !== '') {
            rowNameDiv.appendChild(makeElement('div', 'rowJob', metaText));
        }
        rowPerson.appendChild(makeAvatar('span', 'rowInitial', contact));
        rowPerson.appendChild(rowNameDiv);

        rowLast.appendChild(makeElement('div', '', lastContactText(contact)));
        if (viaContact !== null) {
            rowLast.appendChild(makeElement('div', 'viaText', `Lewat ${viaContact.name}`));
        }

        contactRow.appendChild(rowPerson);
        contactRow.appendChild(makeTagChipDiv(contact.tags));
        contactRow.appendChild(makeStatusBadge(contact.status));
        contactRow.appendChild(rowLast);
        contactRow.appendChild(makeElement('span', 'rowArrow', '→'));

        contactRow.setAttribute('data-contact', contact.id);
        contactRow.addEventListener('click', clickContact);
        listDiv.appendChild(contactRow);
    }
}

function showNetworkGraph(matchList) {
    const svg = document.querySelector('.simpulGraph');
    if (svg === null) {
        return;
    }

    const ns = 'http://www.w3.org/2000/svg';
    while (svg.firstChild) {
        svg.removeChild(svg.firstChild);
    }

    if (matchList.length === 0) {
        const emptyLabel = document.createElementNS(ns, 'text');
        emptyLabel.setAttribute('x', '440');
        emptyLabel.setAttribute('y', '240');
        emptyLabel.setAttribute('text-anchor', 'middle');
        emptyLabel.setAttribute('fill', '#5b5850');
        emptyLabel.setAttribute('font-size', '15');
        emptyLabel.textContent = 'Belum ada simpul yang cocok dengan filter saat ini.';
        svg.appendChild(emptyLabel);
        return;
    }

    const contacts = [];
    const idLookup = {};
    const outDegree = {};

    for (let i = 0; i < matchList.length; i++) {
        const c = matchList[i].contact;
        contacts.push(c);
        idLookup[c.id] = c;
        outDegree[c.id] = 0;
    }

    for (let i = 0; i < contacts.length; i++) {
        if (contacts[i].via !== '' && idLookup[contacts[i].via] !== undefined) {
            outDegree[contacts[i].via]++;
        }
    }

    const roots = [];
    const children = [];
    for (let i = 0; i < contacts.length; i++) {
        if (contacts[i].via === '' || idLookup[contacts[i].via] === undefined) {
            roots.push(contacts[i]);
        }
        else {
            children.push(contacts[i]);
        }
    }

    const cx = 440;
    const cy = 240;
    const positions = {};

    for (let i = 0; i < roots.length; i++) {
        const angle = (i / Math.max(1, roots.length)) * Math.PI * 2 - Math.PI / 2;
        const rx = roots.length === 1 ? 0 : 125;
        const ry = roots.length === 1 ? 0 : 85;
        positions[roots[i].id] = {
            x: cx + Math.cos(angle) * rx,
            y: cy + Math.sin(angle) * ry,
        };
    }

    for (let i = 0; i < children.length; i++) {
        const angle = (i / Math.max(1, children.length)) * Math.PI * 2 - Math.PI / 3;
        positions[children[i].id] = {
            x: cx + Math.cos(angle) * 320,
            y: cy + Math.sin(angle) * 175,
        };
    }

    const defs = document.createElementNS(ns, 'defs');
    const marker = document.createElementNS(ns, 'marker');
    marker.setAttribute('id', 'simpulArrow');
    marker.setAttribute('viewBox', '0 0 10 10');
    marker.setAttribute('refX', '8');
    marker.setAttribute('refY', '5');
    marker.setAttribute('markerWidth', '6');
    marker.setAttribute('markerHeight', '6');
    marker.setAttribute('orient', 'auto-start-reverse');
    const arrowPath = document.createElementNS(ns, 'path');
    arrowPath.setAttribute('d', 'M 0 1 L 10 5 L 0 9 z');
    arrowPath.setAttribute('fill', '#8a8578');
    marker.appendChild(arrowPath);
    defs.appendChild(marker);
    svg.appendChild(defs);

    const edgeGroup = document.createElementNS(ns, 'g');
    for (let i = 0; i < contacts.length; i++) {
        const target = contacts[i];
        if (target.via === '' || positions[target.via] === undefined) {
            continue;
        }
        const from = positions[target.via];
        const to = positions[target.id];
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = Math.hypot(dx, dy) || 1;
        const rStart = 20 + Math.min(10, outDegree[target.via] * 4);
        const rEnd = 24 + Math.min(10, outDegree[target.id] * 4);

        const line = document.createElementNS(ns, 'line');
        line.setAttribute('x1', String(from.x + (dx / dist) * rStart));
        line.setAttribute('y1', String(from.y + (dy / dist) * rStart));
        line.setAttribute('x2', String(to.x - (dx / dist) * rEnd));
        line.setAttribute('y2', String(to.y - (dy / dist) * rEnd));
        line.setAttribute('stroke', '#b9ad8f');
        line.setAttribute('stroke-width', '2');
        line.setAttribute('marker-end', 'url(#simpulArrow)');
        edgeGroup.appendChild(line);
    }
    svg.appendChild(edgeGroup);

    const nodeGroup = document.createElementNS(ns, 'g');
    for (let i = 0; i < contacts.length; i++) {
        const contact = contacts[i];
        const pos = positions[contact.id];
        const radius = 20 + Math.min(10, outDegree[contact.id] * 4);
        const urgency = getUrgencyRatio(contact);
        let ringColor = '#1f7a5a';
        if (urgency >= 1) {
            ringColor = '#d9412b';
        }
        else if (urgency >= 0.75) {
            ringColor = '#c46a1b';
        }

        const g = document.createElementNS(ns, 'g');
        g.setAttribute('class', 'graphNode');
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', `Buka detail ${contact.name}`);
        g.setAttribute('data-contact', contact.id);
        g.addEventListener('click', clickContact);
        g.addEventListener('keydown', pressEnterGraphNode);

        const outerRing = document.createElementNS(ns, 'circle');
        outerRing.setAttribute('cx', String(pos.x));
        outerRing.setAttribute('cy', String(pos.y));
        outerRing.setAttribute('r', String(radius + 4));
        outerRing.setAttribute('fill', '#fbf8ef');
        outerRing.setAttribute('stroke', ringColor);
        outerRing.setAttribute('stroke-width', '3');

        const circle = document.createElementNS(ns, 'circle');
        circle.setAttribute('cx', String(pos.x));
        circle.setAttribute('cy', String(pos.y));
        circle.setAttribute('r', String(radius));
        circle.setAttribute('fill', getAvatarColor(contact.name));

        const initialText = document.createElementNS(ns, 'text');
        initialText.setAttribute('x', String(pos.x));
        initialText.setAttribute('y', String(pos.y + 5));
        initialText.setAttribute('text-anchor', 'middle');
        initialText.setAttribute('fill', '#ffffff');
        initialText.setAttribute('font-size', '13');
        initialText.setAttribute('font-weight', '700');
        initialText.textContent = getInitial(contact.name);

        const shortName = contact.name.split(/\s+/)[0];
        const nameText = document.createElementNS(ns, 'text');
        nameText.setAttribute('x', String(pos.x));
        nameText.setAttribute('y', String(pos.y + radius + 20));
        nameText.setAttribute('text-anchor', 'middle');
        nameText.setAttribute('fill', '#1b1b1f');
        nameText.setAttribute('font-size', '12');
        nameText.setAttribute('font-weight', '600');
        nameText.textContent = shortName;

        g.appendChild(outerRing);
        g.appendChild(circle);
        g.appendChild(initialText);
        g.appendChild(nameText);
        nodeGroup.appendChild(g);
    }
    svg.appendChild(nodeGroup);
}

function pressEnterGraphNode(event) {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDetail(event.currentTarget.getAttribute('data-contact'));
    }
}

function chooseMode(event) {
    const mode = event.currentTarget.getAttribute('data-mode');
    currentMode = mode;

    const allButtons = document.querySelectorAll('.modeButton');
    for (let i = 0; i < allButtons.length; i++) {
        allButtons[i].classList.toggle('activeMode', allButtons[i].getAttribute('data-mode') === mode);
    }

    document.querySelector('.listContainer').hidden = mode !== 'list';
    document.querySelector('.graphContainer').hidden = mode !== 'graph';
}

function makeStatusBadge(status) {
    return makeElement('span', `statusBadge ${status}Badge`, STATUS_TEXT[status] || STATUS_TEXT.baru);
}

function makeTagChipDiv(tagIdList) {
    const tagChipDiv = makeElement('div', 'tagChipDiv', '');

    for (let index = 0; index < tagIdList.length; index++) {
        const tag = findTag(tagIdList[index]);
        if (tag === null) {
            continue;
        }

        const tagChip = makeElement('span', 'tagChip', tag.name);
        tagChip.style.borderColor = tag.color;
        tagChip.style.color = tag.color;
        tagChipDiv.appendChild(tagChip);
    }
    return tagChipDiv;
}

function typeSearch(event) {
    searchText = event.currentTarget.value.trim();
    showView('kenalan');
    document.querySelector('.searchDiv').classList.toggle('filledSearch', searchText !== '');
    showFilteredOnly();
}

function clearSearch() {
    document.querySelector('.searchInput').value = '';
    document.querySelector('.searchDiv').classList.remove('filledSearch');
    searchText = '';
    showFilteredOnly();
}

function chooseTag(event) {
    const tagId = event.currentTarget.getAttribute('data-tag');

    if (currentTag === tagId) {
        currentTag = '';
    }
    else {
        currentTag = tagId;
    }
    showEverything();
    showView('kenalan');
}

function chooseStatus(event) {
    const allStatusTab = document.querySelectorAll('.statusTab');
    currentStatus = event.currentTarget.getAttribute('data-status');

    for (let index = 0; index < allStatusTab.length; index++) {
        allStatusTab[index].classList.remove('activeStatus');
    }
    event.currentTarget.classList.add('activeStatus');

    showFilteredOnly();
}

function clickContact(event) {
    openDetail(event.currentTarget.getAttribute('data-contact'));
}

function openDetail(contactId) {
    const contact = findContact(contactId);
    if (contact === null) {
        return;
    }

    const detailContent = document.querySelector('.detailContent');
    const viaContact = findContact(contact.via);

    openedContact = contactId;
    detailContent.innerHTML = '';

    const detailTop = makeElement('div', 'detailTop', '');
    detailTop.appendChild(makeAvatar('div', 'detailInitial', contact));
    detailTop.appendChild(makeStatusBadge(contact.status));
    detailTop.appendChild(makeElement('div', 'closeLabel', `${CLOSE_TEXT[contact.closeness]} · ${getRemindLimit(contact)} hr`));
    detailContent.appendChild(detailTop);

    detailContent.appendChild(makeElement('h2', 'detailName', contact.name));
    const metaText = formatMeta(contact);
    if (metaText !== '') {
        detailContent.appendChild(makeElement('p', 'detailJob', metaText));
    }

    if (contact.phone !== '') {
        detailContent.appendChild(makeElement('p', 'detailPhone', contact.phone));
        const links = makeContactLink(contact.phone);
        if (links !== null) {
            detailContent.appendChild(links);
        }
    }
    detailContent.appendChild(makeTagChipDiv(contact.tags));

    const viaBox = makeElement('div', 'detailBox', '');
    viaBox.appendChild(makeElement('div', 'detailLabel', 'Siapa yang mengenalkan'));
    if (viaContact !== null) {
        viaBox.appendChild(makeElement('p', 'detailSmall', 'Dikenalkan oleh'));
        viaBox.appendChild(makePersonLink(viaContact));
    }
    else {
        viaBox.appendChild(makeElement('p', 'detailSmall', 'Kenal langsung, tanpa perantara.'));
    }

    const introducedList = [];
    for (let index = 0; index < appData.contacts.length; index++) {
        if (appData.contacts[index].via === contactId) {
            introducedList.push(appData.contacts[index]);
        }
    }
    if (introducedList.length > 0) {
        viaBox.appendChild(makeElement('p', 'detailSmall', 'Pernah mengenalkanmu ke'));
        for (let index = 0; index < introducedList.length; index++) {
            viaBox.appendChild(makePersonLink(introducedList[index]));
        }
    }
    detailContent.appendChild(viaBox);

    const noteBox = makeElement('div', 'detailBox', '');
    const noteText = contact.notes === '' ? 'Belum ada catatan.' : contact.notes;
    noteBox.appendChild(makeElement('div', 'detailLabel', 'Catatan'));
    noteBox.appendChild(makeElement('p', 'detailNote', noteText));
    detailContent.appendChild(noteBox);

    const journalBox = makeElement('div', 'detailBox', '');
    journalBox.appendChild(makeElement('div', 'detailLabel', 'Jurnal obrolan'));

    const journalForm = makeElement('div', 'journalForm', '');
    const dateInput = makeElement('input', 'formInput journalDate', undefined);
    const textInput = makeElement('textarea', 'formInput journalText', undefined);
    const journalWarning = makeElement('p', 'formWarning journalWarning', '');
    const journalButton = makeElement('button', 'mainButton smallButton', 'Simpan jurnal');
    const quickButton = makeElement('button', 'lineButton smallButton', 'Sudah disapa hari ini');
    const journalButtonDiv = makeElement('div', 'journalButtonDiv', '');

    dateInput.type = 'date';
    dateInput.value = todayText();
    dateInput.max = todayText();
    textInput.rows = 3;
    textInput.placeholder = 'Apa yang kalian bicarakan hari ini?';
    journalButton.type = 'button';
    quickButton.type = 'button';
    journalButton.addEventListener('click', addJournal);
    quickButton.addEventListener('click', addQuickJournal);
    journalButtonDiv.appendChild(journalButton);
    journalButtonDiv.appendChild(quickButton);

    journalForm.appendChild(dateInput);
    journalForm.appendChild(textInput);
    journalForm.appendChild(journalWarning);
    journalForm.appendChild(journalButtonDiv);
    journalBox.appendChild(journalForm);
    journalBox.appendChild(makeJournalList(contact));
    detailContent.appendChild(journalBox);

    const actionDiv = makeElement('div', 'detailAction', '');
    const editButton = makeElement('button', 'lineButton smallButton', 'Ubah data');
    const deleteButton = makeElement('button', 'textButton', 'Hapus kontak');
    editButton.type = 'button';
    deleteButton.type = 'button';
    editButton.addEventListener('click', openEditContact);
    deleteButton.addEventListener('click', deleteContact);
    actionDiv.appendChild(editButton);
    actionDiv.appendChild(deleteButton);
    detailContent.appendChild(actionDiv);

    document.querySelector('.detailBackground').classList.add('showDetail');
    document.querySelector('.detailPanel').scrollTop = 0;
}

function makeContactLink(phone) {
    const phoneNumber = cleanPhoneNumber(phone);
    if (phoneNumber === '') {
        return null;
    }

    const contactLinkDiv = makeElement('div', 'contactLinkDiv', '');
    const whatsappLink = makeElement('a', 'contactLink whatsappLink', 'Chat WhatsApp');
    const callLink = makeElement('a', 'contactLink', 'Telepon');

    whatsappLink.href = `https://wa.me/${phoneNumber}`;
    whatsappLink.target = '_blank';
    whatsappLink.rel = 'noopener noreferrer';
    callLink.href = `tel:+${phoneNumber}`;

    contactLinkDiv.appendChild(whatsappLink);
    contactLinkDiv.appendChild(callLink);
    return contactLinkDiv;
}

function makePersonLink(contact) {
    const personLink = makeElement('button', 'personLink', '');

    personLink.type = 'button';
    personLink.setAttribute('data-contact', contact.id);
    personLink.appendChild(makeAvatar('span', 'miniInitial', contact));
    personLink.appendChild(makeElement('span', '', contact.name));
    personLink.addEventListener('click', clickContact);
    return personLink;
}

function makeJournalList(contact) {
    const journalList = makeElement('div', 'journalList', '');
    const indexedJournal = [];

    for (let i = 0; i < contact.journal.length; i++) {
        indexedJournal.push({ entry: contact.journal[i], idx: i });
    }
    indexedJournal.sort(function(a, b) {
        if (b.entry.date > a.entry.date) {
            return 1;
        }
        if (b.entry.date < a.entry.date) {
            return -1;
        }
        return b.idx - a.idx;
    });

    if (indexedJournal.length === 0) {
        journalList.appendChild(makeElement('p', 'emptyText', 'Belum ada jurnal. Tulis obrolan terakhir kalian.'));
    }

    for (let index = 0; index < indexedJournal.length; index++) {
        const journalItem = makeElement('div', 'journalItem', '');
        const journalTop = makeElement('div', 'journalTop', '');
        const removeButton = makeElement('button', 'textButton', 'hapus');

        removeButton.type = 'button';
        removeButton.setAttribute('data-index', String(indexedJournal[index].idx));
        removeButton.addEventListener('click', deleteJournal);

        journalTop.appendChild(makeElement('span', 'journalDateText', formatDate(indexedJournal[index].entry.date)));
        journalTop.appendChild(removeButton);
        journalItem.appendChild(journalTop);
        journalItem.appendChild(makeElement('p', 'journalItemText', indexedJournal[index].entry.text));
        journalList.appendChild(journalItem);
    }
    return journalList;
}

function addJournal() {
    const contact = findContact(openedContact);
    if (contact === null) {
        return;
    }

    const dateValue = document.querySelector('.journalDate').value;
    const textValue = document.querySelector('.journalText').value.trim();
    const warning = document.querySelector('.journalWarning');

    if (dateValue === '') {
        warning.textContent = 'Tanggal jurnal belum dipilih.';
        return;
    }
    if (dateValue > todayText()) {
        warning.textContent = 'Tanggal jurnal tidak boleh melebihi hari ini.';
        return;
    }
    if (textValue === '') {
        warning.textContent = 'Isi catatan obrolan belum ditulis.';
        document.querySelector('.journalText').focus();
        return;
    }

    warning.textContent = '';
    contact.journal.push({ date: dateValue, text: textValue });
    saveData();
    showEverything();
    openDetail(openedContact);
}

function addQuickJournal() {
    const contact = findContact(openedContact);
    if (contact === null) {
        return;
    }

    contact.journal.push({ date: todayText(), text: QUICK_JOURNAL });
    saveData();
    showEverything();
    openDetail(openedContact);
}

function deleteJournal(event) {
    const contact = findContact(openedContact);
    if (contact === null) {
        return;
    }
    const journalIndex = Number(event.currentTarget.getAttribute('data-index'));

    if (confirm('Hapus catatan jurnal ini?')) {
        contact.journal.splice(journalIndex, 1);
        saveData();
        showEverything();
        openDetail(openedContact);
    }
}

function hideDetailPanel() {
    document.querySelector('.detailBackground').classList.remove('showDetail');
    openedContact = '';
}

function closeDetail(event) {
    const detailBackground = document.querySelector('.detailBackground');
    if (event.target === detailBackground || event.target.classList.contains('closeDetailButton')) {
        hideDetailPanel();
    }
}

function deleteContact() {
    const contact = findContact(openedContact);
    if (contact === null) {
        return;
    }

    if (!confirm(`Hapus ${contact.name} beserta semua jurnalnya?`)) {
        return;
    }

    for (let index = 0; index < appData.contacts.length; index++) {
        if (appData.contacts[index].via === contact.id) {
            appData.contacts[index].via = '';
        }
    }
    appData.contacts.splice(appData.contacts.indexOf(contact), 1);
    saveData();

    hideDetailPanel();
    showEverything();
}

function openNewContact() {
    editingContact = '';
    document.querySelector('.contactModal .modalTitle').textContent = 'Tambah kontak';
    document.querySelector('.nameInput').value = '';
    document.querySelector('.jobInput').value = '';
    document.querySelector('.cityInput').value = '';
    document.querySelector('.phoneInput').value = '';
    document.querySelector('.photoInput').value = '';
    document.querySelector('.closeInput').value = '2';
    document.querySelector('.statusInput').value = 'baru';
    document.querySelector('.noteInput').value = '';

    makeViaOption('');
    makeTagChoice([]);
    openModal('.contactModal');
}

function openEditContact() {
    const contact = findContact(openedContact);
    if (contact === null) {
        return;
    }

    editingContact = contact.id;
    document.querySelector('.contactModal .modalTitle').textContent = 'Ubah data kontak';
    document.querySelector('.nameInput').value = contact.name;
    document.querySelector('.jobInput').value = contact.job;
    document.querySelector('.cityInput').value = contact.city;
    document.querySelector('.phoneInput').value = contact.phone;
    document.querySelector('.photoInput').value = contact.photo;
    document.querySelector('.closeInput').value = String(contact.closeness);
    document.querySelector('.statusInput').value = contact.status;
    document.querySelector('.noteInput').value = contact.notes;

    makeViaOption(contact.via);
    makeTagChoice(contact.tags);
    hideDetailPanel();
    openModal('.contactModal');
}

function createsCycle(candidateId, targetId) {
    if (targetId === '') {
        return false;
    }
    let cursor = candidateId;
    const visited = {};

    while (cursor !== '' && !visited[cursor]) {
        if (cursor === targetId) {
            return true;
        }
        visited[cursor] = true;
        const person = findContact(cursor);
        cursor = person !== null ? person.via : '';
    }
    return false;
}

function makeViaOption(selectedId) {
    const viaInput = document.querySelector('.viaInput');
    viaInput.innerHTML = '';

    const emptyOption = makeElement('option', '', 'Kenal langsung');
    emptyOption.value = '';
    viaInput.appendChild(emptyOption);

    for (let index = 0; index < appData.contacts.length; index++) {
        const contact = appData.contacts[index];
        if (contact.id === editingContact || createsCycle(contact.id, editingContact)) {
            continue;
        }

        const option = makeElement('option', '', contact.name);
        option.value = contact.id;
        viaInput.appendChild(option);
    }
    viaInput.value = selectedId;
}

function makeTagChoice(checkedList) {
    const tagChoiceDiv = document.querySelector('.tagChoiceDiv');
    tagChoiceDiv.innerHTML = '';

    for (let index = 0; index < appData.tags.length; index++) {
        const tag = appData.tags[index];
        const tagChoice = makeElement('label', 'tagChoice', '');
        const checkBox = makeElement('input', '', undefined);

        checkBox.type = 'checkbox';
        checkBox.value = tag.id;
        checkBox.checked = checkedList.indexOf(tag.id) !== -1;
        checkBox.addEventListener('change', changeTagChoice);
        tagChoice.style.borderColor = tag.color;
        tagChoice.setAttribute('data-color', tag.color);
        tagChoice.appendChild(checkBox);
        tagChoice.appendChild(makeElement('span', '', tag.name));
        tagChoiceDiv.appendChild(tagChoice);
        paintTagChoice(tagChoice);
    }
}

function changeTagChoice(event) {
    paintTagChoice(event.currentTarget.parentElement);
}

function paintTagChoice(tagChoice) {
    const tagColor = tagChoice.getAttribute('data-color');

    if (tagChoice.querySelector('input').checked) {
        tagChoice.style.backgroundColor = tagColor;
        tagChoice.style.color = '#ffffff';
    }
    else {
        tagChoice.style.backgroundColor = 'transparent';
        tagChoice.style.color = tagColor;
    }
}

function getCheckedTag() {
    const allCheckBox = document.querySelectorAll('.tagChoiceDiv input');
    const checkedList = [];

    for (let index = 0; index < allCheckBox.length; index++) {
        if (allCheckBox[index].checked) {
            checkedList.push(allCheckBox[index].value);
        }
    }
    return checkedList;
}

function createTag(tagName, tagColor) {
    const cleanName = tagName.trim().replace(/^#+/, '').toLowerCase();

    if (cleanName === '') {
        return 'Nama tag masih kosong.';
    }
    for (let index = 0; index < appData.tags.length; index++) {
        if (appData.tags[index].name === cleanName) {
            return `Tag "${cleanName}" sudah ada.`;
        }
    }

    appData.tags.push({ id: makeId('t'), name: cleanName, color: tagColor });
    saveData();
    return '';
}

function pressEnterNewTag(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        addTagFromForm();
    }
}

function addTagFromForm() {
    const newTagInput = document.querySelector('.newTagInput');
    const checkedList = getCheckedTag();
    const tagColor = TAG_COLOR[appData.tags.length % TAG_COLOR.length];
    const warning = createTag(newTagInput.value, tagColor);

    document.querySelector('.contactModal .formWarning').textContent = warning;
    if (warning !== '') {
        return;
    }

    checkedList.push(appData.tags[appData.tags.length - 1].id);
    newTagInput.value = '';
    makeTagChoice(checkedList);
    showTagFilter();
}

function saveContact(event) {
    event.preventDefault();
    const nameValue = document.querySelector('.nameInput').value.trim();
    const photoValue = document.querySelector('.photoInput').value.trim();
    const warning = document.querySelector('.contactModal .formWarning');

    if (nameValue === '') {
        warning.textContent = 'Namanya belum diisi.';
        document.querySelector('.nameInput').focus();
        return;
    }
    if (!isValidPhotoUrl(photoValue)) {
        warning.textContent = 'Link foto harus diawali https:// atau http:// (atau kosongkan).';
        document.querySelector('.photoInput').focus();
        return;
    }

    let contact = findContact(editingContact);
    if (contact === null) {
        contact = { id: makeId('k'), journal: [] };
        appData.contacts.push(contact);
    }

    contact.name = nameValue;
    contact.job = document.querySelector('.jobInput').value.trim();
    contact.city = document.querySelector('.cityInput').value.trim();
    contact.phone = document.querySelector('.phoneInput').value.trim();
    contact.photo = photoValue;
    contact.via = document.querySelector('.viaInput').value;
    contact.closeness = Number(document.querySelector('.closeInput').value);
    contact.status = document.querySelector('.statusInput').value;
    contact.tags = getCheckedTag();
    contact.notes = document.querySelector('.noteInput').value.trim();

    saveData();
    closeAllModal();
    showEverything();
    openDetail(contact.id);
}

function openTagModal() {
    document.querySelector('.tagNameInput').value = '';
    document.querySelector('.tagWarning').textContent = '';
    showTagManager();
    openModal('.tagModal');
}

function makeColorChoice() {
    const colorChoiceDiv = document.querySelector('.colorChoiceDiv');

    for (let index = 0; index < TAG_COLOR.length; index++) {
        const colorButton = makeElement('button', 'colorButton', '');
        colorButton.type = 'button';
        colorButton.setAttribute('aria-label', `Pilih warna ${index + 1}`);
        colorButton.style.backgroundColor = TAG_COLOR[index];
        colorButton.setAttribute('data-color', TAG_COLOR[index]);
        colorButton.addEventListener('click', chooseColor);

        if (index === 0) {
            colorButton.classList.add('activeColor');
        }
        colorChoiceDiv.appendChild(colorButton);
    }
}

function chooseColor(event) {
    const allColorButton = document.querySelectorAll('.colorButton');

    for (let index = 0; index < allColorButton.length; index++) {
        allColorButton[index].classList.remove('activeColor');
    }
    event.currentTarget.classList.add('activeColor');
    chosenColor = event.currentTarget.getAttribute('data-color');
}

function showTagManager() {
    const tagManageDiv = document.querySelector('.tagManageDiv');
    tagManageDiv.innerHTML = '';

    for (let index = 0; index < appData.tags.length; index++) {
        const tag = appData.tags[index];
        const tagRow = makeElement('div', 'tagRow', '');
        const tagDot = makeElement('span', 'tagDot', '');
        const removeButton = makeElement('button', 'textButton', 'hapus');

        removeButton.type = 'button';
        tagDot.style.backgroundColor = tag.color;
        removeButton.setAttribute('data-tag', tag.id);
        removeButton.addEventListener('click', deleteTag);

        tagRow.appendChild(tagDot);
        tagRow.appendChild(makeElement('span', 'tagRowName', tag.name));
        tagRow.appendChild(makeElement('span', 'tagRowCount', `${countTag(tag.id)} orang`));
        tagRow.appendChild(removeButton);
        tagManageDiv.appendChild(tagRow);
    }
}

function addTagFromManager(event) {
    event.preventDefault();
    const tagNameInput = document.querySelector('.tagNameInput');
    const warning = createTag(tagNameInput.value, chosenColor);

    document.querySelector('.tagWarning').textContent = warning;
    if (warning === '') {
        tagNameInput.value = '';
        showTagManager();
        showTagFilter();
    }
}

function deleteTag(event) {
    const tagId = event.currentTarget.getAttribute('data-tag');
    const tag = findTag(tagId);
    if (tag === null) {
        return;
    }

    if (!confirm(`Hapus tag "${tag.name}"? Tag ini akan dilepas dari ${countTag(tagId)} orang.`)) {
        return;
    }

    for (let index = 0; index < appData.contacts.length; index++) {
        const tagIndex = appData.contacts[index].tags.indexOf(tagId);
        if (tagIndex !== -1) {
            appData.contacts[index].tags.splice(tagIndex, 1);
        }
    }
    appData.tags.splice(appData.tags.indexOf(tag), 1);

    if (currentTag === tagId) {
        currentTag = '';
    }
    saveData();
    showTagManager();
    showEverything();
}

function openModal(modalName) {
    const warning = document.querySelector(`${modalName} .formWarning`);
    if (warning !== null) {
        warning.textContent = '';
    }
    document.querySelector(modalName).classList.add('showModal');
    document.body.style.overflow = 'hidden';
}

function closeModal(event) {
    if (event.target === event.currentTarget || event.target.classList.contains('closeModalButton')) {
        closeAllModal();
    }
}

function closeAllModal() {
    const allModal = document.querySelectorAll('.modalBackground');

    for (let index = 0; index < allModal.length; index++) {
        allModal[index].classList.remove('showModal');
    }
    document.body.style.overflow = '';
}

function getDialRadius() {
    return window.innerWidth <= DIAL_MOBILE_BREAKPOINT ? DIAL_RADIUS_MOBILE : DIAL_RADIUS_DESKTOP;
}

function updateDialLayout() {
    const allDialItem = document.querySelectorAll('.dialItem');
    const radius = getDialRadius();

    for (let index = 0; index < allDialItem.length; index++) {
        const angle = index * DIAL_STEP;
        allDialItem[index].setAttribute('data-angle', String(angle));
        allDialItem[index].style.transform = `translate(-50%, -50%) rotate(${angle}deg) translateY(-${radius}px)`;
    }
}

function makeDial() {
    const allDialItem = document.querySelectorAll('.dialItem');
    for (let index = 0; index < allDialItem.length; index++) {
        allDialItem[index].addEventListener('click', chooseView);
    }
    updateDialLayout();
    showView(currentView);
}

function chooseView(event) {
    showView(event.currentTarget.getAttribute('data-view'));
}

function openSapaView() {
    showView('sapa');
}

function stepDialPrev() {
    moveDial(-1);
}

function stepDialNext() {
    moveDial(1);
}

function showView(viewName) {
    const allViewPanel = document.querySelectorAll('.viewPanel');
    const allDialItem = document.querySelectorAll('.dialItem');
    let angle = 0;
    let activeIndex = 0;

    for (let index = 0; index < allViewPanel.length; index++) {
        allViewPanel[index].classList.toggle('activeView', allViewPanel[index].getAttribute('data-view') === viewName);
    }

    for (let index = 0; index < allDialItem.length; index++) {
        const isCurrent = allDialItem[index].getAttribute('data-view') === viewName;
        allDialItem[index].classList.toggle('activeDial', isCurrent);
        if (isCurrent) {
            allDialItem[index].setAttribute('aria-current', 'page');
            angle = Number(allDialItem[index].getAttribute('data-angle')) || 0;
            activeIndex = index;
        }
        else {
            allDialItem[index].removeAttribute('aria-current');
        }
    }

    document.querySelector('.prevDialButton').disabled = activeIndex === 0;
    document.querySelector('.nextDialButton').disabled = activeIndex === allDialItem.length - 1;

    if (currentView !== viewName) {
        window.scrollTo(0, 0);
    }
    currentView = viewName;
    document.querySelector('.dialWheel').style.transform = `rotate(${-angle}deg)`;
    showDialCenter(getMatchList().length, getReminderList().length);
}

function showDialCenter(matchCount, reminderCount) {
    const dialCenter = document.querySelector('.dialCenter');

    if (currentView === 'kenalan') {
        dialCenter.textContent = `${matchCount} orang di daftar`;
    }
    else if (currentView === 'tag') {
        dialCenter.textContent = `${appData.tags.length} tag bidang`;
    }
    else if (currentView === 'sapa') {
        dialCenter.textContent = `${reminderCount} orang menunggu kabar`;
    }
    else {
        dialCenter.textContent = 'tersimpan di browser';
    }
}

function moveDial(step) {
    const allDialItem = document.querySelectorAll('.dialItem');
    let activeIndex = 0;

    for (let index = 0; index < allDialItem.length; index++) {
        if (allDialItem[index].getAttribute('data-view') === currentView) {
            activeIndex = index;
        }
    }

    const nextIndex = activeIndex + step;
    if (nextIndex < 0 || nextIndex >= allDialItem.length) {
        return;
    }
    showView(allDialItem[nextIndex].getAttribute('data-view'));
}

function scrollDial(event) {
    event.preventDefault();
    if (dialBusy) {
        return;
    }

    dialBusy = true;
    if (event.deltaY > 0 || event.deltaX > 0) {
        moveDial(1);
    }
    else {
        moveDial(-1);
    }
    setTimeout(function() {
        dialBusy = false;
    }, DIAL_WAIT);
}

function startSwipe(event) {
    if (event.touches && event.touches.length > 0) {
        touchStartX = event.touches[0].clientX;
    }
}

function endSwipe(event) {
    if (!event.changedTouches || event.changedTouches.length === 0) {
        return;
    }
    const distance = event.changedTouches[0].clientX - touchStartX;

    if (distance < -SWIPE_DISTANCE) {
        moveDial(1);
    }
    else if (distance > SWIPE_DISTANCE) {
        moveDial(-1);
    }
}

function pressArrow(event) {
    const activeEl = document.activeElement;
    const typingTag = activeEl ? activeEl.tagName : '';

    if (typingTag === 'INPUT' || typingTag === 'TEXTAREA' || typingTag === 'SELECT') {
        return;
    }
    if (document.querySelector('.showModal') !== null || document.querySelector('.showDetail') !== null) {
        return;
    }

    if (event.key === 'ArrowRight') {
        moveDial(1);
    }
    else if (event.key === 'ArrowLeft') {
        moveDial(-1);
    }
}

function pressEscape(event) {
    if (event.key !== 'Escape') {
        return;
    }

    if (document.querySelector('.showModal') !== null) {
        closeAllModal();
    }
    else if (document.querySelector('.showDetail') !== null) {
        hideDetailPanel();
    }
}

function exportData() {
    const fileData = new Blob([JSON.stringify(appData, null, 2)], { type: 'application/json' });
    const objectUrl = URL.createObjectURL(fileData);
    const downloadLink = document.createElement('a');

    downloadLink.href = objectUrl;
    downloadLink.download = `simpul-${todayText()}.json`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();

    setTimeout(function() {
        URL.revokeObjectURL(objectUrl);
    }, 1000);
}

function chooseImportFile() {
    document.querySelector('.importInput').click();
}

function importData(event) {
    const chosenFile = event.currentTarget.files[0];
    const fileReader = new FileReader();

    if (chosenFile === undefined) {
        return;
    }

    fileReader.addEventListener('load', readImportFile);
    fileReader.readAsText(chosenFile);
    event.currentTarget.value = '';
}

function readImportFile(event) {
    const fileText = String(event.currentTarget.result || '').trim();
    let parsedData = null;

    try {
        parsedData = JSON.parse(fileText);
    }
    catch (err) {
        alert('File tidak bisa dibaca. Pastikan format JSON berasal dari tombol Ekspor di Simpul.');
        return;
    }

    if (!parsedData || typeof parsedData !== 'object' || !Array.isArray(parsedData.contacts) || !Array.isArray(parsedData.tags)) {
        alert('Struktur file tidak sesuai. Pastikan file berasal dari tombol Ekspor di Simpul.');
        return;
    }

    const sanitized = sanitizeAppData(parsedData);
    if (confirm(`Ganti data sekarang dengan ${sanitized.contacts.length} kontak dari file ini?`)) {
        appData = sanitized;
        currentTag = '';
        currentStatus = '';
        saveData();
        showEverything();
    }
}

function resetDemoData() {
    if (!confirm('Kembalikan ke 10 data contoh awal? Data yang tersimpan saat ini akan diganti.')) {
        return;
    }
    appData = makeSampleData();
    currentTag = '';
    currentStatus = '';
    searchText = '';
    document.querySelector('.searchInput').value = '';
    document.querySelector('.searchDiv').classList.remove('filledSearch');
    saveData();
    showEverything();
    showView('kenalan');
}

startApp();
