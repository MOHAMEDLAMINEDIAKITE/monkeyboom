// Main JS for Monkey Boom
document.addEventListener("DOMContentLoaded", () => {
  // ====== Smooth internal link scrolling (native behavior via CSS) ======

  // ====== Slider ======
  const slides = document.querySelectorAll(".slide");
  const slidesContainer = document.querySelector(".slides");
  const prevBtn = document.querySelector(".prev");
  const nextBtn = document.querySelector(".next");
  let current = 0;
  let autoTimer = null;
  const AUTO_MS = 4000;

  const goTo = (idx) => {
    if (!slides.length) return;
    slides[current].classList.remove("active");
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add("active");
    slidesContainer.style.transform = `translateX(-${current * 100}%)`;
  };

  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);

  const startAuto = () => (autoTimer = setInterval(next, AUTO_MS));
  const stopAuto = () => autoTimer && clearInterval(autoTimer);

  if (nextBtn && prevBtn && slides.length) {
    nextBtn.addEventListener("click", () => {
      stopAuto();
      next();
      startAuto();
    });
    prevBtn.addEventListener("click", () => {
      stopAuto();
      prev();
      startAuto();
    });
    // Init
    slides[0].classList.add("active");
    slidesContainer.style.transform = "translateX(0)";
    startAuto();
  }

  // ====== Contact Form (Getform) ======
  const contactForm = document.getElementById("contactForm");
  const contactSuccess = document.getElementById("contactSuccess");

  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);

      try {
        const res = await fetch(contactForm.action, {
          method: contactForm.method || "POST",
          body: formData,
          headers: { Accept: "application/json" },
        });

        if (res.ok) {
          if (contactSuccess) {
            contactSuccess.classList.remove("hidden");
          } else {
            alert("Merci, votre message a été envoyé !");
          }
          contactForm.reset();
        } else {
          alert("Erreur lors de l’envoi. Veuillez réessayer.");
        }
      } catch (err) {
        alert("Erreur réseau. Veuillez réessayer.");
      }
    });
  }

  // ====== Newsletter Form (Formcarry) ======
  const newsletterForm = document.getElementById("newsletterForm");
  const newsletterSuccess = document.getElementById("newsletterSuccess");

  if (newsletterForm) {
    newsletterForm.addEventListener("submit", async (e) => {
      // Let the normal POST happen? If you prefer no reload, uncomment below:
      e.preventDefault();
      const data = new FormData(newsletterForm);
      try {
        const res = await fetch(newsletterForm.action, {
          method: newsletterForm.method || "POST",
          body: data,
        });
        if (res.ok) {
          newsletterForm.reset();
          if (newsletterSuccess) {
            newsletterSuccess.classList.remove("hidden");
          }
        } else {
          alert("Impossible d’enregistrer votre email pour l’instant.");
        }
      } catch (e2) {
        alert("Erreur réseau. Réessayez plus tard.");
      }
    });
  }

  // ====== Cart Modal ======
  const cartIcon = document.getElementById("cart-icon");
  const cartModal = document.getElementById("cart-modal");
  const closeCart = document.getElementById("close-cart");

  const openModal = () => {
    if (!cartModal) return;
    cartModal.classList.remove("hidden");
    cartModal.classList.add("flex");
  };
  const closeModal = () => {
    if (!cartModal) return;
    cartModal.classList.add("hidden");
    cartModal.classList.remove("flex");
  };

  if (cartIcon) cartIcon.addEventListener("click", openModal);
  if (closeCart) closeCart.addEventListener("click", closeModal);
  // Close when clicking outside the dialog
  if (cartModal) {
    cartModal.addEventListener("click", (e) => {
      if (e.target === cartModal) closeModal();
    });
  }
});
