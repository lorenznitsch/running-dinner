/** Namen und Adressen kommen aus der öffentlichen Anmeldung und dürfen auf der Karte kein HTML einschleusen */
export const escapeHtml = text => String(text ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
