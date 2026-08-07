function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.appendRow([
    new Date(),
    e.parameter.name,
    e.parameter.restaurant,
    e.parameter.email,
    e.parameter.phone || "",
  ]);

  const name = e.parameter.name;
  const restaurant = e.parameter.restaurant;
  const email = e.parameter.email;

  MailApp.sendEmail({
    to: email,
    subject: "You're on the Orbitdine Partner Waitlist!",
    htmlBody: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;">
        <h2 style="color:#6C63FF;">Hey ${name.split(" ")[0]}!</h2>
        <p>Thanks for joining the <strong>Orbitdine Partner Program</strong> waitlist for <strong>${restaurant}</strong>.</p>
        <p>We're building the future of restaurant operations, and we'll keep you posted on launch updates, early access, and exclusive offers.</p>
        <br/>
        <p style="color:#666;">— The Orbitdine Team</p>
      </div>
    `,
  });

  return ContentService.createTextOutput(
    JSON.stringify({ success: true })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ status: "alive" })
  ).setMimeType(ContentService.MimeType.JSON);
}

function authorize() {
  MailApp.sendEmail({
    to: Session.getActiveUser().getEmail(),
    subject: "Orbitdine — MailApp Authorized",
    body: "MailApp permissions are now granted.",
  });
}
