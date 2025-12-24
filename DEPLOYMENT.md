# 🚀 How to Publish OmniMath

Your OmniMath application is ready to be published! Since it's a static web application (HTML, CSS, JS), you can host it for **free** using services like Netlify or GitHub Pages.

Here are the two easiest ways to publish your app:

## Option 1: Netlify Drop (Easiest & Fastest) 🏆

This method takes less than 1 minute and requires no coding knowledge.

1.  **Open Explorer**: Go to your project folder: `c:\Users\HP PAVILION\Desktop\Nii`
2.  **Visit Netlify**: Open [https://app.netlify.com/drop](https://app.netlify.com/drop) in your browser.
3.  **Drag & Drop**: Drag the entire `Nii` folder from your desktop and drop it onto the target area on the Netlify page.
4.  **Wait**: Netlify will upload and publish your site in seconds.
5.  **Done!**: You will get a live URL (e.g., `https://random-name.netlify.app`). You can share this link with anyone!

> **Note**: I created a `netlify.toml` file in your project which automatically configures the best settings for your PWA (Progressive Web App) features.

## Option 2: GitHub Pages (Best for Updates) 👨‍💻

If you want to make changes later and have them automatically update, use GitHub.

1.  **Create Repository**: Go to [GitHub.com](https://github.com) and create a new repository named `omnimath`.
2.  **Upload Files**:
    *   Open your new repository on GitHub.
    *   Click "Add file" > "Upload files".
    *   Drag all files from your `Nii` folder into the upload box.
    *   Commit the changes.
3.  **Enable Pages**:
    *   Go to "Settings" tab in your repository.
    *   Click "Pages" in the left sidebar.
    *   Under "Source", select `main` (or `master`) branch.
    *   Click "Save".
4.  **Done!**: Your site will be live at `https://yourusername.github.io/omnimath`.

## ✅ What's Included in Your Deployment

Your published app will include:
*   **Full PWA Support**: Users can install it on their phones/desktops.
*   **Offline Mode**: It works even without internet after the first load.
*   **All Modules**: Calculator, Algebra (with AI), Geometry, etc.
*   **Bug Reporting**: The contact button is ready to go.

## 📱 How to Install on Phone (Once Published)

1.  Open your new website URL on your phone (Chrome on Android, Safari on iOS).
2.  **Android**: Tap "Install OmniMath" banner or "Add to Home Screen" in menu.
3.  **iOS**: Tap "Share" button (box with arrow) -> "Add to Home Screen".


## 💻 Local Preview (Optional)

To test your app locally like a pro:

1.  Install Node.js (if not already installed).
2.  Open a terminal in this folder.
3.  Run `npm install` to install the preview server.
4.  Run `npm start` to launch the app.

## 🌐 Making it "Official" with a Custom Domain

To make your site look truly professional (e.g., `www.omnimath.com` instead of `omnimath.netlify.app`):

1.  **Buy a Domain**: Purchase your desired name from Namecheap, GoDaddy, or Google Domains (usually $10-15/year).
2.  **Connect to Netlify**:
    *   Go to your site settings in Netlify.
    *   Click "Domain Management" > "Add custom domain".
    *   Enter your new domain name.
    *   Follow the instructions to update your DNS settings (Netlify guides you through this).
3.  **HTTPS**: Netlify automatically provides a free SSL certificate (the secure lock icon 🔒), making your site secure and official.

