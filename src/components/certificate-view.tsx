import { useEffect, useRef, useState } from "react";

const SparkleSVG = ({ className, fill = "#2E5BFF", width, height }: { className?: string; fill?: string; width?: string; height?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" width={width} height={height}>
    <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" fill={fill} />
  </svg>
);

export function CertificateView({ cert, isPdfDownload = false }: { cert: any; isPdfDownload?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (isPdfDownload) return;
    const handleResize = () => {
      if (containerRef.current) {
        const width = containerRef.current.getBoundingClientRect().width;
        setScale(width / 1123);
      }
    };

    handleResize();

    let observer: ResizeObserver | null = null;
    if (containerRef.current) {
      observer = new ResizeObserver(handleResize);
      observer.observe(containerRef.current);
    }

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (observer) observer.disconnect();
    };
  }, [isPdfDownload]);

  const formattedStartDate = new Date(cert.start_date).toLocaleDateString(undefined, { 
    month: "long", 
    day: "numeric", 
    year: "numeric" 
  });
  
  const formattedEndDate = new Date(cert.end_date).toLocaleDateString(undefined, { 
    month: "long", 
    day: "numeric", 
    year: "numeric" 
  });

  const formattedIssueDate = new Date(cert.issued_at).toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  const getDurationString = (start: string, end: string) => {
    try {
      const s = new Date(start);
      const e = new Date(end);
      const diffTime = Math.abs(e.getTime() - s.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const diffWeeks = Math.round(diffDays / 7);
      if (diffWeeks > 0) {
        return `${diffWeeks}-week`;
      }
    } catch (err) {
      // ignore
    }
    return "12-week";
  };

  const getDepartment = (position: string) => {
    const pos = (position || "").toLowerCase();
    if (
      pos.includes("eng") || 
      pos.includes("dev") || 
      pos.includes("code") || 
      pos.includes("web") || 
      pos.includes("tech") || 
      pos.includes("software") || 
      pos.includes("frontend") || 
      pos.includes("backend") || 
      pos.includes("fullstack")
    ) {
      return "Engineering";
    }
    if (
      pos.includes("design") || 
      pos.includes("ux") || 
      pos.includes("ui") || 
      pos.includes("product") || 
      pos.includes("graphic") ||
      pos.includes("creative")
    ) {
      return "Product Design";
    }
    if (
      pos.includes("market") || 
      pos.includes("sale") || 
      pos.includes("growth") || 
      pos.includes("seo") || 
      pos.includes("brand")
    ) {
      return "Marketing";
    }
    if (
      pos.includes("analyst") || 
      pos.includes("data") || 
      pos.includes("finance") || 
      pos.includes("business") ||
      pos.includes("ops")
    ) {
      return "Analytics & Operations";
    }
    if (
      pos.includes("hr") || 
      pos.includes("recruit") || 
      pos.includes("people") || 
      pos.includes("talent")
    ) {
      return "Human Resources";
    }
    return "Operations";
  };

  const duration = getDurationString(cert.start_date, cert.end_date);
  const department = getDepartment(cert.position);
  const location = cert.internship?.location || "Remote";

  const renderCertContent = (idSuffix: string) => (
    <div className="cert" id={`cert-${idSuffix}`}>
      <div className="frame-outer" />
      <div className="frame-inner" />

      {/* corner sparkles */}
      <SparkleSVG className="corner tl" width="26" height="26" />
      <SparkleSVG className="corner tr" width="26" height="26" />
      <SparkleSVG className="corner bl" width="26" height="26" />
      <SparkleSVG className="corner br" width="26" height="26" />

      {/* watermark */}
      <SparkleSVG className="watermark" fill="#0B1220" width="520" height="520" />

      <div className="content">
        <div className="logo-row">
          <SparkleSVG className="spark" width="22" height="22" />
          <div className="logo-text">intern<span>ly.</span></div>
        </div>

        <div className="eyebrow">An Education Venture</div>
        <h1 className="title">Certificate of Completion</h1>

        <p className="lead">This certifies that</p>
        <div className="recipient">{cert.student_name}</div>
        <div className="recipient-rule" />

        <p className="body-copy">
          has successfully completed a <span className="cert-hl">{duration}</span> internship with <span className="cert-hl">{cert.company_name}</span> as <span className="cert-hl-blue">{cert.position}</span>, contributing to real projects with consistency, initiative, and professionalism from <span className="cert-hl">{formattedStartDate}</span> to <span className="cert-hl">{formattedEndDate}</span>.
        </p>

        <div className="meta-row">
          <div><b>Department</b> &nbsp; {department}</div>
          <div className="meta-divider" />
          <div><b>Location</b> &nbsp; {location}</div>
          <div className="meta-divider" />
          <div><b>Issued</b> &nbsp; {formattedIssueDate}</div>
        </div>

        <div className="spacer" />

        <div className="sign-section sign-section--single">
          {/* Exact Seal Image from template */}
          <img className="seal-img" src="/seal.png" alt="Seal" />

          <div className="sign-block">
            <div className="sign-name">
              {/* Handwritten vector signature */}
              <div className="h-10 flex items-center justify-center text-[#0B1220] opacity-85">
                <svg className="h-10 w-28" viewBox="0 0 100 40" width="112" height="40">
                  <path 
                    d="M10,25 C20,10 40,5 50,20 C60,35 25,38 35,20 C45,2 75,5 90,15" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                  />
                  <path 
                    d="M30,15 C45,18 60,18 75,15" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="1.5" 
                    strokeLinecap="round" 
                  />
                </svg>
              </div>
            </div>
            <div className="sign-line" />
            <div className="sign-role">Authorized Signatory</div>
          </div>
        </div>

        <div className="cert-id">ID: {cert.cert_code}</div>
        <div className="verify-url">internly.vercel.app/verify/{cert.cert_code}</div>
      </div>
    </div>
  );

  if (isPdfDownload) {
    return (
      <div className="bg-[#FBFAF7] w-[1123px] h-[794px] overflow-hidden rounded-none shadow-none">
        <style dangerouslySetInnerHTML={{ __html: `
          .cert {
            position: relative;
            width: 1123px;
            height: 794px;
            background: #FBFAF7;
            overflow: hidden;
            flex-shrink: 0;
            font-family: 'Inter', sans-serif;
            text-align: center;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .cert::before {
            content: "";
            position: absolute; inset: 0;
            background:
              radial-gradient(1200px 500px at 85% -10%, rgba(46,91,255,.06), transparent 60%),
              radial-gradient(900px 500px at -10% 110%, rgba(46,91,255,.05), transparent 60%);
            pointer-events: none;
          }
          .frame-outer {
            position: absolute; inset: 26px;
            border: 1.5px solid #0B1220;
            pointer-events: none;
          }
          .frame-inner {
            position: absolute; inset: 34px;
            border: 1px solid #2E5BFF;
            opacity: .55;
            pointer-events: none;
          }
          .corner {
            position: absolute;
            width: 26px; height: 26px;
            opacity: .9;
          }
          .corner.tl { top: 52px; left: 52px; }
          .corner.tr { top: 52px; right: 52px; transform: scaleX(-1); }
          .corner.bl { bottom: 52px; left: 52px; transform: scaleY(-1); }
          .corner.br { bottom: 52px; right: 52px; transform: scale(-1,-1); }
          .watermark {
            position: absolute;
            right: -70px; bottom: -90px;
            width: 520px; height: 520px;
            opacity: .05;
            transform: rotate(8deg);
            pointer-events: none;
          }
          .content {
            position: relative;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 78px 100px 56px;
            text-align: center;
          }
          .logo-row {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 10px !important;
            margin-bottom: 34px !important;
          }
          .logo-row .spark { 
            width: 22px !important; 
            height: 22px !important; 
            display: inline-block !important;
          }
          .logo-text {
            font-family: 'Inter', sans-serif !important;
            font-weight: 800 !important;
            font-size: 22px !important;
            letter-spacing: -0.5px !important;
            color: #0B1220 !important;
            display: inline-block !important;
            white-space: nowrap !important;
          }
          .logo-text span {
            color: #2E5BFF !important;
            display: inline !important;
          }
          .eyebrow {
            font-family: 'Inter', sans-serif;
            font-weight: 600;
            font-size: 12px;
            letter-spacing: 5px;
            color: #2E5BFF;
            text-transform: uppercase;
            margin-bottom: 14px;
          }
          h1.title {
            font-family: 'Fraunces', serif;
            font-weight: 500;
            font-size: 44px;
            letter-spacing: -0.5px;
            color: #0B1220;
            margin: 0 0 26px;
          }
          .lead {
            font-family: 'Inter', sans-serif;
            font-size: 15px;
            color: #5B6472;
            margin: 0 0 6px;
          }
          .recipient {
            font-family: 'Fraunces', serif;
            font-style: italic;
            font-weight: 500;
            font-size: 46px;
            color: #0B1220;
            margin: 8px 0 4px;
            line-height: 1.15;
          }
          .recipient-rule {
            width: 340px;
            height: 1px;
            background: #D8DCE6;
            margin: 6px 0 28px;
          }
          .body-copy {
            font-family: 'Inter', sans-serif;
            font-size: 15.5px;
            line-height: 1.8;
            color: #33394A;
            max-width: 660px;
            margin: 0 0 6px;
            display: block !important;
            text-align: center;
          }
          .body-copy .cert-hl {
            color: #0B1220;
            font-weight: 600;
            display: inline !important;
          }
          .body-copy .cert-hl-blue {
            color: #2E5BFF;
            font-weight: 600;
            display: inline !important;
          }
          .meta-row {
            display: flex;
            gap: 36px;
            margin-top: 22px;
            font-family: 'Inter', sans-serif;
            font-size: 13px;
            color: #5B6472;
          }
          .meta-row b { color: #0B1220; font-weight: 600; }
          .meta-divider { width: 1px; background: #D8DCE6; }
          .spacer { flex: 1; }
          .sign-section {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            padding-top: 10px;
            margin-top: auto;
          }
          .sign-section--single {
            justify-content: flex-end;
            gap: 36px;
            align-items: flex-end;
            position: relative;
          }
          .seal-img {
            width: 104px;
            height: 104px;
            object-fit: contain;
            flex-shrink: 0;
            transform: rotate(-9deg) translateY(-46px);
            filter: drop-shadow(0 6px 10px rgba(46,91,255,.18));
          }
          .sign-block {
            width: 230px;
            text-align: center;
          }
          .sign-name {
            font-family: 'Fraunces', serif;
            font-style: italic;
            font-size: 22px;
            color: #0B1220;
            margin-bottom: 6px;
          }
          .sign-line {
            border-top: 1px solid #0B1220;
            padding-top: 8px;
          }
          .sign-role {
            font-family: 'Inter', sans-serif;
            font-size: 11.5px;
            letter-spacing: 1px;
            text-transform: uppercase;
            color: #5B6472;
          }
          .cert-id {
            position: absolute;
            left: 56px;
            bottom: 34px;
            font-family: 'Inter', sans-serif;
            font-size: 10.5px;
            color: #9AA1AC;
            letter-spacing: .5px;
          }
          .verify-url {
            position: absolute;
            right: 56px;
            bottom: 34px;
            font-family: 'Inter', sans-serif;
            font-size: 10.5px;
            color: #9AA1AC;
            letter-spacing: .5px;
          }
        ` }} />
        <div className="cert-container w-[1123px] h-[794px]">
          {renderCertContent("pdf")}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-100 flex justify-center items-center overflow-hidden print:bg-white print:p-0 w-full rounded-lg shadow-inner">
      <style dangerouslySetInnerHTML={{ __html: `
        .cert {
          position: relative;
          width: 1123px;
          height: 794px;
          background: #FBFAF7;
          box-shadow: 0 30px 70px -20px rgba(11,18,32,.35), 0 0 0 1px rgba(11,18,32,.04);
          overflow: hidden;
          flex-shrink: 0;
          font-family: 'Inter', sans-serif;
          text-align: center;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .cert::before {
          content: "";
          position: absolute; inset: 0;
          background:
            radial-gradient(1200px 500px at 85% -10%, rgba(46,91,255,.06), transparent 60%),
            radial-gradient(900px 500px at -10% 110%, rgba(46,91,255,.05), transparent 60%);
          pointer-events: none;
        }
        .frame-outer {
          position: absolute; inset: 26px;
          border: 1.5px solid #0B1220;
          pointer-events: none;
        }
        .frame-inner {
          position: absolute; inset: 34px;
          border: 1px solid #2E5BFF;
          opacity: .55;
          pointer-events: none;
        }
        .corner {
          position: absolute;
          width: 26px; height: 26px;
          opacity: .9;
        }
        .corner.tl { top: 52px; left: 52px; }
        .corner.tr { top: 52px; right: 52px; transform: scaleX(-1); }
        .corner.bl { bottom: 52px; left: 52px; transform: scaleY(-1); }
        .corner.br { bottom: 52px; right: 52px; transform: scale(-1,-1); }
        .watermark {
          position: absolute;
          right: -70px; bottom: -90px;
          width: 520px; height: 520px;
          opacity: .05;
          transform: rotate(8deg);
          pointer-events: none;
        }
        .content {
          position: relative;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 78px 100px 56px;
          text-align: center;
        }
        .logo-row {
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 10px !important;
          margin-bottom: 34px !important;
        }
        .logo-row .spark { 
          width: 22px !important; 
          height: 22px !important; 
          display: inline-block !important;
        }
        .logo-text {
          font-family: 'Inter', sans-serif !important;
          font-weight: 800 !important;
          font-size: 22px !important;
          letter-spacing: -0.5px !important;
          color: #0B1220 !important;
          display: inline-block !important;
          white-space: nowrap !important;
        }
        .logo-text span {
          color: #2E5BFF !important;
          display: inline !important;
        }
        .eyebrow {
          font-family: 'Inter', sans-serif;
          font-weight: 600;
          font-size: 12px;
          letter-spacing: 5px;
          color: #2E5BFF;
          text-transform: uppercase;
          margin-bottom: 14px;
        }
        h1.title {
          font-family: 'Fraunces', serif;
          font-weight: 500;
          font-size: 44px;
          letter-spacing: -0.5px;
          color: #0B1220;
          margin: 0 0 26px;
        }
        .lead {
          font-family: 'Inter', sans-serif;
          font-size: 15px;
          color: #5B6472;
          margin: 0 0 6px;
        }
        .recipient {
          font-family: 'Fraunces', serif;
          font-style: italic;
          font-weight: 500;
          font-size: 46px;
          color: #0B1220;
          margin: 8px 0 4px;
          line-height: 1.15;
        }
        .recipient-rule {
          width: 340px;
          height: 1px;
          background: #D8DCE6;
          margin: 6px 0 28px;
        }
        .body-copy {
          font-family: 'Inter', sans-serif;
          font-size: 15.5px;
          line-height: 1.8;
          color: #33394A;
          max-width: 660px;
          margin: 0 0 6px;
          display: block !important;
          text-align: center;
        }
        .body-copy .cert-hl {
          color: #0B1220;
          font-weight: 600;
          display: inline !important;
        }
        .body-copy .cert-hl-blue {
          color: #2E5BFF;
          font-weight: 600;
          display: inline !important;
        }
        .meta-row {
          display: flex;
          gap: 36px;
          margin-top: 22px;
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          color: #5B6472;
        }
        .meta-row b { color: #0B1220; font-weight: 600; }
        .meta-divider { width: 1px; background: #D8DCE6; }
        .spacer { flex: 1; }
        .sign-section {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          padding-top: 10px;
          margin-top: auto;
        }
        .sign-section--single {
          justify-content: flex-end;
          gap: 36px;
          align-items: flex-end;
          position: relative;
        }
        .seal-img {
          width: 104px;
          height: 104px;
          object-fit: contain;
          flex-shrink: 0;
          transform: rotate(-9deg) translateY(-46px);
          filter: drop-shadow(0 6px 10px rgba(46,91,255,.18));
        }
        .sign-block {
          width: 230px;
          text-align: center;
        }
        .sign-name {
          font-family: 'Fraunces', serif;
          font-style: italic;
          font-size: 22px;
          color: #0B1220;
          margin-bottom: 6px;
        }
        .sign-line {
          border-top: 1px solid #0B1220;
          padding-top: 8px;
        }
        .sign-role {
          font-family: 'Inter', sans-serif;
          font-size: 11.5px;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: #5B6472;
        }
        .cert-id {
          position: absolute;
          left: 56px;
          bottom: 34px;
          font-family: 'Inter', sans-serif;
          font-size: 10.5px;
          color: #9AA1AC;
          letter-spacing: .5px;
        }
        .verify-url {
          position: absolute;
          right: 56px;
          bottom: 34px;
          font-family: 'Inter', sans-serif;
          font-size: 10.5px;
          color: #9AA1AC;
          letter-spacing: .5px;
        }
        @media print {
          /* Hide all other elements on the page */
          body * {
            visibility: hidden;
          }
          /* Show only the print version of the certificate */
          #cert-print, #cert-print * {
            visibility: visible;
          }
          #cert-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 1123px;
            height: 794px;
            margin: 0;
            padding: 0;
            box-shadow: none !important;
          }
          .no-print {
            display: none !important;
          }
          @page {
            size: A4 landscape;
            margin: 0;
          }
        }
      ` }} />

      {/* Screen container: scaled down to fit */}
      <div 
        ref={containerRef}
        className="relative w-full overflow-hidden no-print bg-slate-100 flex items-center justify-center"
        style={{
          aspectRatio: "1123 / 794",
        }}
      >
        <div 
          className="cert-container"
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(-50%, -50%) scale(${scale})`,
            transformOrigin: "center center",
            width: "1123px",
            height: "794px",
          }}
        >
          {renderCertContent("screen")}
        </div>
      </div>

      {/* Print-only container: full resolution (1:1) */}
      <div className="hidden print:block cert-container">
        {renderCertContent("print")}
      </div>
    </div>
  );
}
