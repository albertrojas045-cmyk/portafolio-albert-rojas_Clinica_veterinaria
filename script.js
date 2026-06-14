/**
 * ==========================================================================
 * LÓGICA DE INTERACCIÓN Y FUNCIONALIDADES - PETCARE CLINIC 🐾
 * ==========================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
    
    // --- 1. CONFIGURACIÓN DEL CAROUSEL MULTI-CARD DE TESTIMONIOS (10 CLIENTES) ---
    const sliderTrack = document.getElementById("slider-track");
    const prevBtn = document.getElementById("btn-carousel-prev");
    const nextBtn = document.getElementById("btn-carousel-next");
    const indicatorsContainer = document.getElementById("carousel-indicators");
    const slideItems = document.querySelectorAll(".testimonial-slide-item");
    const totalCards = slideItems.length; // 10

    let currentIndex = 0;

    /**
     * Determina cuántas tarjetas son visibles según el ancho de pantalla actual.
     */
    function getVisibleCardsCount() {
        if (window.innerWidth >= 992) {
            return 4; // Escritorio: 4 tarjetas por vista
        } else if (window.innerWidth >= 576) {
            return 2; // Tableta: 2 tarjetas por vista
        } else {
            return 1; // Móvil: 1 tarjeta por vista
        }
    }

    /**
     * Calcula el índice máximo para evitar deslizar más allá de las tarjetas existentes.
     */
    function getMaxIndex() {
        const visibleCount = getVisibleCardsCount();
        return totalCards - visibleCount;
    }

    /**
     * Reposiciona el riel de traducción usando CSS transform de forma fluida.
     */
    function updateSliderPosition() {
        const visibleCount = getVisibleCardsCount();
        const maxIndex = getMaxIndex();

        // Limita el índice actual entre 0 y el máximo de recorrido seguro
        if (currentIndex > maxIndex) currentIndex = maxIndex;
        if (currentIndex < 0) currentIndex = 0;

        // Ancho por tarjeta individual en porcentaje
        const cardWidthPercentage = 100 / visibleCount;
        const translateXValue = currentIndex * cardWidthPercentage;

        // Traduce el riel
        sliderTrack.style.transform = `translateX(-${translateXValue}%)`;

        // Actualiza el estado visual de los botones de avanzar/retroceder
        prevBtn.style.opacity = currentIndex === 0 ? "0.3" : "1";
        prevBtn.style.pointerEvents = currentIndex === 0 ? "none" : "auto";
        
        nextBtn.style.opacity = currentIndex === maxIndex ? "0.3" : "1";
        nextBtn.style.pointerEvents = currentIndex === maxIndex ? "none" : "auto";

        // Actualiza las bolitas (indicadores)
        updateIndicators();
    }

    /**
     * Crea e inicializa de manera dinámica los dots indicadores de posición.
     */
    function initIndicators() {
        indicatorsContainer.innerHTML = "";
        const maxIndex = getMaxIndex();

        // Generamos un dot por cada posición posible de traslación
        for (let i = 0; i <= maxIndex; i++) {
            const dot = document.createElement("button");
            dot.classList.add("carousel-dot");
            dot.setAttribute("type", "button");
            dot.setAttribute("aria-label", `Ir al slide ${i + 1}`);
            if (i === currentIndex) {
                dot.classList.add("active");
            }
            dot.addEventListener("click", () => {
                currentIndex = i;
                updateSliderPosition();
            });
            indicatorsContainer.appendChild(dot);
        }
    }

    /**
     * Enciende el dot correspondiente a la vista activa del carrusel.
     */
    function updateIndicators() {
        const dots = indicatorsContainer.querySelectorAll(".carousel-dot");
        dots.forEach((dot, index) => {
            if (index === currentIndex) {
                dot.classList.add("active");
            } else {
                dot.classList.remove("active");
            }
        });
    }

    // Navegación izquierda-derecha manual
    prevBtn.addEventListener("click", () => {
        if (currentIndex > 0) {
            currentIndex--;
            updateSliderPosition();
        }
    });

    nextBtn.addEventListener("click", () => {
        if (currentIndex < getMaxIndex()) {
            currentIndex++;
            updateSliderPosition();
        }
    });

    // Soporte para gestos táctiles (Swipe) para dispositivos móviles
    let touchStartX = 0;
    let touchEndX = 0;

    sliderTrack.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    sliderTrack.addEventListener("touchend", (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const threshold = 50; // Pixeles mínimos para registrar el swipe
        if (touchStartX - touchEndX > threshold) {
            // Swipe a la izquierda (Avanzar)
            if (currentIndex < getMaxIndex()) {
                currentIndex++;
                updateSliderPosition();
            }
        } else if (touchEndX - touchStartX > threshold) {
            // Swipe a la derecha (Retroceder)
            if (currentIndex > 0) {
                currentIndex--;
                updateSliderPosition();
            }
        }
    }

    // Inicializar carrusel
    initIndicators();
    updateSliderPosition();

    // Registrar cambios en el tamaño de ventana para ajustar el layout
    let resizeTimer;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            initIndicators();
            updateSliderPosition();
        }, 150); // Debounce de recálculos
    });


    // --- 2. VALIDACIÓN DEL FORMULARIO Y ENLACE REDIRECTO A MAILTO ---
    const contactForm = document.getElementById("contact-form");
    const nameInput = document.getElementById("form-name");
    const emailInput = document.getElementById("form-email");
    const reasonSelect = document.getElementById("form-reason");
    const messageInput = document.getElementById("form-message");

    // Modal de Confirmación Simulación
    const emailModalEl = document.getElementById("emailConfirmationModal");
    const emailConfirmationModal = new bootstrap.Modal(emailModalEl);

    contactForm.addEventListener("submit", (event) => {
        event.preventDefault(); // Detener envío por defecto
        
        // Ejecutar validaciones nativas de Bootstrap
        if (!contactForm.checkValidity()) {
            event.stopPropagation();
            contactForm.classList.add("needs-validation"); // Activa colores de error en Bootstrap
            
            // Foco en el primer elemento con error
            const firstInvalid = contactForm.querySelector(":invalid");
            if (firstInvalid) firstInvalid.focus();
            return;
        }

        // Si es válido, recopilar la información del formulario
        const clientName = nameInput.value.trim();
        const clientEmail = emailInput.value.trim();
        const selectedService = reasonSelect.value;
        const clientMessage = messageInput.value.trim();

        // 1. Configurar y sanear los datos para el enlace mailto
        const destMail = "citas@petcareclinic.com.do";
        const subject = encodeURIComponent(`[Solicitud de Cita 🐾] - ${clientName} - ${selectedService}`);
        
        const bodyContent = 
`Solicitud de Cita Veterinaria - PetCare Clinic

DATOS DEL CLIENTE:
---------------------------------------------
Nombre: ${clientName}
Correo de Contacto: ${clientEmail}
Servicio Reclutado: ${selectedService}

REQUERIMIENTOS ADICIONALES:
---------------------------------------------
"${clientMessage}"

---------------------------------------------
Dominican Republic Local Time: ${new Date().toLocaleString()}
Mensaje enviado desde el Portal Digital PetCare Clinic RD.
`;

        const mailtoLink = `mailto:${destMail}?subject=${subject}&body=${encodeURIComponent(bodyContent)}`;

        // 2. Ejecutar redirección para lanzar el gestor de correo electrónico del sistema operativo
        window.location.href = mailtoLink;

        // 3. Activar y desplegar de manera inmediata e interactiva la Ventana Modal de Simulación de Envío
        setTimeout(() => {
            emailConfirmationModal.show();
            contactForm.reset(); // Limpia el formulario
            contactForm.classList.remove("needs-validation"); // Resetea estilos de validación
        }, 300);
    });


    // --- 3. MEJORAS DE ACCESIBILIDAD Y EFECTOS INTERACTIVOS EXTRA ---
    
    // Suavizado del cambio de clases activas del menú en scrolling
    const navLinks = document.querySelectorAll(".navbar-nav .nav-link");
    const navbarCollapse = document.getElementById("navbarNav");
    const bsCollapse = new bootstrap.Collapse(navbarCollapse, { toggle: false });

    // Cerrar menú móvil al pulsar un enlace para mejorar UX
    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            if (window.innerWidth < 992 && navbarCollapse.classList.contains("show")) {
                bsCollapse.hide();
            }
        });
    });

    // Efecto interactivo de sacudida y pulso para enlaces importantes al posarse encima
    const telLink = document.getElementById("tel-dominicano");
    if (telLink) {
        telLink.addEventListener("mouseenter", () => {
            telLink.style.transition = "transform 0.2s";
            telLink.style.transform = "scale(1.05)";
        });
        telLink.addEventListener("mouseleave", () => {
            telLink.style.transform = "scale(1)";
        });
    }

});