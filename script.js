// Dark Mode
function toggleTheme() {
    document.body.classList.toggle("dark");
}

// WhatsApp Booking
function sendBooking(e){
    e.preventDefault();
    let name=document.getElementById("name").value;
    let phone=document.getElementById("phone").value;
    let service=document.getElementById("service").value;
    let msg=document.getElementById("message").value;

    let text = `New Booking:%0AName: ${name}%0APhone: ${phone}%0AService: ${service}%0AMessage: ${msg}`;
    window.open(`https://wa.me/918580465122?text=${text}`, "_blank");
}