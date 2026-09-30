import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendOverdueEmail = async ({
  companyName,
  email,
  amount,
  month,
  year,
}) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Commercial Rent Payment Reminder",

      html: `
        <h2>Commercial Rent Reminder</h2>

        <p>Dear <strong>${companyName}</strong>,</p>

        <p>Your commercial rent payment is overdue.</p>

        <table border="1" cellpadding="8">
          <tr>
            <td><strong>Month</strong></td>
            <td>${month}/${year}</td>
          </tr>

          <tr>
            <td><strong>Amount Due</strong></td>
            <td>₹${amount}</td>
          </tr>
        </table>

        <br/>

        <p>Please make the payment at the earliest.</p>

        <br/>

        <b>Thank You</b>

        <br/>

        Property Management
      `,
    });

    console.log(`📧 Email sent to ${companyName}`);
  } catch (error) {
    console.log(error);
  }
};
