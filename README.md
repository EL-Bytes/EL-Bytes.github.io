# Muhammad Suhail Azman — Portfolio Website

A clean, readable, zero-dependency static HTML/CSS/JS portfolio featuring a **home overview page (`index.html`)** with a horizontal project slider and a dedicated **technical projects archive (`projects.html`)**, showcasing **all 7 core competencies**, **complete technology stacks**, **16 verified past projects with real screenshots**, **Anugerah Ketua Jabatan (AKJ) & 3× Dean's List**, **work & education history**, and **downloadable PDF/DOCX resume**.

## Folder Structure

```text
portfolio/
├── index.html          # Home overview: hero cutout, project slider, skills, awards & contact
├── projects.html       # Dedicated full archive of all 16 projects with search & filters
├── transcripts.html    # Official Degree (UiTM) & Diploma (Politeknik Mersing) PDF transcripts
├── styles.css          # High-contrast subtle-glass design system (Dark & Light modes)
├── data.js             # Structured profile, AKJ & awards, competencies, tech stacks & 16 projects
├── app.js              # Shared interactive slider, filters, PDF switcher, detail modal & lightbox
├── README.md           # Deployment guide (this file)
└── assets/
    ├── profile/        # Background-removed hero & convocation cutouts
    ├── projects/       # Verified, properly cropped screenshots across all 16 projects
    ├── resume/         # Downloadable 2-page MUHAMMAD_SUHAIL_AZMAN_RESUME.pdf & .docx
    └── transcripts/    # Official DEGREE_TRANSKRIP_UITM.pdf & DIPLOMA_TRANSKRIP_PMJ.pdf
```

## Live Site
Hosted via GitHub Pages at **https://el-bytes.github.io/** (Repository: [EL-Bytes/EL-Bytes.github.io](https://github.com/EL-Bytes/EL-Bytes.github.io)).

### Quick Hosting Notes
- **GitHub Pages:** Deployed directly from the `main` branch root of `EL-Bytes.github.io` (`index.html`, `projects.html`, `styles.css`, `data.js`, `app.js`, and `assets/`).
- **Zero Build Step:** Pure static HTML/CSS/JS — edit `data.js` and push to `main` to update your live site automatically.

## Privacy Note
For public web safety, your Malaysian IC number, exact house street number, and personal referee details are omitted from the HTML website (`Seremban, Negeri Sembilan, Malaysia` is shown instead). Edit `data.js` anytime to update text, links, or project entries.
