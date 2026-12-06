
/* ==========================================================================
   Soumya M S - Portfolio Interactive Script
   ========================================================================== */

(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const navbar = document.querySelector(".navbar");
    const scrollProgress = document.getElementById("scroll-progress");
    const navToggle = document.getElementById("nav-toggle");
    const navMenu = document.getElementById("nav-menu");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));

    /* ----------------------------------------------------------------------
       1. Scroll Progress Bar & Frosted Navbar State
       ---------------------------------------------------------------------- */
    function updateScrollUI() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

        if (scrollProgress) {
            scrollProgress.style.transform = `scaleX(${progress})`;
        }
        if (navbar) {
            navbar.classList.toggle("is-scrolled", scrollTop > 24);
        }
    }

    window.addEventListener("scroll", updateScrollUI, { passive: true });
    updateScrollUI();

    /* ----------------------------------------------------------------------
       2. Mobile Navigation Drawer
       ---------------------------------------------------------------------- */
    function setMenuOpen(isOpen) {
        if (!navToggle || !navMenu) return;
        navToggle.setAttribute("aria-expanded", String(isOpen));
        navMenu.classList.toggle("is-open", isOpen);
    }

    if (navToggle && navMenu) {
        navToggle.addEventListener("click", () => {
            const expanded = navToggle.getAttribute("aria-expanded") === "true";
            setMenuOpen(!expanded);
        });

        navLinks.forEach((link) => {
            link.addEventListener("click", () => setMenuOpen(false));
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        });
    }

    /* ----------------------------------------------------------------------
       3. Active Navigation Highlighting & Scroll Reveal
       ---------------------------------------------------------------------- */
    const sections = Array.from(document.querySelectorAll("main > section[id]"));

    if ("IntersectionObserver" in window && sections.length > 0) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    const id = entry.target.getAttribute("id");

                    navLinks.forEach((link) => {
                        const target = link.getAttribute("href");
                        link.classList.toggle("is-active", target === `#${id}`);
                    });
                });
            },
            { rootMargin: "-35% 0px -50% 0px" }
        );

        sections.forEach((section) => sectionObserver.observe(section));
    }

    const revealElements = Array.from(document.querySelectorAll(".reveal"));

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        revealElements.forEach((el) => el.classList.add("is-visible"));
    } else {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
        );

        revealElements.forEach((el) => {
            const rect = el.getBoundingClientRect();

            if (rect.top < window.innerHeight) {
                el.classList.add("is-visible");
            } else {
                revealObserver.observe(el);
            }
        });
    }

    /* ----------------------------------------------------------------------
       4. Hero Tagline Typewriter Animation
       ---------------------------------------------------------------------- */
    const typedEl = document.getElementById("typed-tagline");

    if (typedEl && !prefersReducedMotion) {
        const fullText = typedEl.dataset.text || typedEl.textContent.trim();
        typedEl.textContent = "";

        let index = 0;

        function typeNext() {
            if (index < fullText.length) {
                typedEl.textContent += fullText.charAt(index);
                index += 1;
                window.setTimeout(typeNext, 26);
            }
        }

        window.setTimeout(typeNext, 240);
    }

    /* ----------------------------------------------------------------------
       5. Subtle 3D Tilt on Portrait Card
       ---------------------------------------------------------------------- */
    const portraitCard = document.getElementById("portrait-card");

    if (
        portraitCard &&
        !prefersReducedMotion &&
        window.matchMedia("(pointer: fine)").matches
    ) {
        portraitCard.addEventListener("mousemove", (event) => {
            const rect = portraitCard.getBoundingClientRect();

            const relX = (event.clientX - rect.left) / rect.width - 0.5;
            const relY = (event.clientY - rect.top) / rect.height - 0.5;

            const rotateY = relX * 10;
            const rotateX = -relY * 10;

            portraitCard.style.transform =
                `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
        });

        portraitCard.addEventListener("mouseleave", () => {
            portraitCard.style.transform = "rotateX(0deg) rotateY(0deg)";
        });
    }

    /* ----------------------------------------------------------------------
       6. Ambient Particle Constellation Canvas
       ---------------------------------------------------------------------- */
    const canvas = document.getElementById("bg-canvas");

    if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext("2d");

        if (ctx) {
            let width = 0;
            let height = 0;
            let particles = [];

            const pointer = { x: -9999, y: -9999 };

            function resizeCanvas() {
                const dpr = Math.min(window.devicePixelRatio || 1, 2);

                width = window.innerWidth;
                height = window.innerHeight;

                canvas.width = Math.floor(width * dpr);
                canvas.height = Math.floor(height * dpr);

                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                const count = Math.min(
                    55,
                    Math.max(22, Math.floor((width * height) / 28000))
                );

                particles = Array.from({ length: count }, () => ({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.35,
                    vy: (Math.random() - 0.5) * 0.35,
                    radius: Math.random() * 1.4 + 0.6,
                    isCyan: Math.random() > 0.65
                }));
            }

            window.addEventListener("resize", resizeCanvas);

            window.addEventListener(
                "mousemove",
                (e) => {
                    pointer.x = e.clientX;
                    pointer.y = e.clientY;
                },
                { passive: true }
            );

            window.addEventListener("mouseout", () => {
                pointer.x = -9999;
                pointer.y = -9999;
            });

            function drawFrame() {
                ctx.clearRect(0, 0, width, height);

                for (let i = 0; i < particles.length; i += 1) {
                    const p = particles[i];

                    p.x += p.vx;
                    p.y += p.vy;

                    if (p.x < 0 || p.x > width) p.vx *= -1;
                    if (p.y < 0 || p.y > height) p.vy *= -1;

                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

                    ctx.fillStyle = p.isCyan
                        ? "rgba(34, 211, 238, 0.5)"
                        : "rgba(255, 255, 255, 0.28)";

                    ctx.fill();

                    for (let j = i + 1; j < particles.length; j += 1) {
                        const q = particles[j];

                        const dx = p.x - q.x;
                        const dy = p.y - q.y;
                        const dist = Math.hypot(dx, dy);

                        if (dist < 120) {
                            ctx.beginPath();
                            ctx.moveTo(p.x, p.y);
                            ctx.lineTo(q.x, q.y);

                            ctx.strokeStyle =
                                `rgba(34, 211, 238, ${(1 - dist / 120) * 0.1})`;

                            ctx.lineWidth = 0.7;
                            ctx.stroke();
                        }
                    }

                    const pdx = p.x - pointer.x;
                    const pdy = p.y - pointer.y;
                    const pDist = Math.hypot(pdx, pdy);

                    if (pDist < 150) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(pointer.x, pointer.y);

                        ctx.strokeStyle =
                            `rgba(34, 211, 238, ${(1 - pDist / 150) * 0.22})`;

                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }

                window.requestAnimationFrame(drawFrame);
            }

            resizeCanvas();
            window.requestAnimationFrame(drawFrame);
        }
    }

    /* ----------------------------------------------------------------------
       7. Toast Notification Helper
       ---------------------------------------------------------------------- */
    const toastContainer = document.getElementById("toast-container");

    function showToast(message, isError = false) {
        if (!toastContainer) return;

        const toast = document.createElement("div");

        toast.className = `toast${isError ? " is-error" : ""}`;
        toast.textContent = message;

        toastContainer.appendChild(toast);

        window.setTimeout(() => {
            toast.remove();
        }, 4200);
    }

    /* ----------------------------------------------------------------------
       8. Skills Category Filter
       ---------------------------------------------------------------------- */
    const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
    const skillPills = Array.from(document.querySelectorAll(".skill-pill"));

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const filter = btn.dataset.filter || "all";

            filterButtons.forEach((b) => {
                b.classList.toggle("is-active", b === btn);
            });

            skillPills.forEach((pill) => {
                const match =
                    filter === "all" || pill.dataset.category === filter;

                pill.classList.toggle("is-hidden", !match);
            });
        });
    });

    /* ----------------------------------------------------------------------
       9. Copy Direct Email Button
       ---------------------------------------------------------------------- */
    const copyEmailBtn = document.getElementById("copy-email-btn");

    if (copyEmailBtn) {
        copyEmailBtn.addEventListener("click", async () => {
            const email =
                copyEmailBtn.dataset.email || "soumyams999@gmail.com";

            try {
                await navigator.clipboard.writeText(email);

                copyEmailBtn.textContent = "Copied";
                showToast("Email copied to clipboard.");

                window.setTimeout(() => {
                    copyEmailBtn.textContent = "Copy";
                }, 2000);
            } catch {
                showToast(`Email: ${email}`);
            }
        });
    }

    /* ----------------------------------------------------------------------
       10. Contact Form Validation & Google Sheets Submission
       ---------------------------------------------------------------------- */
    const contactForm = document.getElementById("contact-form");

    const nameInput = document.getElementById("contact-name");
    const emailInput = document.getElementById("contact-email");
    const subjectInput = document.getElementById("contact-subject");
    const messageInput = document.getElementById("contact-message");

    const errorName = document.getElementById("error-name");
    const errorEmail = document.getElementById("error-email");
    const errorSubject = document.getElementById("error-subject");
    const errorMessage = document.getElementById("error-message");

    const submitBtn = document.getElementById("submit-btn");
    const formStatus = document.getElementById("form-status");

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    // Replace this with your deployed Google Apps Script Web App URL.
    const GOOGLE_SHEETS_WEB_APP_URL =
        "https://script.google.com/macros/s/AKfycbxLZTiLTSYdvIa7XK7IFAnXQlG7vqDiEjb7Qt7SUohf-fHFaGWJhYXQd39YDYzMzEiUlg/exec";

    function setFieldError(input, errorEl, message) {
        if (!input || !errorEl) return;

        input.setAttribute("aria-invalid", message ? "true" : "false");
        errorEl.textContent = message;
    }

    function validateForm() {
        let isValid = true;

        const name = nameInput?.value.trim() || "";
        const email = emailInput?.value.trim() || "";
        const subject = subjectInput?.value.trim() || "";
        const message = messageInput?.value.trim() || "";

        if (name.length < 2) {
            setFieldError(
                nameInput,
                errorName,
                "Please enter your name (at least 2 characters)."
            );
            isValid = false;
        } else {
            setFieldError(nameInput, errorName, "");
        }

        if (!EMAIL_REGEX.test(email)) {
            setFieldError(
                emailInput,
                errorEmail,
                "Please enter a valid email address."
            );
            isValid = false;
        } else {
            setFieldError(emailInput, errorEmail, "");
        }

        if (subject.length < 3) {
            setFieldError(
                subjectInput,
                errorSubject,
                "Please enter a subject (at least 3 characters)."
            );
            isValid = false;
        } else {
            setFieldError(subjectInput, errorSubject, "");
        }

        if (message.length < 5) {
            setFieldError(
                messageInput,
                errorMessage,
                "Please enter a message (at least 5 characters)."
            );
            isValid = false;
        } else {
            setFieldError(messageInput, errorMessage, "");
        }

        return isValid;
    }

    [
        [nameInput, errorName],
        [emailInput, errorEmail],
        [subjectInput, errorSubject],
        [messageInput, errorMessage]
    ].forEach(([input]) => {
        if (!input) return;

        input.addEventListener("input", () => {
            if (input.getAttribute("aria-invalid") === "true") {
                validateForm();
            }
        });
    });

    function setSubmitting(isSubmitting) {
        if (!submitBtn) return;

        submitBtn.disabled = isSubmitting;

        submitBtn.innerHTML = isSubmitting
            ? '<span class="btn-spinner" aria-hidden="true"></span><span>Sending Message...</span>'
            : '<span class="btn-label">Send Message</span>';
    }

    function showFormStatus(type, message, emailFallbackUrl = "") {
        if (!formStatus) return;

        formStatus.replaceChildren();
        formStatus.hidden = false;

        formStatus.className =
            `form-status ${type === "success" ? "is-success" : "is-error"}`;

        formStatus.append(document.createTextNode(message));

        if (emailFallbackUrl) {
            formStatus.append(document.createTextNode(" "));

            const link = document.createElement("a");

            link.className = "form-status-action";
            link.href = emailFallbackUrl;
            link.textContent = "Open in Email App";

            formStatus.append(link);
        }
    }

    function buildMailtoHref(name, email, subject, message) {
        const mailSubject = encodeURIComponent(
            `Portfolio Inquiry: ${subject}`
        );

        const body = encodeURIComponent(
            `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`
        );

        return `mailto:soumyams999@gmail.com?subject=${mailSubject}&body=${body}`;
    }

    async function submitToGoogleSheets(payload) {
        if (
            !GOOGLE_SHEETS_WEB_APP_URL ||
            !GOOGLE_SHEETS_WEB_APP_URL.endsWith("/exec")
        ) {
            throw new Error(
                "The Google Apps Script Web App URL has not been configured."
            );
        }

        const response = await fetch(GOOGLE_SHEETS_WEB_APP_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify(payload),
            redirect: "follow"
        });

        if (!response.ok) {
            throw new Error(
                "Google Apps Script could not process the submission."
            );
        }

        const responseText = await response.text();

        let result;

        try {
            result = JSON.parse(responseText);
        } catch {
            throw new Error(
                "Google Apps Script returned an unexpected response. Check its deployment and permissions."
            );
        }

        if (result.status !== "success") {
            throw new Error(
                result.message || "Your message could not be saved to Google Sheets."
            );
        }

        return result;
    }

    if (contactForm) {
        contactForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            if (formStatus) {
                formStatus.hidden = true;
            }

            // Honeypot: silently ignore submissions made by simple spam bots.
            const honeypot = contactForm.querySelector(
                'input[name="website"]'
            );

            if (honeypot && honeypot.value.trim() !== "") {
                return;
            }

            if (!validateForm()) {
                showToast(
                    "Please check the highlighted form fields.",
                    true
                );
                return;
            }

            const payload = {
                name: nameInput.value.trim(),
                email: emailInput.value.trim(),
                subject: subjectInput.value.trim(),
                message: messageInput.value.trim()
            };

            setSubmitting(true);

            try {
                await submitToGoogleSheets(payload);

                contactForm.reset();

                [
                    nameInput,
                    emailInput,
                    subjectInput,
                    messageInput
                ].forEach((input) => {
                    if (input) {
                        input.setAttribute("aria-invalid", "false");
                    }
                });

                showFormStatus(
                    "success",
                    "Thank you! Your message has been saved successfully. I'll get back to you soon."
                );

                showToast("Message submitted successfully!");

            } catch (error) {
                const mailtoUrl = buildMailtoHref(
                    payload.name,
                    payload.email,
                    payload.subject,
                    payload.message
                );

                showFormStatus(
                    "error",
                    "We couldn't confirm that your message was saved. You can send it directly instead:",
                    mailtoUrl
                );

                showToast(
                    error.message || "Submission failed. Please try again.",
                    true
                );

            } finally {
                setSubmitting(false);
            }
        });
    }

})();
