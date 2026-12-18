# Class sheet setup (about 5 minutes, once)

This sends every student's work into a Google Sheet in your Drive while they work. Students don't need to sign in to anything.

1. In Google Drive, create a new Google Sheet. Name it something like **Mousetrap Car Lab · class work**.
2. In the sheet, open **Extensions → Apps Script**.
3. Delete the sample code, paste in everything from `Code.gs`, and click **Save**.
4. Click **Deploy → New deployment**. Click the gear next to "Select type" and choose **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**. Google asks you to authorize the script. Allow it (it only edits this one sheet).
6. Copy the **Web app URL** (it ends in `/exec`).
7. Paste that URL into `sheetUrl` at the top of `js/store.js`, or send it to Claude to add for you.

The tabs (Students, Answers, Studio runs, Real car, Feedback) appear the first time a student's work arrives.

**If "Anyone" isn't offered**, your district limits Apps Script sharing. Ask your Google admin to allow it for this script, or use the turn-in files with Race control instead.

**To change the script later**, edit it, then use **Deploy → Manage deployments → Edit → Version: New version**. The URL stays the same.
