import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
} from "docx";

import { saveAs } from "file-saver";

export const exportTenantWord = async (tenants) => {
  const rows = [
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph("Tenant")],
        }),
        new TableCell({
          children: [new Paragraph("Phone")],
        }),
        new TableCell({
          children: [new Paragraph("House")],
        }),
        new TableCell({
          children: [new Paragraph("Rent")],
        }),
        new TableCell({
          children: [new Paragraph("Status")],
        }),
      ],
    }),

    ...tenants.map(
      (tenant) =>
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph(tenant.tenantName)],
            }),
            new TableCell({
              children: [new Paragraph(tenant.phone)],
            }),
            new TableCell({
              children: [new Paragraph(tenant.houseNumber)],
            }),
            new TableCell({
              children: [new Paragraph(`₹ ${tenant.monthlyRent}`)],
            }),
            new TableCell({
              children: [new Paragraph(tenant.status || "Active")],
            }),
          ],
        }),
    ),
  ];

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: "Tenant Summary Report",
                bold: true,
                size: 32,
              }),
            ],
          }),

          new Paragraph(""),

          new Table({
            rows,
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);

  saveAs(blob, "TenantSummary.docx");
};
