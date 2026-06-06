const fs = require('fs');
const path = require('path');
const pptxgen = require('./backend/node_modules/pptxgenjs');
const PDFDocument = require('./backend/node_modules/pdfkit');

// Paths to files
const WORKSPACE_DIR = 'f:/product/Velra-Website';
const LOGO_PATH = path.join(WORKSPACE_DIR, 'velra-logo.png');
const BANNER_PATH = path.join(WORKSPACE_DIR, 'brand-banner.png');

console.log("Starting Velra Document Generator...");
console.log("Workspace Directory:", WORKSPACE_DIR);
console.log("Logo Path:", LOGO_PATH);

// Helper function to check if file exists
function fileExists(p) {
    try {
        return fs.existsSync(p);
    } catch (e) {
        return false;
    }
}

// Ensure output directories exist
const outputPptxDir = path.join(WORKSPACE_DIR);
const outputPdfDir = path.join(WORKSPACE_DIR);

// Colors for branding
const COLORS = {
    forestGreen: "1B5E20",
    forestGreenHex: "#1B5E20",
    softGold: "C5A059",
    softGoldHex: "#C5A059",
    darkCharcoal: "212121",
    darkCharcoalHex: "#212121",
    lightGray: "F5F7F6",
    lightGrayHex: "#F5F7F6",
    white: "FFFFFF",
    whiteHex: "#FFFFFF",
    alertRed: "C62828",
    alertRedHex: "#C62828"
};

// ============================================================================
// 1. GENERATE OWNER'S MANUAL (PPTX)
// ============================================================================
function generateOwnersPptx() {
    console.log("Generating Owner's Manual PPTX...");
    const pptx = new pptxgen();
    pptx.layout = "LAYOUT_16x9";
    pptx.defineSlideMaster({
        title: "VELRA_MASTER",
        background: { fill: COLORS.lightGray },
        slideNumber: { x: 9.3, y: 5.3, color: COLORS.forestGreen, fontSize: 10 }
    });

    // --- Slide 1: Cover ---
    let s1 = pptx.addSlide();
    s1.background = { fill: COLORS.forestGreen };
    s1.addText("🍀 VELRA HERBAL PLATFORM", { x: 0.8, y: 1.5, w: 8.4, h: 0.8, fontSize: 32, bold: true, color: COLORS.white });
    s1.addText("Store Owner's Operations Manual", { x: 0.8, y: 2.3, w: 8.4, h: 0.6, fontSize: 20, color: COLORS.softGold });
    s1.addText("A Non-Technical Guide to Running, Monitoring & Growing the Brand", { x: 0.8, y: 3.0, w: 8.4, h: 0.5, fontSize: 14, color: COLORS.white });
    s1.addText("Version 1.0 • May 2026", { x: 0.8, y: 4.5, w: 4.0, h: 0.3, fontSize: 11, color: COLORS.lightGray });
    if (fileExists(LOGO_PATH)) {
        s1.addImage({ path: LOGO_PATH, x: 7.2, y: 3.5, w: 2.0, h: 1.6 });
    }

    // --- Slide 2: Table of Contents ---
    let s2 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s2, "Table of Contents");
    const tocItems = [
        "1. Business Overview & Brand Model",
        "2. Storefront Navigation & Checkout Workflow",
        "3. Core Order Lifecycle Management",
        "4. Automated Inventory & Restocking Lifecycle",
        "5. Revenue & COD Financial Operations",
        "6. Daily, Weekly, and Monthly Checklists",
        "7. Key Performance Indicators (KPIs) & Growth Roadmap"
    ];
    tocItems.forEach((item, idx) => {
        s2.addText(item, { x: 1.0, y: 1.3 + (idx * 0.5), w: 8.0, h: 0.4, fontSize: 14, color: COLORS.darkCharcoal, bold: true });
    });

    // --- Slide 3: Business Overview ---
    let s3 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s3, "1. Business Overview");
    s3.addText("Direct-To-Consumer (D2C) Model", { x: 0.8, y: 1.2, w: 4.0, h: 0.4, fontSize: 16, bold: true, color: COLORS.forestGreen });
    s3.addText("Velra Herbal is a digital storefront designed to sell natural beauty and wellness packages directly to customers across India. Built with local search tools, automated stock controls, and embedded Razorpay integrations, the platform ensures rapid customer transactions with zero monthly subscription overhead.", { x: 0.8, y: 1.7, w: 4.0, h: 3.2, fontSize: 12, color: COLORS.darkCharcoal });

    s3.addShape('rect', { x: 5.2, y: 1.2, w: 4.0, h: 3.8, fill: COLORS.white, line: { color: COLORS.softGold, width: 1.5 } });
    s3.addText("Core Product Lines", { x: 5.4, y: 1.4, w: 3.6, h: 0.4, fontSize: 14, bold: true, color: COLORS.forestGreen });
    s3.addText("• Face Care Packs: Premium blends targeting skin rejuvenation.\n• Hair Care Blends: Botanical hair packs for root strengthening.\n• Curated Gift Combo Boxes: Specially packaged routines for complete self-care wellness.", { x: 5.4, y: 1.9, w: 3.6, h: 2.8, fontSize: 12, color: COLORS.darkCharcoal });

    // --- Slide 4: Customer Journey Map ---
    let s4 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s4, "2. Customer Journey Map");
    const steps = [
        { title: "Landing", sub: "index.html", desc: "Hero view, bestsellers" },
        { title: "Browse", sub: "shop.html", desc: "Category filter, search" },
        { title: "Detail", sub: "product.html", desc: "Add-to-cart selection" },
        { title: "Checkout", sub: "checkout.html", desc: "Shipping detail form" },
        { title: "Payment", sub: "Razorpay / COD", desc: "Secure transaction" },
        { title: "Receipt", sub: "invoice.html", desc: "Print/Save Invoice" }
    ];
    steps.forEach((step, idx) => {
        let x = 0.6 + (idx * 1.5);
        let y = 1.6;
        s4.addShape('roundRect', { x: x, y: y, w: 1.3, h: 2.0, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
        s4.addText(step.title, { x: x + 0.05, y: y + 0.1, w: 1.2, h: 0.3, fontSize: 12, bold: true, color: COLORS.forestGreen, align: "center" });
        s4.addText(step.sub, { x: x + 0.05, y: y + 0.45, w: 1.2, h: 0.3, fontSize: 10, italic: true, color: COLORS.softGold, align: "center" });
        s4.addText(step.desc, { x: x + 0.05, y: y + 0.8, w: 1.2, h: 1.1, fontSize: 9, color: COLORS.darkCharcoal, align: "center" });

        if (idx < steps.length - 1) {
            s4.addText("➔", { x: x + 1.35, y: y + 0.8, w: 0.2, h: 0.4, fontSize: 18, color: COLORS.softGold });
        }
    });
    s4.addText("[Screenshot Placeholder: Front page banner and bestsellers]", { x: 1.0, y: 4.2, w: 8.0, h: 0.5, fontSize: 11, italic: true, align: "center", color: COLORS.softGold });

    // --- Slide 5: Order Lifecycle ---
    let s5 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s5, "3. Order Lifecycle Management");
    const statuses = [
        { name: "Pending", desc: "Awaiting payment (COD or Online initialization)" },
        { name: "Paid", desc: "Payment confirmed via API, order released to warehouse" },
        { name: "Processing", desc: "Order details printed, herbal product packaged" },
        { name: "Shipped", desc: "Handed over to Delhivery/BlueDart with tracking ID" },
        { name: "Delivered", desc: "Confirmed receipt at customer delivery address" }
    ];
    statuses.forEach((status, idx) => {
        let x = 0.6 + (idx * 1.8);
        let y = 1.6;
        s5.addShape('roundRect', { x: x, y: y, w: 1.6, h: 2.2, fill: COLORS.forestGreen, line: { color: COLORS.softGold, width: 1 } });
        s5.addText(status.name, { x: x + 0.05, y: y + 0.1, w: 1.5, h: 0.3, fontSize: 13, bold: true, color: COLORS.white, align: "center" });
        s5.addText(status.desc, { x: x + 0.05, y: y + 0.6, w: 1.5, h: 1.5, fontSize: 10, color: COLORS.lightGray, align: "center" });

        if (idx < statuses.length - 1) {
            s5.addText("➔", { x: x + 1.65, y: y + 0.9, w: 0.2, h: 0.4, fontSize: 18, color: COLORS.softGold });
        }
    });
    s5.addText("[Screenshot Placeholder: Admin dashboard orders management list showing pending, processing, and shipped categories]", { x: 1.0, y: 4.4, w: 8.0, h: 0.4, fontSize: 11, italic: true, align: "center", color: COLORS.softGold });

    // --- Slide 6: Inventory & Auto-Stock ---
    let s6 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s6, "4. Inventory & Restocking Lifecycle");
    s6.addText("Auto-Stock Trigger Cycle", { x: 0.8, y: 1.2, w: 4.0, h: 0.4, fontSize: 16, bold: true, color: COLORS.forestGreen });
    s6.addText("The database uses an automated trigger function. Every customer transaction records a negative unit flow in the transaction log, immediately decrementing product stock. Once stock hits zero, the storefront disables the buy button, protecting you from unfillable backorders.", { x: 0.8, y: 1.7, w: 4.0, h: 3.2, fontSize: 12, color: COLORS.darkCharcoal });

    s6.addShape('rect', { x: 5.2, y: 1.2, w: 4.0, h: 3.8, fill: COLORS.white, line: { color: COLORS.softGold, width: 1.5 } });
    s6.addText("Restocking Process (SOP)", { x: 5.4, y: 1.4, w: 3.6, h: 0.4, fontSize: 14, bold: true, color: COLORS.forestGreen });
    s6.addText("1. Monitor: Daily review of the low-stock alert list.\n2. Threshold: Production reorder triggered when stock drops to 15.\n3. Log: Restock shipments are registered via the admin interface to update stock quantities on the storefront immediately.", { x: 5.4, y: 1.9, w: 3.6, h: 2.8, fontSize: 12, color: COLORS.darkCharcoal });

    // --- Slide 7: Daily / Weekly / Monthly Checklist ---
    let s7 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s7, "5. Operations Checklist");
    s7.addShape('rect', { x: 0.5, y: 1.3, w: 2.8, h: 3.6, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
    s7.addText("Daily Tasks", { x: 0.6, y: 1.4, w: 2.6, h: 0.4, fontSize: 14, bold: true, color: COLORS.forestGreen, align: "center" });
    s7.addText("• Open admin board at 9 AM\n• Print paid order invoices\n• Process and package products\n• Hand over shipments to courier\n• Respond to contact messages", { x: 0.6, y: 1.9, w: 2.6, h: 2.8, fontSize: 10.5, color: COLORS.darkCharcoal });

    s7.addShape('rect', { x: 3.6, y: 1.3, w: 2.8, h: 3.6, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
    s7.addText("Weekly Tasks", { x: 3.7, y: 1.4, w: 2.6, h: 0.4, fontSize: 14, bold: true, color: COLORS.forestGreen, align: "center" });
    s7.addText("• Check for low-stock items\n• Verify weekly COD deposits\n• Confirm courier tracking logs\n• Verify database backup was completed by technical administrator", { x: 3.7, y: 1.9, w: 2.6, h: 2.8, fontSize: 10.5, color: COLORS.darkCharcoal });

    s7.addShape('rect', { x: 6.7, y: 1.3, w: 2.8, h: 3.6, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
    s7.addText("Monthly Tasks", { x: 6.8, y: 1.4, w: 2.6, h: 0.4, fontSize: 14, bold: true, color: COLORS.forestGreen, align: "center" });
    s7.addText("• Generate sales/revenue reports\n• Track best-selling packages\n• Audit customer segments\n• Order fresh packaging and raw materials for next month", { x: 6.8, y: 1.9, w: 2.6, h: 2.8, fontSize: 10.5, color: COLORS.darkCharcoal });

    // --- Slide 8: Future Roadmap ---
    let s8 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s8, "6. Future Roadmap Phases");
    const phases = [
        { name: "Phase 2", desc: "SMTP Emails, SEO tags, Analytics" },
        { name: "Phase 3", desc: "Promo Coupons, Reviews, WhatsApp notifications" },
        { name: "Phase 4", desc: "Customer Mobile App, Loyalty Points, Subscriptions" },
        { name: "Phase 5", desc: "Multi-vendor support, AI Recommendations, Auto-Restock" }
    ];
    phases.forEach((phase, idx) => {
        let x = 0.5 + (idx * 2.3);
        let y = 1.8;
        s8.addShape('roundRect', { x: x, y: y, w: 2.1, h: 2.2, fill: COLORS.forestGreen, line: { color: COLORS.softGold, width: 1 } });
        s8.addText(phase.name, { x: x + 0.05, y: y + 0.1, w: 2.0, h: 0.3, fontSize: 14, bold: true, color: COLORS.white, align: "center" });
        s8.addText(phase.desc, { x: x + 0.05, y: y + 0.6, w: 2.0, h: 1.5, fontSize: 11, color: COLORS.lightGray, align: "center" });
    });

    pptx.writeFile({ fileName: path.join(outputPptxDir, "Velra_Owners_Manual.pptx") })
        .then(f => console.log("Owner's Manual PPTX Generated successfully!"))
        .catch(err => console.error("Error generating Owner's PPTX:", err));
}

// ============================================================================
// 2. GENERATE ADMINISTRATOR MANUAL (PPTX) - CONFIDENTIAL
// ============================================================================
function generateAdminPptx() {
    console.log("Generating Administrator Manual PPTX...");
    const pptx = new pptxgen();
    pptx.layout = "LAYOUT_16x9";
    pptx.defineSlideMaster({
        title: "VELRA_MASTER",
        background: { fill: COLORS.lightGray },
        slideNumber: { x: 9.3, y: 5.3, color: COLORS.alertRed, fontSize: 10 }
    });

    // --- Slide 1: Cover ---
    let s1 = pptx.addSlide();
    s1.background = { fill: COLORS.alertRed };
    s1.addText("🛡️ VELRA HERBAL SYSTEM", { x: 0.8, y: 1.2, w: 8.4, h: 0.8, fontSize: 32, bold: true, color: COLORS.white });
    s1.addText("Technical Administrator Manual", { x: 0.8, y: 2.0, w: 8.4, h: 0.6, fontSize: 22, color: COLORS.softGold });
    s1.addText("CONFIDENTIAL - RESTRICTED ACCESS", { x: 0.8, y: 2.7, w: 8.4, h: 0.4, fontSize: 14, bold: true, color: COLORS.white });
    s1.addText("Contains system credentials, JWT secrets, database connection details, and disaster recovery commands.", { x: 0.8, y: 3.2, w: 8.4, h: 0.8, fontSize: 12, color: COLORS.lightGray });
    s1.addText("Version 1.0 • May 2026", { x: 0.8, y: 4.5, w: 4.0, h: 0.3, fontSize: 11, color: COLORS.lightGray });

    // --- Slide 2: Credentials Vault ---
    let s2 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s2, "1. Credentials Vault (Local Dev Defaults)");
    
    s2.addShape('rect', { x: 0.8, y: 1.2, w: 4.0, h: 3.6, fill: COLORS.white, line: { color: COLORS.alertRed, width: 1.5 } });
    s2.addText("System Admin Login", { x: 0.9, y: 1.3, w: 3.8, h: 0.4, fontSize: 14, bold: true, color: COLORS.alertRed });
    s2.addText("• Admin URL: admin.html\n• Login Email: admin@velraherbal.com\n• Default Password: adminpassword123\n• JWT Secret: supersecretvelraherbaljwtkey12345\n• JWT Expire Time: 24h", { x: 0.9, y: 1.8, w: 3.8, h: 2.8, fontSize: 11, color: COLORS.darkCharcoal });

    s2.addShape('rect', { x: 5.2, y: 1.2, w: 4.0, h: 3.6, fill: COLORS.white, line: { color: COLORS.alertRed, width: 1.5 } });
    s2.addText("Database Access Vault", { x: 5.3, y: 1.3, w: 3.8, h: 0.4, fontSize: 14, bold: true, color: COLORS.alertRed });
    s2.addText("• DB Type: PostgreSQL 18.x\n• DB Name: velra_db\n• Port: 5432\n• DB User: postgres\n• DB Password: root123\n• Local File Directory:\n  D:\\postgress sql\\data\\", { x: 5.3, y: 1.8, w: 3.8, h: 2.8, fontSize: 11, color: COLORS.darkCharcoal });

    // --- Slide 3: Admin & Dashboard Workflows ---
    let s3 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s3, "2. Operational Workflows");
    s3.addText("Admin Login Workflow", { x: 0.8, y: 1.2, w: 4.0, h: 0.4, fontSize: 14, bold: true, color: COLORS.alertRed });
    s3.addText("Admin submits email/password -> Express Router invokes auth validation -> bcrypt compares inputs against database hash -> valid credentials return a signed JWT token to the browser local storage.", { x: 0.8, y: 1.6, w: 4.0, h: 1.2, fontSize: 11, color: COLORS.darkCharcoal });

    s3.addText("Dashboard Metrics Workflow", { x: 0.8, y: 3.0, w: 4.0, h: 0.4, fontSize: 14, bold: true, color: COLORS.alertRed });
    s3.addText("Admin browser makes requests to /api/v1/admin/dashboard including JWT token. Auth check runs. Queries are executed across orders, inventory_transactions, and customer registries to render metrics.", { x: 0.8, y: 3.4, w: 4.0, h: 1.2, fontSize: 11, color: COLORS.darkCharcoal });

    s3.addShape('rect', { x: 5.2, y: 1.2, w: 4.0, h: 3.6, fill: COLORS.white, line: { color: COLORS.alertRed, width: 1.5 } });
    s3.addText("Core Admin Modules", { x: 5.3, y: 1.4, w: 3.8, h: 0.4, fontSize: 14, bold: true, color: COLORS.alertRed });
    s3.addText("• Order Manager: Updates processing statuses.\n• Product Manager: Controls product detail attributes.\n• Customer Registry: Aggregates lifetime orders.\n• Inventory Audit Log: Tracks stock transactions.", { x: 5.3, y: 1.9, w: 3.8, h: 2.8, fontSize: 11, color: COLORS.darkCharcoal });

    // --- Slide 4: Backup Workflows ---
    let s4 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s4, "3. Backup Procedures & Workflows");
    s4.addText("Backup Execution Process", { x: 0.8, y: 1.2, w: 4.0, h: 0.4, fontSize: 16, bold: true, color: COLORS.alertRed });
    s4.addText("Manual backup relies on the pg_dump CLI utility, generating a compressed binary layout. To protect against drive corruption, copy the backup files off-site (cloud storage, secondary nodes) weekly.", { x: 0.8, y: 1.7, w: 4.0, h: 3.2, fontSize: 12, color: COLORS.darkCharcoal });

    s4.addShape('rect', { x: 5.2, y: 1.2, w: 4.0, h: 3.8, fill: COLORS.white, line: { color: COLORS.alertRed, width: 1.5 } });
    s4.addText("PowerShell Command", { x: 5.4, y: 1.4, w: 3.6, h: 0.4, fontSize: 14, bold: true, color: COLORS.alertRed });
    s4.addText("Run as Administrator in PowerShell:\n\n$date = Get-Date -Format 'yyyy-MM-dd'\n\n& 'D:\\postgress sql\\bin\\pg_dump.exe' -U postgres -d velra_db -F c -f 'F:\\product\\Velra-Website\\backend\\velra_db_backup_$date.dump'", { x: 5.4, y: 1.9, w: 3.6, h: 2.8, fontSize: 10.5, fontFace: "Courier New", color: COLORS.darkCharcoal });

    // --- Slide 5: Restore Workflows ---
    let s5 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s5, "4. Restore Procedures & Workflows");
    s5.addText("Database Restore Process", { x: 0.8, y: 1.2, w: 4.0, h: 0.4, fontSize: 16, bold: true, color: COLORS.alertRed });
    s5.addText("Warning: Restoring wipes current operational logs. Terminate the Node.js process to close active connections, drop the database, recreate a fresh schema instance, and run the pg_restore command.", { x: 0.8, y: 1.7, w: 4.0, h: 3.2, fontSize: 12, color: COLORS.darkCharcoal });

    s5.addShape('rect', { x: 5.2, y: 1.2, w: 4.0, h: 3.8, fill: COLORS.white, line: { color: COLORS.alertRed, width: 1.5 } });
    s5.addText("Restoration Commands", { x: 5.4, y: 1.4, w: 3.6, h: 0.4, fontSize: 14, bold: true, color: COLORS.alertRed });
    s5.addText("Drop and recreate database:\nDROP DATABASE IF EXISTS velra_db;\nCREATE DATABASE velra_db;\n\nRun pg_restore:\n& 'D:\\postgress sql\\bin\\pg_restore.exe' -U postgres -d velra_db 'F:\\path\\to\\backup.dump'", { x: 5.4, y: 1.9, w: 3.6, h: 2.8, fontSize: 10, fontFace: "Courier New", color: COLORS.darkCharcoal });

    // --- Slide 6: Emergency Operations ---
    let s6 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s6, "5. Emergency Operations Procedures");
    s6.addShape('rect', { x: 0.8, y: 1.2, w: 4.0, h: 3.6, fill: COLORS.white, line: { color: COLORS.alertRed, width: 1.5 } });
    s6.addText("Data Corruption Recovery", { x: 0.9, y: 1.3, w: 3.8, h: 0.4, fontSize: 14, bold: true, color: COLORS.alertRed });
    s6.addText("1. Stop Node API server immediately to prevent further writes.\n2. Delete local postgres PID lock file if startup refuses.\n3. Drop database and recreate structure.\n4. Restore database from the most recent backup dump.\n5. Restart Node server and run check scripts.", { x: 0.9, y: 1.8, w: 3.8, h: 2.8, fontSize: 11, color: COLORS.darkCharcoal });

    s6.addShape('rect', { x: 5.2, y: 1.2, w: 4.0, h: 3.6, fill: COLORS.white, line: { color: COLORS.alertRed, width: 1.5 } });
    s6.addText("System Compromise Protocol", { x: 5.3, y: 1.3, w: 3.8, h: 0.4, fontSize: 14, bold: true, color: COLORS.alertRed });
    s6.addText("1. Force close Node server processes.\n2. Access DB and change master password: ALTER USER postgres WITH PASSWORD 'NewStrongPassword';\n3. Generate fresh JWT secret string in .env.\n4. Change admin login password hash.\n5. Restart services; check logs.", { x: 5.3, y: 1.8, w: 3.8, h: 2.8, fontSize: 11, color: COLORS.darkCharcoal });

    pptx.writeFile({ fileName: path.join(outputPptxDir, "Velra_Administrator_Manual.pptx") })
        .then(f => console.log("Admin Manual PPTX Generated successfully!"))
        .catch(err => console.error("Error generating Admin PPTX:", err));
}

// ============================================================================
// 3. GENERATE DEVELOPER REFERENCE GUIDE (PPTX)
// ============================================================================
function generateDeveloperPptx() {
    console.log("Generating Developer Guide PPTX...");
    const pptx = new pptxgen();
    pptx.layout = "LAYOUT_16x9";
    pptx.defineSlideMaster({
        title: "VELRA_MASTER",
        background: { fill: COLORS.lightGray },
        slideNumber: { x: 9.3, y: 5.3, color: COLORS.forestGreen, fontSize: 10 }
    });

    // --- Slide 1: Cover ---
    let s1 = pptx.addSlide();
    s1.background = { fill: COLORS.forestGreen };
    s1.addText("💻 VELRA DEVELOPER GUIDE", { x: 0.8, y: 1.5, w: 8.4, h: 0.8, fontSize: 32, bold: true, color: COLORS.white });
    s1.addText("Developer Reference & Architecture Handbook", { x: 0.8, y: 2.3, w: 8.4, h: 0.6, fontSize: 20, color: COLORS.softGold });
    s1.addText("Core Stack, API Specifications & Schema Layouts", { x: 0.8, y: 3.0, w: 8.4, h: 0.5, fontSize: 14, color: COLORS.white });
    s1.addText("Version 1.0 • May 2026", { x: 0.8, y: 4.5, w: 4.0, h: 0.3, fontSize: 11, color: COLORS.lightGray });

    // --- Slide 2: Tech Stack ---
    let s2 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s2, "1. Core Technology Stack");
    
    s2.addShape('rect', { x: 0.6, y: 1.3, w: 2.7, h: 3.6, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
    s2.addText("Client UI layer", { x: 0.7, y: 1.4, w: 2.5, h: 0.4, fontSize: 14, bold: true, color: COLORS.forestGreen, align: "center" });
    s2.addText("• Static HTML5 semantic layout\n• Vanilla CSS3 variables & animations\n• ES6+ JavaScript async client fetching\n• Native browser LocalStorage state\n• Google Fonts integration", { x: 0.7, y: 1.9, w: 2.5, h: 2.8, fontSize: 11, color: COLORS.darkCharcoal });

    s2.addShape('rect', { x: 3.65, y: 1.3, w: 2.7, h: 3.6, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
    s2.addText("API Backend Server", { x: 3.75, y: 1.4, w: 2.5, h: 0.4, fontSize: 14, bold: true, color: COLORS.forestGreen, align: "center" });
    s2.addText("• Node.js v24 runtime engine\n• Express.js routing framework\n• node-postgres connection pool\n• Helmet security header middleware\n• express-rate-limit protection", { x: 3.75, y: 1.9, w: 2.5, h: 2.8, fontSize: 11, color: COLORS.darkCharcoal });

    s2.addShape('rect', { x: 6.7, y: 1.3, w: 2.7, h: 3.6, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
    s2.addText("Database Storage", { x: 6.8, y: 1.4, w: 2.5, h: 0.4, fontSize: 14, bold: true, color: COLORS.forestGreen, align: "center" });
    s2.addText("• PostgreSQL 18.x engine\n• ACID transaction controls\n• Auto-stock trigger function\n• Daily data segmentation scaffolding\n• Relational foreign key structures", { x: 6.8, y: 1.9, w: 2.5, h: 2.8, fontSize: 11, color: COLORS.darkCharcoal });

    // --- Slide 3: Architecture Diagram ---
    let s3 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s3, "2. Platform System Architecture");
    s3.addText("Client Browser", { x: 0.8, y: 1.3, w: 2.0, h: 0.4, fontSize: 14, bold: true, color: COLORS.forestGreen, align: "center" });
    s3.addShape('roundRect', { x: 0.8, y: 1.8, w: 2.0, h: 2.2, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 2 } });
    s3.addText("Static HTML/CSS\nVanilla JS\nLocalStorage State", { x: 0.9, y: 2.2, w: 1.8, h: 1.5, fontSize: 11, align: "center", color: COLORS.darkCharcoal });

    s3.addText("➔", { x: 3.0, y: 2.7, w: 0.4, h: 0.4, fontSize: 24, color: COLORS.softGold });

    s3.addText("Express API Backend", { x: 3.6, y: 1.3, w: 2.8, h: 0.4, fontSize: 14, bold: true, color: COLORS.forestGreen, align: "center" });
    s3.addShape('roundRect', { x: 3.6, y: 1.8, w: 2.8, h: 2.2, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 2 } });
    s3.addText("Express Router\nJoi Schemas\nControllers\nServices Layer", { x: 3.7, y: 2.2, w: 2.6, h: 1.5, fontSize: 11, align: "center", color: COLORS.darkCharcoal });

    s3.addText("➔", { x: 6.6, y: 2.7, w: 0.4, h: 0.4, fontSize: 24, color: COLORS.softGold });

    s3.addText("PostgreSQL Engine", { x: 7.2, y: 1.3, w: 2.0, h: 0.4, fontSize: 14, bold: true, color: COLORS.forestGreen, align: "center" });
    s3.addShape('roundRect', { x: 7.2, y: 1.8, w: 2.0, h: 2.2, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 2 } });
    s3.addText("Core Tables\nTriggers\nTransaction Audit Logs", { x: 7.3, y: 2.2, w: 1.8, h: 1.5, fontSize: 11, align: "center", color: COLORS.darkCharcoal });

    // --- Slide 4: Database ERD ---
    let s4 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s4, "3. Database Schema Relationships");
    
    s4.addShape('rect', { x: 0.8, y: 1.3, w: 2.2, h: 1.0, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
    s4.addText("customers\n• id (PK)\n• email (UQ)", { x: 0.9, y: 1.4, w: 2.0, h: 0.8, fontSize: 11, color: COLORS.darkCharcoal });

    s4.addText("1 ➔ n", { x: 1.8, y: 2.4, w: 0.5, h: 0.3, fontSize: 12, bold: true, color: COLORS.softGold });

    s4.addShape('rect', { x: 0.8, y: 2.8, w: 2.2, h: 1.8, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
    s4.addText("orders\n• id (PK)\n• order_id (UQ)\n• customer_id (FK)\n• total\n• payment_status\n• order_status", { x: 0.9, y: 2.9, w: 2.0, h: 1.6, fontSize: 10, color: COLORS.darkCharcoal });

    s4.addText("1 ➔ n", { x: 3.2, y: 3.5, w: 0.5, h: 0.3, fontSize: 12, bold: true, color: COLORS.softGold });

    s4.addShape('rect', { x: 3.9, y: 2.8, w: 2.2, h: 1.8, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
    s4.addText("order_items\n• id (PK)\n• order_id (FK)\n• product_id (FK)\n• quantity\n• unit_price\n• line_total", { x: 4.0, y: 2.9, w: 2.0, h: 1.6, fontSize: 10, color: COLORS.darkCharcoal });

    s4.addText("n ◄ 1", { x: 6.3, y: 3.5, w: 0.5, h: 0.3, fontSize: 12, bold: true, color: COLORS.softGold });

    s4.addShape('rect', { x: 7.0, y: 2.8, w: 2.2, h: 1.8, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
    s4.addText("products\n• id (PK)\n• sku (UQ)\n• name\n• price\n• stock_quantity\n• status", { x: 7.1, y: 2.9, w: 2.0, h: 1.6, fontSize: 10, color: COLORS.darkCharcoal });

    s4.addShape('rect', { x: 7.0, y: 1.3, w: 2.2, h: 1.0, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
    s4.addText("inventory_transactions\n• id (PK)\n• product_id (FK)\n• quantity", { x: 7.1, y: 1.4, w: 2.0, h: 0.8, fontSize: 9.5, color: COLORS.darkCharcoal });

    s4.addText("1 ➔ n", { x: 8.0, y: 2.4, w: 0.5, h: 0.3, fontSize: 12, bold: true, color: COLORS.softGold });

    // --- Slide 5: Modules System ---
    let s5 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s5, "4. Code Modules System Design");
    const modules = [
        { name: "Products Module", desc: "productController, productService. Reads product attributes, filters active records, controls out-of-stock limits." },
        { name: "Orders Module", desc: "orderController, orderService. Runs checkouts using atomic transactions; registers customer logs, item lists." },
        { name: "Payment Module", desc: "paymentController, paymentService. Interacts with Razorpay SDK; triggers mock transactions if keys are undefined." },
        { name: "Inventory Module", desc: "PostgreSQL update_product_stock function. Triggers on transaction log updates to edit product stock quantities." }
    ];
    modules.forEach((mod, idx) => {
        let x = 0.5 + (idx * 2.3);
        let y = 1.6;
        s5.addShape('rect', { x: x, y: y, w: 2.1, h: 3.2, fill: COLORS.white, line: { color: COLORS.forestGreen, width: 1.5 } });
        s5.addText(mod.name, { x: x + 0.05, y: y + 0.1, w: 2.0, h: 0.4, fontSize: 13, bold: true, color: COLORS.forestGreen, align: "center" });
        s5.addText(mod.desc, { x: x + 0.05, y: y + 0.6, w: 2.0, h: 2.5, fontSize: 10, color: COLORS.darkCharcoal });
    });

    // --- Slide 6: Deployment Pipeline ---
    let s6 = pptx.addSlide({ masterName: "VELRA_MASTER" });
    addHeader(s6, "5. Deployment & Upgrade Pipeline");
    s6.addText("Automated Deployment Workflow", { x: 0.8, y: 1.2, w: 4.0, h: 0.4, fontSize: 16, bold: true, color: COLORS.forestGreen });
    s6.addText("The codebase uses a simplified hosting approach. Static client files are served directly via Netlify CDN from your repository root (excluding backend folders). Express APIs and PostgreSQL containers deploy instantly to Railway, connected through system environment variables.", { x: 0.8, y: 1.7, w: 4.0, h: 3.2, fontSize: 12, color: COLORS.darkCharcoal });

    s6.addShape('rect', { x: 5.2, y: 1.2, w: 4.0, h: 3.8, fill: COLORS.white, line: { color: COLORS.softGold, width: 1.5 } });
    s6.addText("Release Protocol Checklist", { x: 5.4, y: 1.4, w: 3.6, h: 0.4, fontSize: 14, bold: true, color: COLORS.forestGreen });
    s6.addText("1. Code Verification: Execute node simulate_checkout.js locally.\n2. API Base URL: Verify script.js API base URL variable points to the production server.\n3. Environment Variables: Sync any newly added variables to the server environment.\n4. Database Updates: Execute structural DB schema updates.", { x: 5.4, y: 1.9, w: 3.6, h: 2.8, fontSize: 11, color: COLORS.darkCharcoal });

    pptx.writeFile({ fileName: path.join(outputPptxDir, "Velra_Developer_Reference_Guide.pptx") })
        .then(f => console.log("Developer Guide PPTX Generated successfully!"))
        .catch(err => console.error("Error generating Developer PPTX:", err));
}

// Helper to add matching headers to slides
function addHeader(slide, titleText) {
    slide.addShape('rect', { x: 0, y: 0, w: 10.0, h: 0.8, fill: COLORS.forestGreen });
    slide.addText(titleText, { x: 0.8, y: 0.15, w: 8.4, h: 0.5, fontSize: 18, bold: true, color: COLORS.white });
    slide.addShape('rect', { x: 0, y: 0.8, w: 10.0, h: 0.05, fill: COLORS.softGold });
}


// ============================================================================
// PDF GENERATION UTILITIES
// ============================================================================

// Helper to draw headers on PDFs
function drawPdfHeader(doc, titleText, confidential = false) {
    doc.rect(0, 0, doc.page.width, 50).fill(COLORS.forestGreenHex);
    doc.fillColor(COLORS.whiteHex).fontSize(14).font('Helvetica-Bold').text(titleText, 40, 18);
    doc.rect(0, 50, doc.page.width, 3).fill(COLORS.softGoldHex);
    
    if (confidential) {
        doc.fillColor(COLORS.alertRedHex).fontSize(10).font('Helvetica-Bold').text("CONFIDENTIAL - SYSTEM ADMINISTRATORS ONLY", doc.page.width - 320, 20, { width: 300, align: "right" });
    }
}

// Helper to draw footers on PDFs
function drawPdfFooter(doc, pageNum) {
    doc.rect(0, doc.page.height - 30, doc.page.width, 30).fill(COLORS.lightGrayHex);
    doc.fillColor(COLORS.forestGreenHex).fontSize(9).font('Helvetica').text(`Page ${pageNum}`, doc.page.width - 70, doc.page.height - 20);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(9).text("Velra Herbal E-commerce Platform Manuals", 40, doc.page.height - 20);
}

// Helper to draw visual callouts
function drawCallout(doc, text, x, y, w, h, header = "IMPORTANT NOTICE", type = "info") {
    const boxColor = type === "alert" ? COLORS.alertRedHex : COLORS.forestGreenHex;
    const bgColor = COLORS.lightGrayHex;
    
    doc.rect(x, y, w, h).fill(bgColor);
    doc.rect(x, y, 4, h).fill(boxColor);
    
    doc.fillColor(boxColor).fontSize(10).font('Helvetica-Bold').text(header, x + 15, y + 10);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(9).font('Helvetica').text(text, x + 15, y + 25, { width: w - 30 });
}

// ============================================================================
// 1. GENERATE OWNER'S MANUAL (PDF)
// ============================================================================
function generateOwnersPdf() {
    console.log("Generating Owner's Manual PDF...");
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const outputStream = fs.createWriteStream(path.join(outputPdfDir, "Velra_Owners_Manual.pdf"));
    doc.pipe(outputStream);

    // --- Page 1: Cover ---
    doc.rect(0, 0, doc.page.width, doc.page.height).fill(COLORS.forestGreenHex);
    doc.fillColor(COLORS.whiteHex).fontSize(26).font('Helvetica-Bold').text("🍀 VELRA HERBAL PLATFORM", 50, 200);
    doc.rect(50, 235, doc.page.width - 100, 3).fill(COLORS.softGoldHex);
    doc.fillColor(COLORS.softGoldHex).fontSize(18).text("Store Owner's Operations Manual", 50, 250);
    doc.fillColor(COLORS.whiteHex).fontSize(11).font('Helvetica').text("A comprehensive, non-technical guide to running, auditing,\nand expanding your herbal e-commerce business storefront.", 50, 280, { lineGap: 5 });
    doc.text("Version 1.0 • May 2026", 50, 480);
    
    if (fileExists(LOGO_PATH)) {
        doc.image(LOGO_PATH, doc.page.width - 200, doc.page.height - 200, { width: 150 });
    }
    
    // --- Page 2: TOC & Overview ---
    doc.addPage();
    drawPdfHeader(doc, "Velra Owner's Manual • Table of Contents");
    
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(14).font('Helvetica-Bold').text("Table of Contents", 40, 75);
    const toc = [
        "1. Business Operations & Catalog Overview",
        "2. Visual Customer Journey Map",
        "3. Core Order Lifecycle States",
        "4. Inventory Control & Auto-Stock Trigger Loop",
        "5. Financials: Revenue & COD Collections",
        "6. Daily, Weekly, and Monthly Operations Schedules",
        "7. Core KPIs & Growth Roadmap Phases"
    ];
    toc.forEach((item, i) => {
        doc.fontSize(11).font('Helvetica').text(item, 50, 110 + (i * 25));
        doc.rect(50, 126 + (i * 25), doc.page.width - 100, 0.5).fill("#E0E0E0");
    });
    
    drawCallout(doc, "This manual contains operational workflows and lists processes. For systems passwords, setup keys, and recovery scripts, refer to the Confidential Administrator Handbook.", 40, 310, doc.page.width - 80, 70, "SECURITY NOTICE", "info");
    
    drawPdfFooter(doc, 2);

    // --- Page 3: Customer Journey & Order States ---
    doc.addPage();
    drawPdfHeader(doc, "1. Customer Experience & Order Workflows");
    
    doc.fillColor(COLORS.forestGreenHex).fontSize(12).font('Helvetica-Bold').text("Customer Journey Experience Map", 40, 75);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(10).font('Helvetica')
       .text("Users enter the storefront via the Homepage (index.html), browse active packages on the Shop page (shop.html), and check single items inside Product view (product.html). Customers then add items to their local cart drawer and proceed to the Checkout screen (checkout.html). The transaction completes through COD or online payments, redirecting the user to the Confirmation screen and providing a print-ready Invoice receipt.", 40, 95, { width: doc.page.width - 80, lineGap: 4 });

    // Customer Journey Graphic
    doc.rect(40, 175, doc.page.width - 80, 50).fill(COLORS.lightGrayHex);
    doc.fillColor(COLORS.forestGreenHex).fontSize(10).font('Helvetica-Bold')
       .text("Home Page ➔ Shop List ➔ Product View ➔ Cart Drawer ➔ Checkout Form ➔ Invoice Print", 50, 195, { align: "center", width: doc.page.width - 100 });

    doc.fillColor(COLORS.forestGreenHex).fontSize(12).font('Helvetica-Bold').text("Order Lifecycle Status Sequence", 40, 245);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(10).font('Helvetica')
       .text("Every checkout transaction goes through five structural order status steps to ensure accurate deliveries:", 40, 265, { width: doc.page.width - 80 });

    const orderSteps = [
        "• Pending Payment: Awaiting financial clearance (defaults for Cash on Delivery and initialized online cards).",
        "• Paid: The payment API successfully logs a confirmation. Order released for packing.",
        "• Processing: The product is printed, packaged, and labeled in the warehouse.",
        "• Shipped: The package is handed over to a courier provider. Tracking details are registered.",
        "• Delivered: Delivery is completed. Settlement loops close."
    ];
    orderSteps.forEach((s, idx) => {
        doc.fontSize(9.5).text(s, 50, 290 + (idx * 22), { width: doc.page.width - 100 });
    });

    drawPdfFooter(doc, 3);

    // --- Page 4: Inventory & Operations Checklist ---
    doc.addPage();
    drawPdfHeader(doc, "2. Inventory System & Operations Checklists");
    
    doc.fillColor(COLORS.forestGreenHex).fontSize(12).font('Helvetica-Bold').text("Automated Inventory Sync Trigger", 40, 75);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(10).font('Helvetica')
       .text("The storefront connects directly to your database stock levels. When checkout transactions occur, a trigger in PostgreSQL automatically subtracts the purchased units from your catalog. If product quantities reach zero, the item is marked as out-of-stock, disabling purchases and preventing unfillable backorders.", 40, 95, { width: doc.page.width - 80, lineGap: 4 });

    // Draw table for operational schedules
    doc.fillColor(COLORS.forestGreenHex).fontSize(12).font('Helvetica-Bold').text("Operations Routine Checklists", 40, 185);
    
    // Table headers
    doc.rect(40, 205, doc.page.width - 80, 20).fill(COLORS.forestGreenHex);
    doc.fillColor(COLORS.whiteHex).fontSize(9.5).font('Helvetica-Bold').text("Frequency", 50, 210);
    doc.text("Task Responsibilities", 150, 210);
    doc.text("Expected System Outcome", 380, 210);

    const rows = [
        ["Daily", "Open admin board; process paid orders; dispatch parcels; answer support messages.", "Dispatches completed within 24h."],
        ["Weekly", "Check for low-stock warnings (<=15); reconcile COD deposits; verify backup completes.", "Stock balanced. Safe backups confirmed."],
        ["Monthly", "Run revenue reports; check top bestsellers; restock raw packaging; audit database logs.", "Commercial statistics logged."]
    ];

    rows.forEach((row, i) => {
        const y = 230 + (i * 45);
        doc.rect(40, y - 5, doc.page.width - 80, 45).fill(i % 2 === 0 ? COLORS.lightGrayHex : COLORS.whiteHex);
        doc.fillColor(COLORS.darkCharcoalHex).fontSize(9).font('Helvetica-Bold').text(row[0], 50, y + 10);
        doc.font('Helvetica').text(row[1], 150, y + 5, { width: 210, lineGap: 2 });
        doc.text(row[2], 380, y + 10, { width: 160 });
    });

    drawPdfFooter(doc, 4);

    // --- Page 5: BI, KPIs, and Roadmap ---
    doc.addPage();
    drawPdfHeader(doc, "3. Business Intelligence & Roadmap");
    
    doc.fillColor(COLORS.forestGreenHex).fontSize(12).font('Helvetica-Bold').text("Core KPI Threshold Parameters", 40, 75);
    
    const kpis = [
        "1. Monthly Total Revenue: Tracks net sales across Paid, Processing, and Shipped transactions.",
        "2. Average Order Value (AOV): Gross revenues divided by transactions. Target: INR 350+.",
        "3. Repeat Purchase Rate: Tracks returning customer ratios. Target: 25%+.",
        "4. low-stock triggers: Low-stock flags are triggered automatically in the admin panel if stock <= 15."
    ];
    kpis.forEach((k, idx) => {
        doc.fillColor(COLORS.darkCharcoalHex).fontSize(10).font('Helvetica').text(k, 50, 95 + (idx * 22), { width: doc.page.width - 100 });
    });

    doc.fillColor(COLORS.forestGreenHex).fontSize(12).font('Helvetica-Bold').text("Business Growth Roadmap Phases", 40, 205);
    const pdfRoadmap = [
        "• Phase 2: Add SMTP email notifications, SEO tag configurations, and clean visitor analytics.",
        "• Phase 3: Add coupons and discount code validation, customer reviews, and WhatsApp notifications.",
        "• Phase 4: Create a dedicated customer mobile app, customer loyalty points, and recurring subscriptions.",
        "• Phase 5: Support multi-vendor integrations, AI product recommendations, and predictive restocking."
    ];
    pdfRoadmap.forEach((p, idx) => {
        doc.fillColor(COLORS.darkCharcoalHex).fontSize(9.5).font('Helvetica').text(p, 50, 225 + (idx * 25), { width: doc.page.width - 100, lineGap: 3 });
    });

    drawPdfFooter(doc, 5);

    doc.end();
    outputStream.on('finish', () => console.log("Owner's Manual PDF Generated successfully!"));
}

// ============================================================================
// 2. GENERATE ADMINISTRATOR MANUAL (PDF) - CONFIDENTIAL
// ============================================================================
function generateAdminPdf() {
    console.log("Generating Administrator Manual PDF...");
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const outputStream = fs.createWriteStream(path.join(outputPdfDir, "Velra_Administrator_Manual.pdf"));
    doc.pipe(outputStream);

    // --- Page 1: Cover ---
    doc.rect(0, 0, doc.page.width, doc.page.height).fill(COLORS.alertRedHex);
    doc.fillColor(COLORS.whiteHex).fontSize(26).font('Helvetica-Bold').text("🛡️ VELRA HERBAL SYSTEM", 50, 180);
    doc.rect(50, 215, doc.page.width - 100, 3).fill(COLORS.softGoldHex);
    doc.fillColor(COLORS.softGoldHex).fontSize(18).text("Technical Administrator Manual", 50, 230);
    doc.fillColor(COLORS.whiteHex).fontSize(13).font('Helvetica-Bold').text("RESTRICTED SYSTEM DOCUMENTATION", 50, 270);
    doc.fontSize(10.5).font('Helvetica').text("Contains administrative console URLs, database passwords, security tokens,\nencryption secrets, payment gateway keys, and emergency backup/restore procedures.", 50, 290, { lineGap: 5 });
    doc.fillColor(COLORS.whiteHex).fontSize(11).font('Helvetica-Bold').text("DO NOT DISTRIBUTE OUTSIDE AUTHORIZED DIRECTORS", 50, doc.page.height - 120);
    doc.fontSize(10).font('Helvetica').text("Version 1.0 • May 2026", 50, doc.page.height - 100);

    // --- Page 2: System Credentials ---
    doc.addPage();
    drawPdfHeader(doc, "Velra Admin Manual • System Credentials", true);
    
    doc.fillColor(COLORS.alertRedHex).fontSize(12).font('Helvetica-Bold').text("Confidential Admin Console Access", 40, 75);
    
    doc.rect(40, 95, doc.page.width - 80, 18).fill(COLORS.alertRedHex);
    doc.fillColor(COLORS.whiteHex).fontSize(9.5).font('Helvetica-Bold').text("Administrative Parameter", 55, 100);
    doc.text("System Value", 240, 100);

    const creds = [
        ["Console Endpoint URL", "admin.html (local dev) / https://domain.com/admin.html"],
        ["Admin Login Email", "admin@velraherbal.com"],
        ["Default Plain Password", "adminpassword123"],
        ["DB Bcrypt Hash (admins Table)", "$2b$10$EpJNz0q3pQW/b225h.GeqOxC8hWn3w0... (adminpassword123)"],
        ["JWT Encryption Key (Secret)", "supersecretvelraherbaljwtkey12345"],
        ["JWT Token Active Lifespan", "24h (Session terminates after 24 hours of inactivity)"]
    ];

    creds.forEach((c, idx) => {
        const y = 120 + (idx * 28);
        doc.rect(40, y - 5, doc.page.width - 80, 28).fill(idx % 2 === 0 ? COLORS.lightGrayHex : COLORS.whiteHex);
        doc.fillColor(COLORS.darkCharcoalHex).fontSize(9).font('Helvetica-Bold').text(c[0], 50, y + 5);
        doc.font('Courier').fontSize(8.5).text(c[1], 240, y + 5, { width: doc.page.width - 300 });
    });

    doc.fillColor(COLORS.alertRedHex).fontSize(12).font('Helvetica-Bold').text("Database Engine Configurations", 40, 310);
    
    doc.rect(40, 330, doc.page.width - 80, 18).fill(COLORS.alertRedHex);
    doc.fillColor(COLORS.whiteHex).fontSize(9.5).font('Helvetica-Bold').text("Database Parameter", 55, 335);
    doc.text("System Value", 240, 335);

    const dbCreds = [
        ["Engine / Core Version", "PostgreSQL 18.x running locally"],
        ["Host Name / Connection IP", "localhost (127.0.0.1)"],
        ["Connection Port Number", "5432"],
        ["Database Instance Name", "velra_db"],
        ["Superuser Master Username", "postgres"],
        ["Database Access Password", "root123"],
        ["Local PostgreSQL Data Path", "D:\\postgress sql\\data\\"]
    ];

    dbCreds.forEach((c, idx) => {
        const y = 355 + (idx * 25);
        doc.rect(40, y - 5, doc.page.width - 80, 25).fill(idx % 2 === 0 ? COLORS.lightGrayHex : COLORS.whiteHex);
        doc.fillColor(COLORS.darkCharcoalHex).fontSize(9).font('Helvetica-Bold').text(c[0], 50, y + 3);
        doc.font('Courier').fontSize(8.5).text(c[1], 240, y + 3, { width: doc.page.width - 300 });
    });

    drawPdfFooter(doc, 2);

    // --- Page 3: Backup & Restore Workflows ---
    doc.addPage();
    drawPdfHeader(doc, "Velra Admin Manual • Backup & Restore", true);
    
    doc.fillColor(COLORS.alertRedHex).fontSize(12).font('Helvetica-Bold').text("Backup Procedures Workflow", 40, 75);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(9.5).font('Helvetica')
       .text("Manual database backups compile the current system status using the pg_dump CLI utility. Backups run through the Windows Command Prompt/PowerShell interface to generate a binary database snapshot:", 40, 95, { width: doc.page.width - 80, lineGap: 3 });

    doc.rect(40, 140, doc.page.width - 80, 60).fill(COLORS.lightGrayHex);
    doc.fillColor(COLORS.alertRedHex).fontSize(8.5).font('Courier')
       .text("$date = Get-Date -Format 'yyyy-MM-dd'\n& 'D:\\postgress sql\\bin\\pg_dump.exe' -U postgres -d velra_db -F c -f 'F:\\product\\Velra-Website\\backend\\velra_db_backup_$date.dump'", 55, 150, { width: doc.page.width - 100, lineGap: 4 });

    doc.fillColor(COLORS.alertRedHex).fontSize(12).font('Helvetica-Bold').text("Restoration Procedures Workflow", 40, 220);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(9.5).font('Helvetica')
       .text("Before running restoration commands, terminate the Node.js process to close active client connections. This ensures database restoration commands can execute without locks:", 40, 240, { width: doc.page.width - 80, lineGap: 3 });

    doc.rect(40, 280, doc.page.width - 80, 90).fill(COLORS.lightGrayHex);
    doc.fillColor(COLORS.alertRedHex).fontSize(8.5).font('Courier')
       .text("# Drop and recreate database:\n& 'D:\\postgress sql\\bin\\psql.exe' -U postgres -c 'DROP DATABASE IF EXISTS velra_db;'\n& 'D:\\postgress sql\\bin\\psql.exe' -U postgres -c 'CREATE DATABASE velra_db;'\n\n# Run restoration utility:\n& 'D:\\postgress sql\\bin\\pg_restore.exe' -U postgres -d velra_db 'F:\\backup_file.dump'", 55, 290, { width: doc.page.width - 100, lineGap: 4 });

    drawCallout(doc, "Restoring a backup database completely replaces all transaction tables (customers, orders, items, and inventory logs). Ensure you verify the backup file integrity before dropping the active database.", 40, 395, doc.page.width - 80, 60, "CRITICAL WARNING", "alert");

    drawPdfFooter(doc, 3);

    // --- Page 4: Emergency Protocols ---
    doc.addPage();
    drawPdfHeader(doc, "Velra Admin Manual • Emergency Action Plans", true);
    
    doc.fillColor(COLORS.alertRedHex).fontSize(12).font('Helvetica-Bold').text("Scenario A: Database Corruption (PostgreSQL fails to start)", 40, 75);
    const stepsA = [
        "1. Open Task Manager or PowerShell; check if pg_ctl processes are stuck in loop cycles.",
        "2. Kill the processes or run: Stop-Process -Name 'postgres' -Force -ErrorAction SilentlyContinue",
        "3. Locate and delete the stale PID lock file: D:\\postgress sql\\data\\postmaster.pid",
        "4. Restart the database server: & 'D:\\postgress sql\\bin\\pg_ctl.exe' start -D 'D:\\postgress sql\\data'",
        "5. If tables are corrupted, execute the Database Restoration Workflow (detailed on Page 3)."
    ];
    stepsA.forEach((step, idx) => {
        doc.fillColor(COLORS.darkCharcoalHex).fontSize(9.5).font('Helvetica').text(step, 50, 95 + (idx * 20), { width: doc.page.width - 100 });
    });

    doc.fillColor(COLORS.alertRedHex).fontSize(12).font('Helvetica-Bold').text("Scenario B: Admin Account Compromise (Unauthorized access detected)", 40, 215);
    const stepsB = [
        "1. Force terminate the Node.js backend server process to block further API traffic.",
        "2. Access the psql console: & 'D:\\postgress sql\\bin\\psql.exe' -U postgres -d velra_db",
        "3. Reset the system superuser database password: ALTER USER postgres WITH PASSWORD 'new_password';",
        "4. Update the admins table with a fresh password hash (refer to Page 2 / Dev Handbook).",
        "5. Open f:/product/Velra-Website/backend/.env and update both DB_PASSWORD and JWT_SECRET keys.",
        "6. Restart the backend API server and monitor the audit logs."
    ];
    stepsB.forEach((step, idx) => {
        doc.fillColor(COLORS.darkCharcoalHex).fontSize(9.5).font('Helvetica').text(step, 50, 235 + (idx * 20), { width: doc.page.width - 100 });
    });

    doc.fillColor(COLORS.alertRedHex).fontSize(12).font('Helvetica-Bold').text("Scenario C: Payment Gateway Credentials Expired / Changed", 40, 375);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(9.5).font('Helvetica')
       .text("If your live Razorpay credentials expire, clear the values for RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in the .env file. The backend will fall back to mock payment mode immediately. Once you receive new credentials from Razorpay, paste the live keys into the .env file and restart the backend.", 40, 395, { width: doc.page.width - 80, lineGap: 3 });

    drawPdfFooter(doc, 4);

    doc.end();
    outputStream.on('finish', () => console.log("Admin Manual PDF Generated successfully!"));
}

// ============================================================================
// 3. GENERATE DEVELOPER REFERENCE GUIDE (PDF)
// ============================================================================
function generateDeveloperPdf() {
    console.log("Generating Developer Guide PDF...");
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const outputStream = fs.createWriteStream(path.join(outputPdfDir, "Velra_Developer_Reference_Guide.pdf"));
    doc.pipe(outputStream);

    // --- Page 1: Cover ---
    doc.rect(0, 0, doc.page.width, doc.page.height).fill(COLORS.forestGreenHex);
    doc.fillColor(COLORS.whiteHex).fontSize(26).font('Helvetica-Bold').text("💻 VELRA DEVELOPER GUIDE", 50, 190);
    doc.rect(50, 225, doc.page.width - 100, 3).fill(COLORS.softGoldHex);
    doc.fillColor(COLORS.softGoldHex).fontSize(18).text("Developer Reference & Architecture Handbook", 50, 240);
    doc.fillColor(COLORS.whiteHex).fontSize(11).font('Helvetica').text("Detailed platform architecture, relational database schema,\nAPI endpoint structures, build setups, and deployment workflows.", 50, 275, { lineGap: 5 });
    doc.text("Version 1.0 • May 2026", 50, 480);

    // --- Page 2: System Architecture ---
    doc.addPage();
    drawPdfHeader(doc, "Velra Dev Guide • System Architecture");
    
    doc.fillColor(COLORS.forestGreenHex).fontSize(12).font('Helvetica-Bold').text("Modular System Architecture Overview", 40, 75);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(10).font('Helvetica')
       .text("The Velra Herbal e-commerce platform uses a decoupled design to maximize loading speed. Static storefront resources are hosted via CDNs, communicating with an Express REST API backend on a separate instance. The API handles database queries, updates inventories, and validates payments through connection pools.", 40, 95, { width: doc.page.width - 80, lineGap: 4 });

    // Draw Architecture Box Diagram
    doc.rect(40, 175, doc.page.width - 80, 130).fill(COLORS.lightGrayHex);
    doc.rect(60, 195, 120, 90).fill(COLORS.whiteHex).stroke(COLORS.forestGreenHex);
    doc.fillColor(COLORS.forestGreenHex).fontSize(10).font('Helvetica-Bold').text("1. Frontend Client", 70, 210);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(8.5).font('Helvetica').text("HTML5 / CSS3\nVanilla JS\nLocalStorage State", 70, 230, { lineGap: 4 });

    doc.fillColor(COLORS.softGoldHex).fontSize(14).text("➔", 195, 230);

    doc.rect(225, 195, 140, 90).fill(COLORS.whiteHex).stroke(COLORS.forestGreenHex);
    doc.fillColor(COLORS.forestGreenHex).fontSize(10).font('Helvetica-Bold').text("2. Express Backend API", 235, 210);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(8.5).font('Helvetica').text("Routes & Joi validation\nControllers & Middleware\nBusiness Services", 235, 230, { lineGap: 4 });

    doc.fillColor(COLORS.softGoldHex).fontSize(14).text("➔", 380, 230);

    doc.rect(410, 195, 125, 90).fill(COLORS.whiteHex).stroke(COLORS.forestGreenHex);
    doc.fillColor(COLORS.forestGreenHex).fontSize(10).font('Helvetica-Bold').text("3. PostgreSQL Engine", 420, 210);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(8.5).font('Helvetica').text("Relational Tables\nACID Transactions\nAuto-stock Trigger", 420, 230, { lineGap: 4 });

    doc.fillColor(COLORS.forestGreenHex).fontSize(12).font('Helvetica-Bold').text("System Directory Layout", 40, 325);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(9).font('Helvetica')
       .text("• Website Root: Contains static pages (index.html, shop.html, product.html, script.js, style.css)\n• backend/: Server application (server.js, package.json)\n• backend/config/: System connection pools and Razorpay integrations\n• backend/src/controllers/: HTTP routing handlers\n• backend/src/services/: Business logic layer\n• backend/db/: Database schema configuration scripts", 40, 345, { width: doc.page.width - 80, lineGap: 4 });

    drawPdfFooter(doc, 2);

    // --- Page 3: Database Schema & Relationships ---
    doc.addPage();
    drawPdfHeader(doc, "Velra Dev Guide • Database System Design");
    
    doc.fillColor(COLORS.forestGreenHex).fontSize(12).font('Helvetica-Bold').text("Database Schema Relationships", 40, 75);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(10).font('Helvetica')
       .text("The PostgreSQL database consists of 15 tables organized in relation to checkout transactions:", 40, 95, { width: doc.page.width - 80 });

    const tableStructures = [
        "• customers: Stores user names, emails (UNIQUE), and contact details.",
        "• products: Catalog entries with unique SKUs, prices, stock levels, and statuses.",
        "• orders: Order header tracking Order IDs (VRxxxxxx), invoice numbers, and billing details.",
        "• order_items: Links product units and prices to order headers.",
        "• inventory_transactions: Stores inventory logs (purchases, adjustments, sales). Updates product tables automatically via trigger functions.",
        "• admins: Authorized dashboard admin profiles with hashed passwords."
    ];
    tableStructures.forEach((t, idx) => {
        doc.fontSize(9.5).text(t, 50, 120 + (idx * 22), { width: doc.page.width - 100 });
    });

    doc.fillColor(COLORS.forestGreenHex).fontSize(11).font('Helvetica-Bold').text("Automated Inventory Update Trigger Function", 40, 270);
    doc.rect(40, 285, doc.page.width - 80, 140).fill(COLORS.lightGrayHex);
    doc.fillColor(COLORS.forestGreenHex).fontSize(8.5).font('Courier')
       .text("CREATE OR REPLACE FUNCTION update_product_stock()\nRETURNS TRIGGER AS $$\nBEGIN\n    UPDATE products SET stock_quantity = stock_quantity + NEW.quantity WHERE id = NEW.product_id;\n    UPDATE products SET status = CASE WHEN stock_quantity <= 0 THEN 'out_of_stock' ELSE 'active' END WHERE id = NEW.product_id;\n    RETURN NEW;\nEND;\n$$ LANGUAGE plpgsql;\n\nCREATE TRIGGER trg_update_stock AFTER INSERT ON inventory_transactions FOR EACH ROW EXECUTE FUNCTION update_product_stock();", 55, 295, { width: doc.page.width - 100, lineGap: 3 });

    drawPdfFooter(doc, 3);

    // --- Page 4: APIs and Deployment ---
    doc.addPage();
    drawPdfHeader(doc, "Velra Dev Guide • API Endpoints & Deployment");
    
    doc.fillColor(COLORS.forestGreenHex).fontSize(12).font('Helvetica-Bold').text("Core Express REST API Endpoints", 40, 75);
    
    doc.rect(40, 95, doc.page.width - 80, 18).fill(COLORS.forestGreenHex);
    doc.fillColor(COLORS.whiteHex).fontSize(9.5).font('Helvetica-Bold').text("Method", 50, 100);
    doc.text("Endpoint Route", 120, 100);
    doc.text("Scope", 320, 100);
    doc.text("Function Description", 400, 100);

    const apis = [
        ["GET", "/api/v1/products", "Public", "Returns catalog items list"],
        ["GET", "/api/v1/products/:sku", "Public", "Returns single product details"],
        ["POST", "/api/v1/orders", "Public", "Saves customer data, orders, and logs stock deductions"],
        ["POST", "/api/v1/admin/login", "Public", "Validates user login; returns JWT session token"],
        ["GET", "/api/v1/admin/dashboard", "Protected", "Returns analytical overview metrics"],
        ["PUT", "/api/v1/orders/:id/status", "Protected", "Updates order delivery status and inventory logs"]
    ];

    apis.forEach((api, idx) => {
        const y = 120 + (idx * 26);
        doc.rect(40, y - 5, doc.page.width - 80, 26).fill(idx % 2 === 0 ? COLORS.lightGrayHex : COLORS.whiteHex);
        doc.fillColor(COLORS.darkCharcoalHex).fontSize(8.5).font('Helvetica-Bold').text(api[0], 50, y + 5);
        doc.font('Courier').text(api[1], 120, y + 5, { width: 190 });
        doc.font('Helvetica').text(api[2], 320, y + 5);
        doc.text(api[3], 400, y + 5, { width: 150 });
    });

    doc.fillColor(COLORS.forestGreenHex).fontSize(12).font('Helvetica-Bold').text("Hosting & Core Deployment Pipelines", 40, 290);
    doc.fillColor(COLORS.darkCharcoalHex).fontSize(9.5).font('Helvetica')
       .text("• Static Storefront (Netlify): Drag-and-drop root static files (index.html, shop.html, product.html, css/js files). Ensure script.js base API URL points to the production server.\n• Express Backend Service (Railway): Connect target Git repository. Set configuration variables in environment panel (DB details, JWT key, Razorpay keys).\n• Database Instance (Railway Postgres): Spawn database container. Execute database schema via psql: psql -h host -U user -d db -f db/schema.sql", 40, 310, { width: doc.page.width - 80, lineGap: 5 });

    drawCallout(doc, "Always run local QA checks using NodeJS simulation tests before updating production servers: node f:/product/Velra-Website/backend/simulate_checkout.js", 40, 395, doc.page.width - 80, 50, "TESTING RECOMMENDATION", "info");

    drawPdfFooter(doc, 4);

    doc.end();
    outputStream.on('finish', () => console.log("Developer Guide PDF Generated successfully!"));
}

// ============================================================================
// MAIN INITIATOR
// ============================================================================
try {
    generateOwnersPptx();
    generateAdminPptx();
    generateDeveloperPptx();
    
    generateOwnersPdf();
    generateAdminPdf();
    generateDeveloperPdf();
    
    console.log("All Document Generations complete!");
} catch (e) {
    console.error("Critical error generating documents:", e.message);
}
