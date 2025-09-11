// ==========================================================
// Smooth scroll functionality
// ==========================================================
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function scrollToContact() {
    scrollToSection('contact');
}

function scrollToServices() {
    scrollToSection('services');
}

// ==========================================================
// Notification system
// ==========================================================
function showNotification(message, type = 'info') {
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(n => n.remove());

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i data-lucide="${type === 'success' ? 'check-circle' : type === 'error' ? 'x-circle' : 'info'}"></i>
            <span>${message}</span>
            <button class="notification-close"><i data-lucide="x"></i></button>
        </div>
    `;
    document.body.appendChild(notification);

    // Initialize icons
    if (typeof lucide !== 'undefined') lucide.createIcons();

    // Close button
    notification.querySelector('.notification-close').addEventListener('click', () => notification.remove());

    // Auto remove after 5 seconds
    setTimeout(() => notification.remove(), 5000);

    // Notification styles
    const style = document.createElement('style');
    style.textContent = `
        .notification { position: fixed; top: 20px; right: 20px; z-index: 1000; max-width: 400px; padding: 1rem; border-radius: 0.5rem; color: white; box-shadow: 0 10px 25px rgba(0,0,0,0.2); font-family: inherit; animation: slideIn 0.3s ease-out; }
        .notification-success { background-color: #10B981; }
        .notification-error { background-color: #EF4444; }
        .notification-info { background-color: #3B82F6; }
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        .notification-content { display: flex; align-items: center; gap: 0.75rem; }
        .notification-close { background: none; border: none; color: white; cursor: pointer; padding: 0.25rem; margin-left: auto; border-radius: 0.25rem; }
        .notification-close:hover { background: rgba(255,255,255,0.2); }
    `;
    document.head.appendChild(style);
}

// ==========================================================
// DOMContentLoaded
// ==========================================================
document.addEventListener('DOMContentLoaded', function() {

    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') lucide.createIcons();

    // Contact form submission
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const formData = new FormData(contactForm);
            const name = formData.get('name').trim();
            const phone = formData.get('phone').trim();
            const email = formData.get('email').trim();
            const message = formData.get('message').trim();

            if (!name || !phone || !email || !message) {
                showNotification('Por favor, preencha todos os campos obrigatórios.', 'error');
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                showNotification('Por favor, insira um e-mail válido.', 'error');
                return;
            }

            const phoneRegex = /^[\(\)\d\s\-\+]{10,}$/;
            if (!phoneRegex.test(phone)) {
                showNotification('Por favor, insira um telefone válido.', 'error');
                return;
            }

            // Simulate submission
            const submitButton = contactForm.querySelector('button[type="submit"]');
            const originalText = submitButton.innerHTML;

            submitButton.innerHTML = '<i data-lucide="loader-2"></i> Enviando...';
            submitButton.disabled = true;
            if (typeof lucide !== 'undefined') lucide.createIcons();

            setTimeout(() => {
                submitButton.innerHTML = originalText;
                submitButton.disabled = false;
                if (typeof lucide !== 'undefined') lucide.createIcons();
                showNotification('Obrigado! Entraremos em contato em breve.', 'success');
                contactForm.reset();
            }, 2000);
        });
    }

    // ======================================================
    // Intersection Observer for animations
    // ======================================================
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('animate-in');
        });
    }, observerOptions);

    document.querySelectorAll('section').forEach(section => observer.observe(section));
    const cards = document.querySelectorAll('.service-card, .feature-card, .before-after-card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        observer.observe(card);
    });

    // ======================================================
    // Image lazy loading
    // ======================================================
    document.querySelectorAll('img').forEach(img => {
        img.setAttribute('data-loaded', 'false');
        img.addEventListener('load', () => img.setAttribute('data-loaded', 'true'));
        img.addEventListener('error', () => {
            img.setAttribute('data-loaded', 'true');
            console.warn('Image failed to load:', img.src);
        });
    });

    // ======================================================
    // Phone input formatting (Brazilian)
    // ======================================================
    document.querySelectorAll('input[type="tel"]').forEach(input => {
        input.addEventListener('input', function() {
            let value = this.value.replace(/\D/g, '');
            if (value.length <= 11) {
                if (value.length > 6) value = value.replace(/(\d{2})(\d{4,5})(\d{4})/, '($1) $2-$3');
                else if (value.length > 2) value = value.replace(/(\d{2})(\d+)/, '($1) $2');
            }
            this.value = value;
        });
    });

    // ======================================================
    // Parallax floating decorations
    // ======================================================
    let ticking = false;
    function updateScrollAnimations() {
        const scrolled = window.pageYOffset;
        document.querySelectorAll('.floating-decoration').forEach((decoration, index) => {
            const speed = 0.5 + index * 0.2;
            decoration.style.transform = `translateY(${scrolled * speed}px)`;
        });
        ticking = false;
    }
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateScrollAnimations);
            ticking = true;
        }
    });

    // ======================================================
    // Before/After image comparison
    // ======================================================
    document.querySelectorAll('.before-after-images').forEach(container => {
        let isComparing = false;
        container.addEventListener('mouseenter', () => container.style.cursor = 'pointer');
        container.addEventListener('click', () => {
            if (isComparing) return;
            const beforeImg = container.querySelector('.before img');
            const afterImg = container.querySelector('.after img');
            const beforeLabel = container.querySelector('.label-before');
            const afterLabel = container.querySelector('.label-after');

            beforeImg.style.opacity = '0';
            afterImg.style.opacity = '1';
            beforeLabel.style.opacity = '0';
            afterLabel.style.opacity = '1';
            isComparing = true;

            setTimeout(() => {
                beforeImg.style.opacity = '1';
                afterImg.style.opacity = '1';
                beforeLabel.style.opacity = '1';
                afterLabel.style.opacity = '1';
                isComparing = false;
            }, 3000);
        });
    });
});

// ==========================================================
// Preload critical images
// ==========================================================
window.addEventListener('load', () => {
    ['hero-cleaning.jpg', 'antes.jpg', 'depois.jpg'].forEach(src => {
        const img = new Image();
        img.src = src;
    });
});

// ==========================================================
// Error handling
// ==========================================================
window.addEventListener('error', e => console.error('JavaScript error:', e.error));
window.addEventListener('unhandledrejection', e => console.error('Unhandled promise rejection:', e.reason));

// Export functions for global access
window.scrollToContact = scrollToContact;
window.scrollToServices = scrollToServices;
window.showNotification = showNotification;

// ==========================================================
// Contact click functionality
// ==========================================================

// WhatsApp
const whatsappContact = document.getElementById('whatsapp-contact');
if (whatsappContact) {
    whatsappContact.addEventListener('click', () => {
        const phoneNumber = '5511999999999'; // coloque aqui o número da empresa no formato internacional
        const message = encodeURIComponent('Olá! Gostaria de mais informações sobre os serviços de higienização.');
        window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
    });
}

// E-mail
const emailContact = document.getElementById('email-contact');
if (emailContact) {
    emailContact.addEventListener('click', () => {
        const email = 'contato@aquashine.com';
        const subject = encodeURIComponent('Solicitação de Informações sobre Higienização');
        const body = encodeURIComponent('Olá! Gostaria de receber mais informações sobre os serviços de higienização.');
        window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    });
}

// Agendamento
const schedulePicker = document.getElementById('schedule-picker');
const scheduleContainer = document.querySelector('.contact-method .contact-details');
if(scheduleContainer && schedulePicker){
    scheduleContainer.addEventListener('click', () => {
        schedulePicker.style.display = 'block';
        schedulePicker.focus();
    });

    schedulePicker.addEventListener('change', () => {
        const selectedDate = new Date(schedulePicker.value);
        if(isNaN(selectedDate)) return;

        const formattedDate = selectedDate.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
        
        // Mensagem pronta
        const message = encodeURIComponent(`Olá! Gostaria de agendar um serviço de higienização para: ${formattedDate}`);
        
        // Envia WhatsApp
        const phoneNumber = '5511999999999';
        window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
        
        // Envia E-mail
        const email = 'contato@aquashine.com';
        const subject = encodeURIComponent('Agendamento de Higienização');
        const body = message;
        window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;

        showNotification(`Agendamento enviado para ${formattedDate}`, 'success');

        schedulePicker.value = '';
        schedulePicker.style.display = 'none';
    });
}

// Efeito extra para o botão WhatsApp (sucção de pó 💨)
document.addEventListener("DOMContentLoaded", () => {
  const whatsappBtn = document.querySelector(".whatsapp-float");

  setInterval(() => {
    whatsappBtn.classList.add("吸");
    setTimeout(() => {
      whatsappBtn.classList.remove("吸");
    }, 300);
  }, 4000);
});


