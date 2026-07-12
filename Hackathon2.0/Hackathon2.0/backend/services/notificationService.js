const nodemailer = require('nodemailer');
const Driver = require('../models/Driver');
const User = require('../models/User');

// Configure the email transporter
// For a hackathon, you can use a free testing service like Ethereal Email (ethereal.email)
// or use Gmail by creating an "App Password" in your Google Account security settings.
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

/**
 * Base helper function to send an email
 * @param {String} to - Recipient email address
 * @param {String} subject - Email subject line
 * @param {String} text - Plain text body
 * @param {String} html - HTML formatted body
 */
exports.sendEmail = async (to, subject, text, html) => {
    try {
        const info = await transporter.sendMail({
            from: `"TransitOps System" <${process.env.SMTP_USER}>`,
            to,
            subject,
            text,
            html
        });
        
        console.log('Message sent: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending email:', error);
        throw new Error('Email notification failed');
    }
};

/**
 * Hackathon Bonus Feature: Checks for driver licenses expiring within 30 days
 * and sends an alert email to all Safety Officers.
 */
exports.notifyExpiringLicenses = async () => {
    try {
        // 1. Calculate the date 30 days from now
        const today = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);

        // 2. Find drivers whose license expires between today and 30 days from now
        const expiringDrivers = await Driver.find({
            licenseExpiryDate: {
                $gte: today,
                $lte: thirtyDaysFromNow
            },
            status: { $ne: 'Suspended' } // No need to warn about suspended drivers
        });

        if (expiringDrivers.length === 0) {
            console.log('No licenses expiring in the next 30 days.');
            return;
        }

        // 3. Find all users with the 'Safety Officer' role to notify them [cite: 13]
        const safetyOfficers = await User.find({ role: 'Safety Officer' }).select('email name');
        
        if (safetyOfficers.length === 0) {
            console.log('No Safety Officers found in the system to notify.');
            return;
        }

        // 4. Format the email content
        const driverListHTML = expiringDrivers.map(d => 
            `<li><strong>${d.name}</strong> (License: ${d.licenseNumber}) - Expires on: ${new Date(d.licenseExpiryDate).toLocaleDateString()}</li>`
        ).join('');

        const subject = '⚠️ Action Required: Driver Licenses Expiring Soon';
        const html = `
            <h2>License Expiration Alert</h2>
            <p>The following drivers have licenses expiring in the next 30 days. Please ensure they are renewed to maintain compliance.</p>
            <ul>
                ${driverListHTML}
            </ul>
            <br/>
            <p>Thank you,<br/>TransitOps Automated System</p>
        `;
        const text = 'Several driver licenses are expiring in the next 30 days. Please log in to TransitOps to review.';

        // 5. Send the email to all Safety Officers
        const emailPromises = safetyOfficers.map(officer => 
            this.sendEmail(officer.email, subject, text, html)
        );

        await Promise.all(emailPromises);
        console.log(`Sent expiring license notifications to ${safetyOfficers.length} Safety Officer(s).`);

    } catch (error) {
        console.error('Error checking expiring licenses:', error);
    }
};