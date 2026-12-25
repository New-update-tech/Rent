import jsPDF from "jspdf";

const formatDateDisplay = (value) => {
  if (!value) return "____________";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB");
};

const formatEndDate = (startValue, months = 11) => {
  if (!startValue) return "____________";
  const date = new Date(startValue);
  if (Number.isNaN(date.getTime())) return "____________";
  const end = new Date(date);
  end.setMonth(end.getMonth() + Number(months || 11));
  end.setDate(end.getDate() - 1);
  return end.toLocaleDateString("en-GB");
};

const formatOrdinal = (value) => {
  const str = String(value || "").trim();
  if (!str) return "5th";
  if (/^\d+(st|nd|rd|th)$/i.test(str)) return str;
  const num = Number(str);
  if (!Number.isInteger(num) || num <= 0) return str;
  const mod100 = num % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${num}th`;
  switch (num % 10) {
    case 1:
      return `${num}st`;
    case 2:
      return `${num}nd`;
    case 3:
      return `${num}rd`;
    default:
      return `${num}th`;
  }
};

export const getLast4Digits = (value) =>
  String(value || "")
    .replace(/\D/g, "")
    .slice(-4);

export const buildAgreementSections = (data) => {
  const isPG = data.template === "PG";
  const periodMonths = Number(data.periodMonths) || 11;
  const startDate = formatDateDisplay(data.agreementDate);
  const endDate = data.customEndDate
    ? formatDateDisplay(data.customEndDate)
    : formatEndDate(data.agreementDate, periodMonths);

  if (isPG) {
    const ownerName = data.landlordName || "[Owner Name]";
    const ownerRelation = data.ownerRelation || "S/o";
    const ownerParent = data.ownerParentName || "[Father/Mother Name]";
    const ownerAddress = data.landlordAddress || "[Owner Address]";

    const tenantName = data.tenantName || "[Tenant Name]";
    const tenantRelation = data.tenantRelation || "S/o";
    const tenantParent = data.tenantParentName || "[Father/Mother Name]";
    const tenantAddress = data.tenantAddress || "[Tenant Permanent Address]";
    const aadhaarLast4 = getLast4Digits(data.aadhaarLast4) || "XXXX";
    const tenantPhone = data.tenantPhone || "[Number]";

    const pgLocation = [data.pgName, data.houseAddress]
      .filter(Boolean)
      .join(", ");
    const roomNo = data.houseNumber || "[ ]";
    const bedNo = data.bedNumber || "[ ]";
    const sharing = data.sharingCapacity || "[ ]";
    const dueDay = formatOrdinal(data.rentDate || "5th");
    const includedList = Object.entries(data.rentIncludes || {})
      .filter(([, checked]) => Boolean(checked))
      .map(([label]) => label);
    const rentIncludesText =
      includedList.length > 0 ? includedList.join(", ") : "None specified";
    const extraCharges = data.extraCharges || "As per actual usage";
    const noticePeriod = data.noticePeriod || "30 days";
    const earlyExitDeduction =
      data.earlyExitDeduction || "one month rent / deposit amount";
    const visitorFrom = data.visitorFrom || "9:00 AM";
    const visitorTo = data.visitorTo || "8:00 PM";
    const refundDays = data.refundDays || "7";
    const terminationDays = data.terminationDays || "15";
    const secondaryId = data.secondaryIdType || "College ID / Company ID";

    const title = "PAYING GUEST ACCOMMODATION AGREEMENT";
    const dateDistrict = `${startDate}${data.district ? `, ${data.district}` : ""}`;

    const page1Lines = [
      `This Agreement is made on ${dateDistrict}.`,
      "Between:",
      `${ownerName}, ${ownerRelation} ${ownerParent}, residing at ${ownerAddress}, hereinafter called the "Owner".`,
      "And:",
      `${tenantName}, ${tenantRelation} ${tenantParent}, permanent address ${tenantAddress}, Aadhaar No. ending ${aadhaarLast4}, Mobile ${tenantPhone}, hereinafter called the "Tenant".`,
    ];

    const pgSections = [
      {
        heading: "1. Property",
        lines: [
          `The Owner agrees to provide PG accommodation at ${pgLocation || "[PG Name and Full Address]"}, Room No. ${roomNo}, Bed No. ${bedNo}, on a sharing basis with ${sharing} persons.`,
        ],
      },
      {
        heading: "2. Period",
        lines: [
          `This agreement is valid from ${startDate} to ${endDate} for a period of ${periodMonths} months.`,
        ],
      },
      {
        heading: "3. Rent and Deposit",
        lines: [
          `- Monthly rent: Rs. ${data.rentAmount || "0"}, payable on or before the ${dueDay} of every month.`,
          `- Refundable security deposit: Rs. ${data.advanceAmount || "0"}.`,
          `- Rent includes: ${rentIncludesText}.`,
          `- Electricity / other charges, if extra, will be charged as follows: ${extraCharges}`,
        ],
      },
      {
        heading: "4. Notice Period",
        lines: [
          `Either party shall give ${noticePeriod} written notice before vacating / terminating. If the Tenant leaves without proper notice, ${earlyExitDeduction} may be deducted.`,
        ],
      },
      {
        heading: "5. Rules",
        lines: [
          "- The Tenant shall use the premises only for residential purposes.",
          "- No smoking, alcohol, drugs, or illegal activities are allowed inside the premises.",
          `- Visitors are allowed only between ${visitorFrom} and ${visitorTo}, and overnight guests are not permitted without prior permission.`,
          "- The Tenant shall keep the room clean and shall not damage furniture, appliances, or fittings. Damage cost will be deducted from the deposit.",
          "- The Tenant is responsible for their personal belongings. The Owner is not responsible for loss or theft.",
          "- The Tenant shall follow PG timings, food timings, and other house rules informed by the Owner.",
        ],
      },
      {
        heading: "6. Deposit Refund",
        lines: [
          `The deposit will be refunded within ${refundDays} days after vacating, after deducting pending rent, electricity charges, damages, or other dues.`,
        ],
      },
      {
        heading: "7. Termination",
        lines: [
          `The Owner may terminate this agreement immediately if the Tenant violates the rules, creates nuisance, or fails to pay rent for more than ${terminationDays} days.`,
        ],
      },
      {
        heading: "8. ID Proof",
        lines: [
          `The Tenant has submitted copies of Aadhaar Card and ${secondaryId} for verification.`,
        ],
      },
    ];

    return {
      isPG: true,
      title,
      startDate,
      endDate,
      page1Lines,
      bodySections: pgSections,
    };
  }

  // Exact Residential RENTAL AGREEMENT wording (Sections 1–9)
  const ownerName = data.landlordName || "[Owner Name]";
  const ownerRelation = data.ownerRelation || "S/o";
  const ownerParent = data.ownerParentName || "[Father/Mother Name]";
  const ownerAddress = data.landlordAddress || "[Owner Address]";

  const tenantName = data.tenantName || "[Tenant Name]";
  const tenantRelation = data.tenantRelation || "S/o";
  const tenantParent = data.tenantParentName || "[Father/Mother Name]";
  const tenantAddress = data.tenantAddress || "[Tenant Permanent Address]";
  const tenantPhone = data.tenantPhone || "[Mobile]";

  const city = data.city || data.district || "[Chennai / City]";
  const fullHouseAddress =
    [data.houseNumber ? `House No. ${data.houseNumber}` : "", data.houseAddress]
      .filter(Boolean)
      .join(", ") || "[Full House Address]";
  const configuration =
    data.houseConfiguration || "[2BHK / 3BHK, floor, etc.]";
  const dueDay = formatOrdinal(data.rentDate || "5th");
  const maintenanceText = data.monthlyMaintenance
    ? data.monthlyMaintenance
    : "Included in rent";
  const waterCharges = data.waterCharges || "Paid by Tenant";
  const minorRepairsLimit = data.minorRepairsLimit || "500";
  const resTerminationDays = data.resTerminationDays || "15";
  const paintingCharges = data.paintingCharges || "[ ]";
  const resSecondaryId =
    data.resSecondaryId || "PAN / Company ID / other proof";

  const title = "RENTAL AGREEMENT";

  const page1Lines = [
    `This Rental Agreement is made on ${startDate} at ${city}.`,
    "Between:",
    `${ownerName}, ${ownerRelation} ${ownerParent}, residing at ${ownerAddress}, hereinafter called the "Landlord".`,
    "And:",
    `${tenantName}, ${tenantRelation} ${tenantParent}, permanent address ${tenantAddress}, Mobile ${tenantPhone}, hereinafter called the "Tenant".`,
  ];

  const residentialSections = [
    {
      heading: "1. Property",
      lines: [
        `The Landlord agrees to rent out the residential house at ${fullHouseAddress}, consisting of ${configuration}, to the Tenant for residential purposes only.`,
      ],
    },
    {
      heading: "2. Period",
      lines: [
        `This agreement is valid for ${periodMonths} months, from ${startDate} to ${endDate}. It may be renewed with mutual consent and revised rent.`,
      ],
    },
    {
      heading: "3. Rent and Advance",
      lines: [
        `- Monthly rent: Rs. ${data.rentAmount || "0"}`,
        `- Rent shall be paid on or before the ${dueDay} of every month.`,
        `- Refundable advance / security deposit: Rs. ${data.advanceAmount || "0"}`,
        "- Advance will be refunded at the time of vacating, after deducting pending rent, electricity charges, damages, or other dues.",
      ],
    },
    {
      heading: "4. Maintenance and Charges",
      lines: [
        `- Monthly maintenance: ${maintenanceText}`,
        "- Electricity charges shall be paid by the Tenant as per the EB meter reading.",
        `- Water charges / motor charges: ${waterCharges}`,
        "- Property tax shall be paid by the Landlord.",
      ],
    },
    {
      heading: "5. Notice Period",
      lines: [
        "Either party shall give one month notice in writing before terminating this agreement. If the Tenant vacates without notice, one month rent may be deducted from the advance.",
      ],
    },
    {
      heading: "6. Tenant Responsibilities",
      lines: [
        "- The Tenant shall keep the house clean and in good condition.",
        "- The Tenant shall not sublet the house or allow others to stay permanently without the Landlord's written permission.",
        "- No structural changes, drilling for major alterations, or commercial activity is allowed without prior permission.",
        `- Minor repairs up to Rs. ${minorRepairsLimit} shall be borne by the Tenant. Major repairs shall be informed to the Landlord.`,
        "- The Tenant shall not cause nuisance to neighbours and shall follow association / society rules, if any.",
      ],
    },
    {
      heading: "7. Landlord Rights",
      lines: [
        "- The Landlord may inspect the house with prior intimation to the Tenant.",
        `- If rent is not paid for more than ${resTerminationDays} days, the Landlord may terminate this agreement.`,
      ],
    },
    {
      heading: "8. Vacating",
      lines: [
        `At the time of vacating, the Tenant shall hand over the house and keys in the same condition as received, except normal wear and tear. Painting / cleaning charges of Rs. ${paintingCharges}, if agreed, will be deducted from the advance.`,
      ],
    },
    {
      heading: "9. ID Proof",
      lines: [
        `The Tenant has submitted copies of Aadhaar Card and ${resSecondaryId} for verification.`,
      ],
    },
  ];

  return {
    isPG: false,
    title,
    startDate,
    endDate,
    page1Lines,
    bodySections: residentialSections,
  };
};

export const generateAgreementPDF = (data) => {
  const { isPG, title, startDate, page1Lines, bodySections } =
    buildAgreementSections(data);

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 16;
  const maxWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 16;

  // PAGE 1: Top ~2/3 blank (~0mm to 192mm) reserved for physical stamp paper.
  let y = 194;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(title, pageWidth / 2, y, { align: "center" });
  y += 7;

  doc.setDrawColor(160);
  doc.line(marginX, y - 3, pageWidth - marginX, y - 3);
  y += 2;

  doc.setFontSize(9.5);
  const lineHeight = 5.4;

  for (const line of page1Lines) {
    const isSubHeading = line === "Between:" || line === "And:";
    doc.setFont("helvetica", isSubHeading ? "bold" : "normal");
    const wrapped = doc.splitTextToSize(line, maxWidth);
    for (const part of wrapped) {
      if (y > 282) break;
      doc.text(part, marginX, y);
      y += lineHeight;
    }
    y += isSubHeading ? 0.6 : 2.2;
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(110);
  doc.text("Continued on Page 2", pageWidth / 2, 290, { align: "center" });

  // PAGE 2+: Sections + Signatures
  doc.addPage("a4", "portrait");
  doc.setTextColor(0);
  y = 16;

  const ensureSpace = (neededHeight) => {
    if (y + neededHeight > bottomLimit) {
      doc.addPage("a4", "portrait");
      y = 16;
    }
  };

  for (const sec of bodySections) {
    ensureSpace(14);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.2);
    doc.text(sec.heading, marginX, y);
    y += 5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.1);
    for (const line of sec.lines) {
      const wrapped = doc.splitTextToSize(line, maxWidth);
      ensureSpace(wrapped.length * 4.4 + 2);
      doc.text(wrapped, marginX, y);
      y += wrapped.length * 4.4 + 1;
    }
    y += 2.6;
  }

  ensureSpace(58);
  y += 2;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.4);
  doc.text("Both parties agree to the above terms and sign below.", marginX, y);
  y += 10;

  doc.setFont("helvetica", "bold");
  doc.text(isPG ? "Owner Signature:" : "Landlord Signature:", marginX, y);
  doc.setFont("helvetica", "normal");
  doc.line(marginX + 35, y + 1, marginX + 95, y + 1);
  y += 5.5;
  doc.text(`Name: ${data.landlordName || "________________"}`, marginX, y);
  if (isPG) {
    y += 5;
    doc.text(`Date: ${startDate}`, marginX, y);
  }
  y += 10;

  doc.setFont("helvetica", "bold");
  doc.text("Tenant Signature:", marginX, y);
  doc.setFont("helvetica", "normal");
  doc.line(marginX + 35, y + 1, marginX + 95, y + 1);
  y += 5.5;
  doc.text(`Name: ${data.tenantName || "________________"}`, marginX, y);
  if (isPG) {
    y += 5;
    doc.text(`Date: ${startDate}`, marginX, y);
  }
  y += 10;

  doc.setFont("helvetica", "bold");
  doc.text("Witness 1:", marginX, y);
  doc.setFont("helvetica", "normal");
  doc.line(marginX + 20, y + 1, marginX + 80, y + 1);
  if (data.witness1) doc.text(data.witness1, marginX + 84, y);
  y += 7;

  doc.setFont("helvetica", "bold");
  doc.text("Witness 2:", marginX, y);
  doc.setFont("helvetica", "normal");
  doc.line(marginX + 20, y + 1, marginX + 80, y + 1);
  if (data.witness2) doc.text(data.witness2, marginX + 84, y);

  const safeName = String(data.tenantName || "Tenant")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_");
  const fileName = `${isPG ? "PG" : "Residential"}_Agreement_${safeName}.pdf`;
  doc.save(fileName);
};
