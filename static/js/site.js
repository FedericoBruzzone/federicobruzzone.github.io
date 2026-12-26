// The only site script that runs in the browser: the theme toggle and the
// mobile menu. Everything else is rendered by build/build.js.

if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    document.getElementById('theme-icon').src = '/icons/sun.svg';
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.getElementById('theme-icon').src = '/icons/' + (isDark ? 'sun.svg' : 'moon.svg');
}

const menuToggle = document.querySelector('.header-toggle');
const menu = document.querySelector('.header-nav');
menuToggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
});
menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
        menu.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
    });
});
