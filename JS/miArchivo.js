// JavaScript común de las páginas de Casa Rural Los Robles

// Consulta de disponibilidad desde la página de inicio.
function redirectToContact() {
    const emailInput = document.getElementById('emailInput');
    const arrivalInput = document.getElementById('arrivalInput');
    const departureInput = document.getElementById('departureInput');

    if (!emailInput || !arrivalInput || !departureInput) return;

    window.location.href = 'contacto.html?email=' + encodeURIComponent(emailInput.value) +
        '&arrival=' + encodeURIComponent(arrivalInput.value) +
        '&departure=' + encodeURIComponent(departureInput.value);
}

document.addEventListener('DOMContentLoaded', function () {
    // Animación de la hoja al navegar desde el menú principal.
    const menuLinks = document.querySelectorAll('.navigation-wrapper nav ul li a');

    menuLinks.forEach(function (link) {
        link.addEventListener('click', function (event) {
            event.preventDefault();
            const position = {
                left: link.getBoundingClientRect().left,
                bottom: link.getBoundingClientRect().bottom
            };
            sessionStorage.setItem('leafButtonPosition', JSON.stringify(position));
            window.location.href = link.href;
        });
    });

    const savedPosition = sessionStorage.getItem('leafButtonPosition');
    if (savedPosition) {
        try {
            const buttonPosition = JSON.parse(savedPosition);
            const leaf = document.createElement('div');
            leaf.classList.add('leaf');
            leaf.style.left = buttonPosition.left + 'px';
            leaf.style.top = buttonPosition.bottom + 'px';
            leaf.style.animationDuration = (Math.random() * 3 + 3) + 's';
            document.body.appendChild(leaf);

            requestAnimationFrame(function () {
                leaf.style.display = 'block';
            });

            leaf.addEventListener('animationend', function () {
                leaf.remove();
                sessionStorage.removeItem('leafButtonPosition');
            });
        } catch (error) {
            sessionStorage.removeItem('leafButtonPosition');
        }
    }

    // Carrusel: solo se inicializa si jQuery y Slick están disponibles.
    if (window.jQuery && window.jQuery.fn && window.jQuery.fn.slick) {
        window.jQuery('.carousel').not('.slick-initialized').slick({
            dots: true,
            arrows: false,
            autoplay: true,
            autoplaySpeed: 6000
        });
    }

    // Recuperar los datos enviados desde la consulta de disponibilidad.
    const urlParams = new URLSearchParams(window.location.search);
    const emailField = document.getElementById('email');
    const arrivalField = document.getElementById('arrival');
    const departureField = document.getElementById('departure');

    if (emailField && urlParams.has('email')) emailField.value = urlParams.get('email');
    if (arrivalField && urlParams.has('arrival')) arrivalField.value = urlParams.get('arrival');
    if (departureField && urlParams.has('departure')) departureField.value = urlParams.get('departure');

    // Botón para volver al inicio de la página.
    const scrollTopButton = document.getElementById('scrollTopBtn');
    if (scrollTopButton) {
        function updateScrollButton() {
            scrollTopButton.style.display = window.scrollY > 20 ? 'block' : 'none';
        }

        window.addEventListener('scroll', updateScrollButton);
        scrollTopButton.addEventListener('click', function (event) {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        updateScrollButton();
    }

    // Fondo de imágenes intercambiables.
    const bgDiv = document.getElementById('dynamicBgDiv');
    if (bgDiv) {
        // La raíz se calcula desde la ubicación de este archivo JS.
        // Así funciona tanto en GitHub Pages como en el dominio definitivo.
        const scriptElement = document.querySelector('script[src*="miArchivo.js"]');
        const siteRootUrl = new URL('../', scriptElement.src);

        const images = [
            new URL('ImagenesGaleria/Entorno/OcejondesdeCerroMonte.webp', siteRootUrl).href,
            new URL('ImagenesGaleria/Entorno/CerroMonte.jpg', siteRootUrl).href,
            new URL('ImagenesGaleria/FondosTitulos/20210904_124606.webp', siteRootUrl).href,
            new URL('ImagenesGaleria/FondosTitulos/IMG-20200619-WA0026.jpg', siteRootUrl).href
        ];

        let currentIndex = Math.floor(Math.random() * images.length);

        function changeBackground() {
            currentIndex = (currentIndex + 1) % images.length;
            bgDiv.style.backgroundImage =
                'linear-gradient(0deg, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), ' +
                'url("' + images[currentIndex] + '")';
        }

        changeBackground();
        window.setInterval(changeBackground, 5000);
    }

    // Menú para pantallas pequeñas.
    const menuButton = document.getElementById('menuButton');
    const closeButton = document.getElementById('closeButton');
    const mobileNav = document.getElementById('mobileNav');

    if (menuButton && mobileNav) {
        menuButton.addEventListener('click', function () {
            mobileNav.classList.add('show');
        });
    }

    if (closeButton && mobileNav) {
        closeButton.addEventListener('click', function () {
            mobileNav.classList.remove('show');
        });
    }

    // Envío del formulario mediante Formspree.
    const form = document.getElementById('my-form');
    if (form) {
        form.addEventListener('submit', async function (event) {
            event.preventDefault();
            const status = document.getElementById('my-form-status');
            const formData = new FormData(form);

            try {
                const response = await fetch(form.action, {
                    method: form.method,
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    if (status) status.textContent = 'Gracias. Su formulario ha sido enviado!';
                    form.reset();
                } else {
                    const responseData = await response.json();
                    if (status) {
                        status.textContent = responseData.errors
                            ? responseData.errors.map(function (error) {
                                return error.message;
                            }).join(', ')
                            : 'Oops! Ha habido un problema enviando su formulario';
                    }
                }
            } catch (error) {
                if (status) status.textContent = 'Oops! Ha habido un problema enviando su formulario';
            }
        });
    }
});
