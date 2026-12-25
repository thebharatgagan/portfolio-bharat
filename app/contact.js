const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");
const contactAddress = "bharatgagan07@gmail.com";

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!contactForm.reportValidity()) return;

    const formData = new FormData(contactForm);
    const senderName = formData.get("name").trim();
    const senderEmail = formData.get("email").trim();
    const subject = formData.get("subject").trim();
    const message = formData.get("message").trim();
    const body = `From: ${senderName}\nReply to: ${senderEmail}\n\n${message}`;
    const mailtoUrl = `mailto:${contactAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    contactStatus.textContent = "Opening your email app with the message filled in…";
    window.location.href = mailtoUrl;
});
