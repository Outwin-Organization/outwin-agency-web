# Email Setup Instructions

To enable email notifications for the contact form, follow these steps:

1.  **Install Nodemailer:**
    Run this command in the terminal to install the required package:
    ```powershell
    npm install nodemailer
    ```

2.  **Configure Environment Variables:**
    Create a file named `.env.local` (or add to your existing `.env`) in `apps/web`.
    Add the following lines, replacing the placeholders with your actual details:

    ```env
    EMAIL_USER=your-gmail@gmail.com
    EMAIL_PASS=your-google-app-password
    EMAIL_TO=info@outwin.net
    ```

    *   **EMAIL_USER**: The Gmail address that will send the emails.
    *   **EMAIL_PASS**: This is NOT your standard password. You must generate an **App Password** from your Google Account:
        1.  Go to [Google Account Security](https://myaccount.google.com/security).
        2.  Enable **2-Step Verification** if not already enabled.
        3.  Searching for "App passwords" in the search bar.
        4.  Create a new app password (name it "Outwin Website").
        5.  Copy the 16-character code and paste it as the `EMAIL_PASS`.
    *   **EMAIL_TO** (Optional): The email address that should receive the form submissions. If not set, it defaults to `EMAIL_USER`.

3.  **Restart Server:**
    After updating `.env`, restart your development server:
    ```powershell
    npm run dev
    ```

Now, when a user submits the contact form, you will receive an email with the details!
