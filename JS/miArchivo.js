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
            // Respetar Ctrl/Cmd/Mayús y los clics que abren otra pestaña.
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

            event.preventDefault();

            try {
                const position = {
                    left: link.getBoundingClientRect().left,
                    bottom: link.getBoundingClientRect().bottom
                };
                sessionStorage.setItem('leafButtonPosition', JSON.stringify(position));
            } catch (error) {
                // Si el almacenamiento está bloqueado, la navegación debe continuar.
            }

            window.location.href = link.href;
        });
    });

    // Recuperar la posición de la hoja sin depender de que sessionStorage esté disponible.
    let savedPosition = null;
    try {
        savedPosition = sessionStorage.getItem('leafButtonPosition');
    } catch (error) {
        // La animación es opcional; no debe afectar al resto de la página.
    }

    if (savedPosition) {
        try {
            const buttonPosition = JSON.parse(savedPosition);

            if (Number.isFinite(buttonPosition.left) && Number.isFinite(buttonPosition.bottom)) {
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
                    try {
                        sessionStorage.removeItem('leafButtonPosition');
                    } catch (error) {
                        // No hacer nada: la animación ya ha terminado.
                    }
                });
            }
        } catch (error) {
            try {
                sessionStorage.removeItem('leafButtonPosition');
            } catch (storageError) {
                // No hacer nada: un fallo de almacenamiento no debe interrumpir la página.
            }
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

    // Menú para pantallas pequeñas: apertura, cierre y navegación accesible.
    const menuButton = document.getElementById('menuButton');
    const closeButton = document.getElementById('closeButton');
    const mobileNav = document.getElementById('mobileNav');

    if (menuButton && mobileNav) {
        function closeMobileMenu(returnFocus) {
            mobileNav.classList.remove('show');
            mobileNav.setAttribute('aria-hidden', 'true');
            menuButton.setAttribute('aria-expanded', 'false');

            if (returnFocus !== false) {
                menuButton.focus();
            }
        }

        function openMobileMenu() {
            mobileNav.classList.add('show');
            mobileNav.setAttribute('aria-hidden', 'false');
            menuButton.setAttribute('aria-expanded', 'true');

            const firstFocusTarget = closeButton || mobileNav.querySelector('a[href]') || mobileNav;
            firstFocusTarget.focus();
        }

        menuButton.addEventListener('click', openMobileMenu);

        if (closeButton) {
            closeButton.addEventListener('click', function () {
                closeMobileMenu(true);
            });
        }

        // Cerrar el panel al elegir una página, sin impedir el enlace.
        mobileNav.querySelectorAll('a[href]').forEach(function (link) {
            link.addEventListener('click', function () {
                closeMobileMenu(false);
            });
        });

        // Escape cierra el menú y Tab queda contenido dentro del panel.
        document.addEventListener('keydown', function (event) {
            if (!mobileNav.classList.contains('show')) return;

            if (event.key === 'Escape') {
                event.preventDefault();
                closeMobileMenu(true);
                return;
            }

            if (event.key === 'Tab') {
                const focusableElements = Array.from(
                    mobileNav.querySelectorAll('a[href], button:not([disabled])')
                );
                if (focusableElements.length === 0) {
                    event.preventDefault();
                    mobileNav.focus();
                    return;
                }

                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];

                if (!mobileNav.contains(document.activeElement)) {
                    event.preventDefault();
                    firstElement.focus();
                } else if (event.shiftKey && document.activeElement === firstElement) {
                    event.preventDefault();
                    lastElement.focus();
                } else if (!event.shiftKey && document.activeElement === lastElement) {
                    event.preventDefault();
                    firstElement.focus();
                }
            }
        });
    }

    // Validación de fechas y envío del formulario mediante Formspree.
    const form = document.getElementById('my-form');
    if (form) {
        const arrivalField = form.querySelector('[name="arrival"]');
        const departureField = form.querySelector('[name="departure"]');
        const submitButton = form.querySelector('[type="submit"]');
        const status = document.getElementById('my-form-status');

        function validateStayDates() {
            if (!arrivalField || !departureField) return true;

            departureField.setCustomValidity('');

            if (arrivalField.value && departureField.value &&
                departureField.value <= arrivalField.value) {
                departureField.setCustomValidity('La fecha de salida debe ser posterior a la fecha de entrada.');
            }

            return departureField.checkValidity();
        }

        if (arrivalField && departureField) {
            arrivalField.addEventListener('change', validateStayDates);
            departureField.addEventListener('change', validateStayDates);
        }

        form.addEventListener('submit', async function (event) {
            if (!validateStayDates()) {
                event.preventDefault();
                departureField.reportValidity();
                return;
            }

            event.preventDefault();

            const formData = new FormData(form);
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = 'Enviando…';
            }
            if (status) status.textContent = 'Enviando el formulario…';

            try {
                const response = await fetch(form.action, {
                    method: form.method,
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    if (status) status.textContent = 'Gracias. Tu formulario se ha enviado correctamente.';
                    form.reset();
                } else {
                    let errorMessage = 'No se ha podido enviar el formulario. Inténtalo de nuevo.';
                    try {
                        const responseData = await response.json();
                        if (responseData.errors) {
                            errorMessage = responseData.errors.map(function (error) {
                                return error.message;
                            }).join(', ');
                        }
                    } catch (error) {
                        // Mantener el mensaje general si la respuesta no contiene JSON válido.
                    }
                    if (status) status.textContent = errorMessage;
                }
            } catch (error) {
                if (status) status.textContent = 'No se ha podido enviar el formulario. Comprueba tu conexión e inténtalo de nuevo.';
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = 'Enviar';
                }
            }
        });
    }
});
