import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { toast } from "sonner";

export const downloadCertificatePDF = async (c: any) => {
  toast.info("Generating high-resolution PDF certificate — please wait a moment…");

  try {
    // ── 1. Create an off-screen container ──────────────────────────────────
    const container = document.createElement("div");
    // Position it off-screen but still rendered (html2canvas needs it visible)
    container.style.cssText = [
      "position:fixed",
      "top:0",
      "left:-9999px",
      "width:1123px",
      "height:794px",
      "overflow:hidden",
      "z-index:-1",
      "background:white",
    ].join(";");
    document.body.appendChild(container);

    // ── 2. Render the React CertificateView into that container ─────────────
    const { createRoot } = await import("react-dom/client");
    const { createElement } = await import("react");
    const { CertificateView } = await import("../components/certificate-view");
    const root = createRoot(container);

    await new Promise<void>((resolve) => {
      root.render(
        createElement(CertificateView, { cert: c, isPdfDownload: true })
      );
      // Give React + browser time to paint images, fonts, and layouts
      setTimeout(() => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }, 500); // 500ms ensures fonts, SVGs, and background PNG load fully
    });

    // ── 3. Find the cert sheet inside the container ────────────────────────
    const sheet = container.querySelector(".cert") as HTMLElement;
    if (!sheet) {
      throw new Error("Certificate element not found in render target");
    }

    // ── 4. Capture with html2canvas at 3× scale for crisp text ─────────────
    const canvas = await html2canvas(sheet, {
      scale: 3,
      useCORS: true,
      backgroundColor: "#FBFAF7", // Use the warm paper color
      logging: false,
      foreignObjectRendering: false,
    });

    // ── 5. Embed canvas image into a Landscape A4 jsPDF page ────────────────────────
    const imgData = canvas.toDataURL("image/jpeg", 0.98);
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    // A4 Landscape = 297 × 210 mm; fill the whole page
    pdf.addImage(imgData, "JPEG", 0, 0, 297, 210);

    // ── 6. Save ────────────────────────────────────────────────────────────
    const fileName = `Certificate_${c.student_name.replace(/\s+/g, "_")}.pdf`;
    pdf.save(fileName);
    toast.success("Certificate PDF downloaded successfully!");

    // ── 7. Cleanup ──────────────────────────────────────────────────────────
    root.unmount();
    document.body.removeChild(container);
  } catch (err: any) {
    console.error("Failed to download PDF:", err);
    toast.error("Failed to generate PDF: " + err.message);
  }
};

export const downloadOfferLetterPDF = async (o: any) => {
  toast.info("Generating high-resolution PDF offer letter — please wait a moment…");

  try {
    // ── 1. Create an off-screen container ──────────────────────────────────
    const container = document.createElement("div");
    // Position it off-screen but still rendered (html2canvas needs it visible)
    container.style.cssText = [
      "position:fixed",
      "top:0",
      "left:-9999px",
      "width:794px",
      "min-height:1123px",
      "overflow:visible",
      "z-index:-1",
      "background:white",
    ].join(";");
    document.body.appendChild(container);

    // ── 2. Render the React OfferLetterView into that container ─────────────
    const { createRoot } = await import("react-dom/client");
    const { createElement } = await import("react");
    const { OfferLetterView } = await import("../components/offer-letter-view");
    const root = createRoot(container);

    await new Promise<void>((resolve) => {
      root.render(
        createElement(OfferLetterView, { offer: o, isPdfDownload: true, id: "pdf-render-target" })
      );
      // Give React + browser time to paint images, fonts, and layouts
      setTimeout(() => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }, 500); // 500ms ensures fonts, SVGs, and layouts load fully
    });

    // ── 3. Find the offer letter target inside the container ────────────────────────
    const sheet = (container.querySelector(".offer-letter-sheet") as HTMLElement) ?? container;

    // ── 4. Capture with html2canvas at 3× scale for crisp text ─────────────
    const canvas = await html2canvas(sheet, {
      scale: 3,
      useCORS: true,
      backgroundColor: "#FBFAF7",
      logging: false,
      foreignObjectRendering: false,
    });

    // ── 5. Embed canvas image into an A4 jsPDF page ────────────────────────
    const imgData = canvas.toDataURL("image/jpeg", 0.97);
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    // A4 Portrait = 210 × 297 mm
    // Scale the captured image proportionally to fit the page
    const pageW = 210;
    const pageH = 297;
    const imgAspect = canvas.width / canvas.height;
    const pageAspect = pageW / pageH;
    let drawW: number, drawH: number;
    if (imgAspect > pageAspect) {
      // Image is wider relative to page — fit by width
      drawW = pageW;
      drawH = pageW / imgAspect;
    } else {
      // Image is taller relative to page — fit by height
      drawH = pageH;
      drawW = pageH * imgAspect;
    }
    const xOffset = (pageW - drawW) / 2;
    pdf.addImage(imgData, "JPEG", xOffset, 0, drawW, drawH);

    // ── 6. Save ────────────────────────────────────────────────────────────
    const fileName = `Offer_Letter_${o.company_name.replace(/\s+/g, "_")}.pdf`;
    pdf.save(fileName);
    toast.success("Offer Letter PDF downloaded successfully!");

    // ── 7. Cleanup ──────────────────────────────────────────────────────────
    root.unmount();
    document.body.removeChild(container);
  } catch (err: any) {
    console.error("Failed to download PDF:", err);
    toast.error("Failed to generate PDF: " + err.message);
  }
};

