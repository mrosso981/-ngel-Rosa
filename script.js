// ===== FUNCIONALIDADES PRINCIPALES DEL SITIO WEB =====

// Función para mostrar/ocultar detalles de servicios
function toggleServiceDetails(serviceId) {
    // Obtener el elemento de detalles del servicio
    const detailsElement = document.getElementById(serviceId);
    
    // Verificar si el elemento existe
    if (!detailsElement) {
        console.error('No se encontró el elemento con ID:', serviceId);
        return;
    }
    
    // Alternar la visibilidad del elemento
    if (detailsElement.style.display === 'none' || detailsElement.style.display === '') {
        // Mostrar los detalles
        detailsElement.style.display = 'block';
        
        // Cambiar el texto del botón
        const button = detailsElement.previousElementSibling;
        if (button && button.classList.contains('btn-outline')) {
            button.textContent = 'Ver menos';
        }
        
        // Agregar animación suave
        detailsElement.style.opacity = '0';
        detailsElement.style.transform = 'translateY(-10px)';
        
        // Aplicar la animación después de un pequeño delay
        setTimeout(() => {
            detailsElement.style.transition = 'all 0.3s ease';
            detailsElement.style.opacity = '1';
            detailsElement.style.transform = 'translateY(0)';
        }, 10);
        
    } else {
        // Ocultar los detalles
        detailsElement.style.transition = 'all 0.3s ease';
        detailsElement.style.opacity = '0';
        detailsElement.style.transform = 'translateY(-10px)';
        
        // Cambiar el texto del botón
        const button = detailsElement.previousElementSibling;
        if (button && button.classList.contains('btn-outline')) {
            button.textContent = 'Ver más';
        }
        
        // Ocultar completamente después de la animación
        setTimeout(() => {
            detailsElement.style.display = 'none';
        }, 300);
    }
}

// Función para manejar el envío del formulario de contacto
async function handleContactForm(event) {
    // Prevenir el comportamiento por defecto del formulario
    event.preventDefault();
    
    // Obtener los datos del formulario
    const formData = new FormData(event.target);
    const nombre = formData.get('nombre');
    const telefono = formData.get('telefono');
    const mensaje = formData.get('mensaje');
    
    // Validar que todos los campos estén completos
    if (!nombre || !telefono || !mensaje) {
        showToast('Por favor, completa todos los campos del formulario.', 'error');
        return;
    }
    
    // Validar formato de teléfono básico
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
    if (!phoneRegex.test(telefono)) {
        showToast('Por favor, ingresa un número de teléfono válido.', 'error');
        return;
    }
    
    // Mostrar indicador de carga
    const submitButton = event.target.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    submitButton.textContent = 'Enviando...';
    submitButton.disabled = true;
    
    try {
        // Enviar formulario a Formspree
        const response = await fetch('https://formspree.io/f/mwpwebjo', {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (response.ok) {
            // Éxito
            console.log('Formulario enviado correctamente a Formspree');
            showSuccessMessage();
            event.target.reset();
        } else {
            // Error del servidor
            const errorData = await response.json();
            console.error('Error al enviar formulario:', errorData);
            showToast('Hubo un error al enviar el mensaje. Por favor, inténtalo de nuevo.', 'error');
        }
    } catch (error) {
        // Error de red
        console.error('Error de red:', error);
        showToast('Error de conexión. Por favor, verifica tu internet e inténtalo de nuevo.', 'error');
    } finally {
        // Restaurar botón
        submitButton.textContent = originalText;
        submitButton.disabled = false;
    }
}

// Función para mostrar mensaje de éxito
function showSuccessMessage() {
    showToast('¡Mensaje enviado correctamente! Te contactaremos pronto.', 'success');
}

// Función para inicializar el scroll suave en los enlaces de navegación
function initSmoothScrolling() {
    // Obtener todos los enlaces de navegación
    const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Obtener el ID de la sección objetivo
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                // Calcular la posición considerando la altura de la navegación
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetSection.offsetTop - navHeight;
                
                // Hacer scroll suave hacia la sección
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Función para agregar efecto de scroll en la barra de navegación
function initNavbarScrollEffect() {
    const navbar = document.querySelector('.navbar');
    let lastScrollTop = 0;
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Agregar clase cuando se hace scroll hacia abajo
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            navbar.style.transform = 'translateY(-100%)';
        } else {
            navbar.style.transform = 'translateY(0)';
        }
        
        lastScrollTop = scrollTop;
    });
}

// Función para agregar animaciones cuando los elementos entran en el viewport
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observar las tarjetas de servicios
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

// Función para validar formularios en tiempo real
function initFormValidation() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    
    const inputs = form.querySelectorAll('input, textarea');
    
    inputs.forEach(input => {
        // Validación en tiempo real
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        // Limpiar errores al escribir
        input.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
}

// Función para validar un campo individual
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name;
    
    // Limpiar errores previos
    clearFieldError(field);
    
    // Validaciones específicas por campo
    if (fieldName === 'nombre') {
        if (value.length < 2) {
            showFieldError(field, 'El nombre debe tener al menos 2 caracteres');
            return false;
        }
    } else if (fieldName === 'telefono') {
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
        if (!phoneRegex.test(value)) {
            showFieldError(field, 'Ingresa un número de teléfono válido');
            return false;
        }
    } else if (fieldName === 'mensaje') {
        if (value.length < 10) {
            showFieldError(field, 'El mensaje debe tener al menos 10 caracteres');
            return false;
        }
    }
    
    return true;
}

// Función para mostrar error en un campo
function showFieldError(field, message) {
    field.style.borderColor = '#e74c3c';
    
    // Crear elemento de error si no existe
    let errorElement = field.parentNode.querySelector('.field-error');
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        errorElement.style.cssText = `
            color: #e74c3c;
            font-size: 0.8rem;
            margin-top: 0.25rem;
            font-family: 'Poppins', sans-serif;
        `;
        field.parentNode.appendChild(errorElement);
    }
    
    errorElement.textContent = message;
}

// Función para limpiar errores de un campo
function clearFieldError(field) {
    field.style.borderColor = '#e0e0e0';
    
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) {
        errorElement.remove();
    }
}

// Función para agregar efectos de hover mejorados
function initHoverEffects() {
    // Efecto en las tarjetas de servicios
    const serviceCards = document.querySelectorAll('.service-card');
    
    serviceCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Efecto en los botones
    const buttons = document.querySelectorAll('.btn');
    
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// Función para inicializar el menú móvil
function initMobileMenu() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    if (navToggle) {
        navToggle.addEventListener('click', toggleMobileMenu);
    }
    
    // Cerrar menú al hacer clic en un enlace
    navLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });
    
    // Cerrar menú al hacer clic fuera de él
    document.addEventListener('click', function(event) {
        const isClickInsideNav = navMenu.contains(event.target) || navToggle.contains(event.target);
        
        if (!isClickInsideNav && navMenu.classList.contains('active')) {
            closeMobileMenu();
        }
    });
    
    // Cerrar menú al redimensionar la ventana (si se vuelve desktop)
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
            closeMobileMenu();
        }
    });
}

// ===== INICIALIZACIÓN CUANDO EL DOM ESTÁ LISTO =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('Sitio web de Ángel Rosa cargado correctamente');
    
    // Inicializar todas las funcionalidades
    initSmoothScrolling();
    initNavbarScrollEffect();
    initScrollAnimations();
    initFormValidation();
    initHoverEffects();
    initMobileMenu();
    
    // Configurar el formulario de contacto
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
        console.log('Formulario de contacto configurado');
    }
    
    // Agregar clase de carga completada
    document.body.classList.add('loaded');
    
    console.log('Todas las funcionalidades inicializadas correctamente');
});

// ===== FUNCIONES ADICIONALES PARA MEJORAR LA EXPERIENCIA =====

// Función para mostrar/ocultar menú móvil
function toggleMobileMenu() {
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    
    if (navMenu && navToggle) {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
        
        // Prevenir scroll del body cuando el menú está abierto
        if (navMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
    }
}

// Función para cerrar menú móvil al hacer clic en un enlace
function closeMobileMenu() {
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    
    if (navMenu && navToggle) {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// Función para agregar efecto de typing en el título principal
function initTypingEffect() {
    const titleElement = document.querySelector('.hero-text h1');
    if (!titleElement) return;
    
    const originalText = titleElement.textContent;
    titleElement.textContent = '';
    
    let i = 0;
    const typeWriter = () => {
        if (i < originalText.length) {
            titleElement.textContent += originalText.charAt(i);
            i++;
            setTimeout(typeWriter, 100);
        }
    };
    
    // Iniciar el efecto después de un pequeño delay
    setTimeout(typeWriter, 500);
}

// Función para agregar contador de visitas (simulado)
function initVisitCounter() {
    let visits = localStorage.getItem('angelRosaVisits') || 0;
    visits = parseInt(visits) + 1;
    localStorage.setItem('angelRosaVisits', visits);
    
    console.log(`Visitas al sitio: ${visits}`);
}

// Inicializar funciones adicionales
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar efecto de typing
    initTypingEffect();
    
    // Inicializar contador de visitas
    initVisitCounter();
});

// ===== MANEJO DE ERRORES =====
window.addEventListener('error', function(e) {
    console.error('Error en el sitio web:', e.error);
});

// ===== FUNCIONES DE UTILIDAD =====

// Función para formatear números de teléfono
function formatPhoneNumber(phoneNumber) {
    const cleaned = phoneNumber.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
        return '(' + match[1] + ') ' + match[2] + '-' + match[3];
    }
    return phoneNumber;
}

// Función para validar email (para futuras implementaciones)
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Función para mostrar notificaciones toast
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Agregar icono según el tipo
    let icon = '';
    if (type === 'success') {
        icon = '✅ ';
    } else if (type === 'error') {
        icon = '❌ ';
    } else if (type === 'info') {
        icon = 'ℹ️ ';
    }
    
    toast.innerHTML = `<span style="margin-right: 8px;">${icon}</span>${message}`;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background-color: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        font-family: 'Poppins', sans-serif;
        font-weight: 500;
        animation: slideInUp 0.3s ease-out;
        max-width: 400px;
        word-wrap: break-word;
    `;
    
    // Agregar estilos de animación si no existen
    if (!document.querySelector('#toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            @keyframes slideInUp {
                from {
                    transform: translateY(100%);
                    opacity: 0;
                }
                to {
                    transform: translateY(0);
                    opacity: 1;
                }
            }
            @keyframes slideOutDown {
                from {
                    transform: translateY(0);
                    opacity: 1;
                }
                to {
                    transform: translateY(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutDown 0.3s ease-out';
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 300);
    }, 4000);
}
